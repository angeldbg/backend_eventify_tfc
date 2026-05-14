import mongoose from 'mongoose';
import { DEFAULT_EVENT_IMAGE } from '../utils/defaults.js';

const eventChangeSchema = new mongoose.Schema({
    action: { type: String, enum: ['created', 'updated'], required: true },
    byUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    byName: { type: String, required: true },
    at: { type: Date, default: Date.now },
    changes: { type: [String], default: [] }
}, { _id: false });

const eventSchema = new mongoose.Schema({
    artist: { type: mongoose.Schema.Types.ObjectId, ref: 'Artist', required: true },
    title: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    venue: { type: String, required: true },
    city: { type: String, required: true },
    country: { type: String, required: true },
    capacity: { type: Number, required: true },
    availableTickets: { type: Number, required: true },
    price: { type: Number, required: true },
    tour: { type: String },
    image: { type: String, default: DEFAULT_EVENT_IMAGE },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changeHistory: { type: [eventChangeSchema], default: [] }
}, { timestamps: true });

export default mongoose.model('Event', eventSchema);
