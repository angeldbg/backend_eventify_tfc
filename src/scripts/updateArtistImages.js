import dotenv from 'dotenv';
import mongoose from 'mongoose';

import Artist from '../models/Artist.js';
import { DEFAULT_ARTIST_IMAGE } from '../utils/defaults.js';

dotenv.config();

const REQUEST_DELAY_MS = 180;

const sleep = (ms) => new Promise((resolve) => {
    setTimeout(resolve, ms);
});

const normalizeText = (value) => {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
};

const normalizeArtwork = (artworkUrl) => {
    if (!artworkUrl) return null;

    return String(artworkUrl)
        .replace('100x100bb.jpg', '1200x1200bb.jpg')
        .replace('100x100bb-75.jpg', '1200x1200bb.jpg')
        .replace('100x100-999.jpg', '1200x1200-999.jpg');
};

const fetchJson = async (url) => {
    const response = await fetch(url, {
        headers: {
            'User-Agent': 'EventifyTFG/1.0 (student-project)'
        }
    });

    if (!response.ok) {
        throw new Error(`Request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
};

const pickBestArtwork = (artistName, results) => {
    const target = normalizeText(artistName);
    let best = null;
    let bestScore = -1;

    for (const item of results || []) {
        const candidateArtist = normalizeText(item.artistName);
        const artwork = normalizeArtwork(item.artworkUrl100 || item.artworkUrl60 || item.artworkUrl30);
        if (!candidateArtist || !artwork) continue;

        let score = 0;
        if (candidateArtist === target) score += 100;
        if (candidateArtist.includes(target) || target.includes(candidateArtist)) score += 40;
        if (item.collectionName) score += 10;

        if (score > bestScore) {
            bestScore = score;
            best = artwork;
        }
    }

    return best;
};

const resolveArtistImage = async (artistName) => {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=album&limit=50`;
    const payload = await fetchJson(url);
    return pickBestArtwork(artistName, payload.results);
};

const shouldReplaceImage = (imageUrl) => {
    const normalized = String(imageUrl || '').trim();
    if (!normalized) return true;
    return normalized === DEFAULT_ARTIST_IMAGE;
};

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('[images] connected to MongoDB');

        const artists = await Artist.find().sort({ createdAt: 1 });
        let updated = 0;
        let skipped = 0;
        let failed = 0;

        for (const artist of artists) {
            if (!shouldReplaceImage(artist.image)) {
                skipped += 1;
                continue;
            }

            try {
                const imageUrl = await resolveArtistImage(artist.name);
                if (!imageUrl) {
                    failed += 1;
                    console.warn(`[images] no image found for artist="${artist.name}"`);
                    await sleep(REQUEST_DELAY_MS);
                    continue;
                }

                artist.image = imageUrl;
                await artist.save();
                updated += 1;
                console.log(`[images] updated artist="${artist.name}"`);
            } catch (error) {
                failed += 1;
                console.warn(`[images] failed artist="${artist.name}" reason="${error.message}"`);
            }

            await sleep(REQUEST_DELAY_MS);
        }

        console.log('[images] finished');
        console.log(`[images] totalArtists=${artists.length}`);
        console.log(`[images] updated=${updated}`);
        console.log(`[images] skipped=${skipped}`);
        console.log(`[images] failed=${failed}`);
    } catch (error) {
        console.error('[images] error:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

run();
