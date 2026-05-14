import Album from '../models/Album.js';
import Artist from '../models/Artist.js';
import Event from '../models/Event.js';
import Song from '../models/Song.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { DEFAULT_ARTIST_IMAGE } from '../utils/defaults.js';
import { buildPaginatedPayload, parsePagination } from '../utils/pagination.js';
import {
    isNonEmptyString,
    isValidObjectId,
    isValidUrl,
    normalizeText,
    parseDateSafe,
    toPositiveInt
} from '../utils/validation.js';

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

const normalizeYoutubeUrl = (urlLike) => {
    if (!urlLike) return undefined;

    const rawUrl = normalizeText(urlLike);
    const urlWithProtocol = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;

    try {
        const parsedUrl = new URL(urlWithProtocol);
        const hostname = parsedUrl.hostname.replace(/^www\./, '').toLowerCase();

        if (hostname === 'youtu.be') {
            const videoId = parsedUrl.pathname.split('/').filter(Boolean)[0];
            if (YOUTUBE_ID_REGEX.test(videoId || '')) {
                return `https://www.youtube.com/watch?v=${videoId}`;
            }
        }

        if (hostname.endsWith('youtube.com')) {
            const queryId = parsedUrl.searchParams.get('v');
            if (YOUTUBE_ID_REGEX.test(queryId || '')) {
                return `https://www.youtube.com/watch?v=${queryId}`;
            }

            const pathParts = parsedUrl.pathname.split('/').filter(Boolean);
            const markerIndex = pathParts.findIndex((part) => ['embed', 'shorts', 'v', 'live'].includes(part));

            if (markerIndex !== -1) {
                const pathId = pathParts[markerIndex + 1];
                if (YOUTUBE_ID_REGEX.test(pathId || '')) {
                    return `https://www.youtube.com/watch?v=${pathId}`;
                }
            }
        }
    } catch (_error) {
        return undefined;
    }

    return urlWithProtocol;
};

const withArtistDefaults = (artistDoc) => {
    const artist = artistDoc.toObject ? artistDoc.toObject() : artistDoc;
    return {
        ...artist,
        image: artist.image || DEFAULT_ARTIST_IMAGE
    };
};

const validateArtistPayload = (body, isUpdate = false) => {
    const payload = {};

    if (!isUpdate || body.name !== undefined) {
        const artistName = normalizeText(body.name);
        if (!isNonEmptyString(artistName, 2)) {
            throw new AppError('El nombre del artista es obligatorio', 400, 'ARTIST_NAME_REQUIRED');
        }
        payload.name = artistName;
    }

    if (body.bio !== undefined) payload.bio = normalizeText(body.bio);
    if (body.genre !== undefined) payload.genre = normalizeText(body.genre);

    if (body.image !== undefined) {
        const imageUrl = normalizeText(body.image);
        if (imageUrl && !isValidUrl(imageUrl)) {
            throw new AppError('La URL de imagen no es valida', 400, 'ARTIST_IMAGE_INVALID_URL');
        }
        payload.image = imageUrl || DEFAULT_ARTIST_IMAGE;
    }

    return payload;
};

const validateAndGetArtist = async (artistId) => {
    if (!isValidObjectId(artistId)) {
        throw new AppError('ID de artista no valido', 400, 'ARTIST_INVALID_ID');
    }

    const artist = await Artist.findById(artistId);
    if (!artist) throw new AppError('Artista no encontrado', 404, 'ARTIST_NOT_FOUND');

    return artist;
};

const validateAndGetAlbum = async (albumId) => {
    if (!isValidObjectId(albumId)) {
        throw new AppError('ID de album no valido', 400, 'ALBUM_INVALID_ID');
    }

    const album = await Album.findById(albumId);
    if (!album) throw new AppError('Album no encontrado', 404, 'ALBUM_NOT_FOUND');

    return album;
};

const validateAndGetSong = async (songId) => {
    if (!isValidObjectId(songId)) {
        throw new AppError('ID de cancion no valido', 400, 'SONG_INVALID_ID');
    }

    const song = await Song.findById(songId);
    if (!song) throw new AppError('Cancion no encontrada', 404, 'SONG_NOT_FOUND');

    return song;
};

