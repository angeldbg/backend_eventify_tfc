import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Artist from '../models/Artist.js';
import Album from '../models/Album.js';
import Song from '../models/Song.js';

dotenv.config();

const tracks = [
    { title: 'Si te pica es porque eres tú', duration: 32 },
    { title: 'Se presta', duration: 158 },
    { title: 'Inglés en Miami', duration: 202 },
    { title: 'Bendito', duration: 154 },
    { title: 'Bienvenidos a la tierra', duration: 172 },
    { title: 'Naguará', duration: 182 },
    { title: 'La noche que no había Uber', duration: 163 },
    { title: 'Reyimiller', duration: 202 },
    { title: 'Playa Pantaleta', duration: 192 },
    { title: 'Mimir', duration: 88 },
    { title: 'Qué rico PR!', duration: 120 },
    { title: 'Coronando', duration: 179 },
    { title: 'Domingo familiar', duration: 158 },
    { title: 'Soltero', duration: 151 },
    { title: 'Conga', duration: 90 },
    { title: 'Amor de contrabando', duration: 255 },
    { title: 'Como de sol a sol', duration: 122 },
    { title: 'El amor se ve', duration: 220 },
    { title: '30K', duration: 207 },
    { title: 'Cimarrón', duration: 207 },
    { title: 'El after del after', duration: 80 },
    { title: 'Tonada por ella', duration: 221 },
    { title: 'Se vienen cositas', duration: 159 }
];

const normalize = (value) => String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?]/g, '')
    .toLowerCase()
    .trim();

const isTargetAlbum = (title) => {
    const cleaned = normalize(title);
    return cleaned === 'donde es el after' || cleaned.includes('donde es el after');
};

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const artist = await Artist.findOne({ name: { $regex: '^Rawayana$', $options: 'i' } });
        if (!artist) {
            throw new Error('No existe el artista Rawayana. Ejecuta primero npm run seed:rawayana');
        }

        const artistAlbums = await Album.find({ artist: artist._id }).sort({ releaseDate: -1 });
        let album = artistAlbums.find((item) => isTargetAlbum(item.title));

        if (!album) {
            album = await Album.create({
                artist: artist._id,
                title: '¿Dónde es el after?',
                releaseDate: new Date('2026-01-01'),
                coverImage: 'https://i.scdn.co/image/ab67616d0000b2733c9f5f8e8c0d5a6b1a2d3e4f'
            });
        }

        let inserted = 0;
        let updated = 0;

        for (const track of tracks) {
            const youtubeQuery = encodeURIComponent(`${track.title} Rawayana`);
            const youtubeUrl = `https://www.youtube.com/results?search_query=${youtubeQuery}`;

            const songsInAlbum = await Song.find({ album: album._id });
            const existing = songsInAlbum.find((song) => normalize(song.title) === normalize(track.title));

            if (existing) {
                existing.title = track.title;
                existing.duration = track.duration;
                existing.youtubeUrl = youtubeUrl;
                existing.artist = artist._id;
                await existing.save();
                updated += 1;
            } else {
                await Song.create({
                    title: track.title,
                    album: album._id,
                    artist: artist._id,
                    duration: track.duration,
                    youtubeUrl
                });
                inserted += 1;
            }
        }

        const total = await Song.countDocuments({ album: album._id });

        console.log('Seed de canciones completado');
        console.log(`Album usado: ${album.title}`);
        console.log(`Insertadas: ${inserted}`);
        console.log(`Actualizadas: ${updated}`);
        console.log(`Total en el album: ${total}`);
    } catch (error) {
        console.error('Error al cargar canciones de Rawayana:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

run();
