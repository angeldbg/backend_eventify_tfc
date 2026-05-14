import dotenv from 'dotenv';
import mongoose from 'mongoose';

import Event from '../models/Event.js';
import { DEFAULT_ARTIST_IMAGE, DEFAULT_EVENT_IMAGE } from '../utils/defaults.js';

dotenv.config();

const isPlaceholder = (urlLike) => {
    const raw = String(urlLike || '').trim().toLowerCase();
    if (!raw) return true;
    return raw.includes('placehold.co') || raw.includes('text=event') || raw.includes('text=artist');
};

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('[event-images] connected to MongoDB');

        const events = await Event.find()
            .populate('artist', 'name image')
            .sort({ createdAt: 1 });

        let updated = 0;
        let skipped = 0;
        let failed = 0;

        for (const event of events) {
            const shouldReplace = isPlaceholder(event.image) || event.image === DEFAULT_EVENT_IMAGE;
            if (!shouldReplace) {
                skipped += 1;
                continue;
            }

            const artistImage = event.artist?.image;
            const hasArtistImage = artistImage && !isPlaceholder(artistImage) && artistImage !== DEFAULT_ARTIST_IMAGE;

            if (!hasArtistImage) {
                failed += 1;
                console.warn(`[event-images] no valid artist image event="${event.title}" artist="${event.artist?.name || 'unknown'}"`);
                continue;
            }

            event.image = artistImage;
            await event.save();
            updated += 1;
            console.log(`[event-images] updated event="${event.title}" artist="${event.artist?.name || 'unknown'}"`);
        }

        console.log('[event-images] finished');
        console.log(`[event-images] totalEvents=${events.length}`);
        console.log(`[event-images] updated=${updated}`);
        console.log(`[event-images] skipped=${skipped}`);
        console.log(`[event-images] failed=${failed}`);
    } catch (error) {
        console.error('[event-images] error:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

run();
