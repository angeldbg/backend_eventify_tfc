import mongoose from 'mongoose';
import { DEFAULT_ARTIST_IMAGE } from '../utils/defaults.js';

const artistSchema = new mongoose.Schema({
    name: { type: String, required: true },
    bio: { type: String },
    genre: { type: String },
    image: { type: String, default: DEFAULT_ARTIST_IMAGE }
}, { timestamps: true });

export default mongoose.model('Artist', artistSchema);
