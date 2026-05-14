import dotenv from 'dotenv';
import mongoose from 'mongoose';

import Album from '../models/Album.js';
import Artist from '../models/Artist.js';
import Song from '../models/Song.js';
import { DEFAULT_ARTIST_IMAGE } from '../utils/defaults.js';

dotenv.config();

const TARGET_ARTISTS = 100;
const SONGS_PER_ARTIST = 10;

const searchTerms = [
    'pop', 'rock', 'indie', 'reggaeton', 'latin', 'hip hop', 'electronic', 'folk', 'soul', 'jazz',
    'funk', 'metal', 'punk', 'trap', 'rap', 'country', 'kpop', 'afrobeats', 'rnb', 'alternative'
];

const fetchJson = async (url) => {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Request failed: ${response.status} ${response.statusText}`);
    }
    return response.json();
};

const normalizeArtwork = (artworkUrl) => {
    if (!artworkUrl) return DEFAULT_ARTIST_IMAGE;
    return String(artworkUrl)
        .replace('100x100bb.jpg', '1200x1200bb.jpg')
        .replace('100x100bb-75.jpg', '1200x1200bb.jpg')
        .replace('100x100-999.jpg', '1200x1200-999.jpg');
};

const buildYoutubeSearchUrl = (artistName, songTitle) => {
    const query = encodeURIComponent(`${artistName} ${songTitle} official video`);
    return `https://www.youtube.com/results?search_query=${query}`;
};

const collectArtistCandidates = async () => {
    const candidates = new Map();

    for (const term of searchTerms) {
        const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=200`;
        const payload = await fetchJson(url);

        for (const item of payload.results || []) {
            if (!item.artistId || !item.artistName) continue;

            if (!candidates.has(item.artistId)) {
                candidates.set(item.artistId, {
                    artistId: item.artistId,
                    name: item.artistName,
                    genre: item.primaryGenreName || 'Musica',
                    image: normalizeArtwork(item.artworkUrl100)
                });
            }

            if (candidates.size >= TARGET_ARTISTS + 350) {
                break;
            }
        }

        console.log(`[seed] term="${term}" candidates=${candidates.size}`);

        if (candidates.size >= TARGET_ARTISTS + 350) {
            break;
        }
    }

    return Array.from(candidates.values());
};

const extractTracks = (results, artistName) => {
    const unique = new Map();

    for (const item of results || []) {
        if (!item.trackName) continue;

        const cleanTitle = String(item.trackName).trim();
        if (!cleanTitle) continue;

        const key = cleanTitle.toLowerCase();
        if (unique.has(key)) continue;

        unique.set(key, {
            title: cleanTitle,
            duration: item.trackTimeMillis ? Math.max(30, Math.round(item.trackTimeMillis / 1000)) : undefined,
            youtubeUrl: buildYoutubeSearchUrl(artistName, cleanTitle)
        });

        if (unique.size >= SONGS_PER_ARTIST) {
            break;
        }
    }

    return Array.from(unique.values());
};

const seedArtistWithSongs = async (candidate) => {
    const lookupUrl = `https://itunes.apple.com/lookup?id=${candidate.artistId}&entity=song&limit=200`;
    const lookupPayload = await fetchJson(lookupUrl);
    const tracks = extractTracks(lookupPayload.results, candidate.name);

    if (tracks.length < SONGS_PER_ARTIST) {
        return { inserted: 0, skipped: true };
    }

    const artist = await Artist.findOneAndUpdate(
        { name: candidate.name },
        {
            name: candidate.name,
            genre: candidate.genre,
            bio: `${candidate.name} incluido en catalogo inicial de Eventify.`,
            image: candidate.image || DEFAULT_ARTIST_IMAGE
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const album = await Album.findOneAndUpdate(
        { artist: artist._id, title: 'Top tracks' },
        {
            artist: artist._id,
            title: 'Top tracks',
            coverImage: candidate.image || DEFAULT_ARTIST_IMAGE,
            releaseDate: new Date('2025-01-01')
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    let insertedSongs = 0;

    for (const track of tracks) {
        const existing = await Song.findOne({ album: album._id, title: track.title });

        if (existing) {
            existing.duration = track.duration;
            existing.youtubeUrl = track.youtubeUrl;
            existing.artist = artist._id;
            await existing.save();
            continue;
        }

        await Song.create({
            title: track.title,
            album: album._id,
            artist: artist._id,
            duration: track.duration,
            youtubeUrl: track.youtubeUrl
        });

        insertedSongs += 1;
    }

    return { inserted: insertedSongs, skipped: false };
};

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('[seed] connected to MongoDB');

        const candidates = await collectArtistCandidates();
        console.log(`[seed] selected artists=${candidates.length}`);

        let processed = 0;
        let createdArtists = 0;
        let skippedArtists = 0;
        let totalInsertedSongs = 0;

        for (const candidate of candidates) {
            if (createdArtists >= TARGET_ARTISTS) {
                break;
            }

            const result = await seedArtistWithSongs(candidate);
            processed += 1;

            if (result.skipped) {
                skippedArtists += 1;
                console.log(`[seed] skipped artist="${candidate.name}" (not enough tracks)`);
                continue;
            }

            createdArtists += 1;
            totalInsertedSongs += result.inserted;
            console.log(`[seed] ${processed}/${candidates.length} artist="${candidate.name}" songsInserted=${result.inserted}`);
        }

        console.log('[seed] finished');
        console.log(`[seed] artistsProcessed=${processed}`);
        console.log(`[seed] artistsReady=${createdArtists}`);
        console.log(`[seed] artistsSkipped=${skippedArtists}`);
        console.log(`[seed] totalSongsInserted=${totalInsertedSongs}`);

        if (createdArtists < TARGET_ARTISTS) {
            console.warn(`[seed] warning: no se alcanzaron ${TARGET_ARTISTS} artistas. Se cargaron ${createdArtists}.`);
        }
    } catch (error) {
        console.error('[seed] error:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

run();
