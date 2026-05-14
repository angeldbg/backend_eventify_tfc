import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Artist from '../models/Artist.js';
import Album from '../models/Album.js';

dotenv.config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const artist = await Artist.findOneAndUpdate(
            { name: { $regex: '^Rawayana$', $options: 'i' } },
            {
                name: 'Rawayana',
                genre: 'Fusion caribena / alternativa',
                bio: 'Banda venezolana de fusion con influencias caribenas, funk, reggae y sonidos latinos.',
                image: 'https://i.scdn.co/image/ab6761610000e5eb7b5c2d5f20f4f6f3a2f7a7b0'
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        const album = await Album.findOneAndUpdate(
            { artist: artist._id, title: '¿Donde es el after?' },
            {
                title: '¿Donde es el after?',
                artist: artist._id,
                releaseDate: new Date('2026-01-01'),
                coverImage: 'https://i.scdn.co/image/ab67616d0000b2733c9f5f8e8c0d5a6b1a2d3e4f'
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        console.log('Seed completado');
        console.log(`Artista: ${artist.name} (${artist._id})`);
        console.log(`Album: ${album.title} (${album._id})`);
    } catch (error) {
        console.error('Error al crear Rawayana:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

run();