export const getArtists = asyncHandler(async (req, res) => {
    const pagination = parsePagination(req.query);

    if (!pagination) {
        const artists = await Artist.find().sort({ createdAt: -1 });
        return res.json(artists.map(withArtistDefaults));
    }

    const { page, limit, skip } = pagination;
    const [artists, total] = await Promise.all([
        Artist.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
        Artist.countDocuments()
    ]);

    res.json(buildPaginatedPayload({
        items: artists.map(withArtistDefaults),
        total,
        page,
        limit
    }));
});

export const getArtist = asyncHandler(async (req, res) => {
    const artist = await validateAndGetArtist(req.params.id);

    const albums = await Album.find({ artist: artist._id }).sort({ releaseDate: -1, createdAt: -1 });
    const albumsWithSongs = await Promise.all(
        albums.map(async (album) => {
            const songs = await Song.find({ album: album._id }).sort({ createdAt: 1 });
            return { ...album.toObject(), songs };
        })
    );

    res.json({ ...withArtistDefaults(artist), albums: albumsWithSongs });
});

export const createArtist = asyncHandler(async (req, res) => {
    const payload = validateArtistPayload(req.body);
    const artist = await Artist.create({
        ...payload,
        image: payload.image || DEFAULT_ARTIST_IMAGE
    });
    res.status(201).json(withArtistDefaults(artist));
});

export const updateArtist = asyncHandler(async (req, res) => {
    await validateAndGetArtist(req.params.id);

    const payload = validateArtistPayload(req.body, true);
    const artist = await Artist.findByIdAndUpdate(req.params.id, payload, {
        new: true,
        runValidators: true
    });

    res.json(withArtistDefaults(artist));
});

export const deleteArtist = asyncHandler(async (req, res) => {
    const artistId = req.params.id;
    await validateAndGetArtist(artistId);

    const relatedEventsCount = await Event.countDocuments({ artist: artistId });
    if (relatedEventsCount > 0) {
        throw new AppError('No se puede borrar: hay eventos asociados a este artista', 400, 'ARTIST_HAS_EVENTS');
    }

    const albums = await Album.find({ artist: artistId }).select('_id');
    const albumIds = albums.map((album) => album._id);

    await Song.deleteMany({ album: { $in: albumIds } });
    await Album.deleteMany({ artist: artistId });
    await Artist.findByIdAndDelete(artistId);

    res.json({ message: 'Artista eliminado correctamente' });
});

export const createAlbum = asyncHandler(async (req, res) => {
    const artistId = req.params.artistId;
    await validateAndGetArtist(artistId);

    const albumTitle = normalizeText(req.body.title);
    if (!isNonEmptyString(albumTitle, 2)) {
        throw new AppError('El titulo del album es obligatorio', 400, 'ALBUM_TITLE_REQUIRED');
    }

    const coverImage = normalizeText(req.body.coverImage);
    if (coverImage && !isValidUrl(coverImage)) {
        throw new AppError('La portada no tiene una URL valida', 400, 'ALBUM_IMAGE_INVALID_URL');
    }

    let releaseDate;
    if (req.body.releaseDate) {
        releaseDate = parseDateSafe(req.body.releaseDate);
        if (!releaseDate) {
            throw new AppError('La fecha del album no es valida', 400, 'ALBUM_RELEASE_DATE_INVALID');
        }
    }

    const album = await Album.create({
        title: albumTitle,
        artist: artistId,
        coverImage: coverImage || undefined,
        releaseDate
    });

    res.status(201).json(album);
});

