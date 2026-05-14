import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    quantity: { type: Number, required: true, min: 1, max: 6 },
    unitPrice: { type: Number, required: true },
    subtotalPrice: { type: Number, required: true },
    discountCode: { type: String, default: null },
    discountAmount: { type: Number, default: 0 },
    totalPrice: { type: Number, required: true },
    purchaseCode: { type: String, required: true, unique: true },
    paymentMethod: { type: String, enum: ['card', 'bizum', 'paypal'], default: 'card' },
    status: { type: String, enum: ['active', 'cancelled'], default: 'active' },
    cancelledAt: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.model('Ticket', ticketSchema);