export const updateAlbum = asyncHandler(async (req, res) => {
    const album = await validateAndGetAlbum(req.params.albumId);

    const payload = {};

    if (req.body.title !== undefined) {
        const albumTitle = normalizeText(req.body.title);
        if (!isNonEmptyString(albumTitle, 2)) {
            throw new AppError('El titulo del album es obligatorio', 400, 'ALBUM_TITLE_REQUIRED');
        }
        payload.title = albumTitle;
    }

    if (req.body.coverImage !== undefined) {
        const coverImage = normalizeText(req.body.coverImage);
        if (coverImage && !isValidUrl(coverImage)) {
            throw new AppError('La portada no tiene una URL valida', 400, 'ALBUM_IMAGE_INVALID_URL');
        }
        payload.coverImage = coverImage || undefined;
    }

    if (req.body.releaseDate !== undefined) {
        if (!req.body.releaseDate) {
            payload.releaseDate = undefined;
        } else {
            const releaseDate = parseDateSafe(req.body.releaseDate);
            if (!releaseDate) {
                throw new AppError('La fecha del album no es valida', 400, 'ALBUM_RELEASE_DATE_INVALID');
            }
            payload.releaseDate = releaseDate;
        }
    }

    const updatedAlbum = await Album.findByIdAndUpdate(album._id, payload, {
        new: true,
        runValidators: true
    });

    res.json(updatedAlbum);
});

export const deleteAlbum = asyncHandler(async (req, res) => {
    const album = await validateAndGetAlbum(req.params.albumId);

    await Song.deleteMany({ album: album._id });
    await Album.findByIdAndDelete(album._id);

    res.json({ message: 'Album eliminado correctamente' });
});

export const createSong = asyncHandler(async (req, res) => {
    const albumId = req.params.albumId;
    const album = await validateAndGetAlbum(albumId);

    const songTitle = normalizeText(req.body.title);
    if (!isNonEmptyString(songTitle, 2)) {
        throw new AppError('El titulo de la cancion es obligatorio', 400, 'SONG_TITLE_REQUIRED');
    }

    const duration = req.body.duration !== undefined ? toPositiveInt(req.body.duration) : undefined;
    if (req.body.duration !== undefined && !duration) {
        throw new AppError('La duracion debe ser un entero positivo', 400, 'SONG_DURATION_INVALID');
    }

    const youtubeRaw = normalizeText(req.body.youtubeUrl);
    if (youtubeRaw && !isValidUrl(youtubeRaw)) {
        throw new AppError('La URL de YouTube no es valida', 400, 'SONG_URL_INVALID');
    }

    const song = await Song.create({
        title: songTitle,
        duration,
        youtubeUrl: normalizeYoutubeUrl(youtubeRaw),
        album: albumId,
        artist: album.artist
    });

    res.status(201).json(song);
});

export const updateSong = asyncHandler(async (req, res) => {
    const song = await validateAndGetSong(req.params.songId);

    const payload = {};

    if (req.body.title !== undefined) {
        const songTitle = normalizeText(req.body.title);
        if (!isNonEmptyString(songTitle, 2)) {
            throw new AppError('El titulo de la cancion es obligatorio', 400, 'SONG_TITLE_REQUIRED');
        }
        payload.title = songTitle;
    }

    if (req.body.duration !== undefined) {
        if (!req.body.duration) {
            payload.duration = undefined;
        } else {
            const duration = toPositiveInt(req.body.duration);
            if (!duration) {
                throw new AppError('La duracion debe ser un entero positivo', 400, 'SONG_DURATION_INVALID');
            }
            payload.duration = duration;
        }
    }

    if (req.body.youtubeUrl !== undefined) {
        const youtubeRaw = normalizeText(req.body.youtubeUrl);
        if (youtubeRaw && !isValidUrl(youtubeRaw)) {
            throw new AppError('La URL de YouTube no es valida', 400, 'SONG_URL_INVALID');
        }
        payload.youtubeUrl = youtubeRaw ? normalizeYoutubeUrl(youtubeRaw) : undefined;
    }

    const updatedSong = await Song.findByIdAndUpdate(song._id, payload, {
        new: true,
        runValidators: true
    });

    res.json(updatedSong);
});

export const deleteSong = asyncHandler(async (req, res) => {
    const song = await validateAndGetSong(req.params.songId);
    await Song.findByIdAndDelete(song._id);

    res.json({ message: 'Cancion eliminada correctamente' });
});
