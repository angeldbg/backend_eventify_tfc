import Event from '../models/Event.js';
import Ticket from '../models/Ticket.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { isValidObjectId, normalizeText, toPositiveInt } from '../utils/validation.js';

const MAX_TICKETS_PER_EVENT = 6;
const ALLOWED_PAYMENT_METHODS = ['card', 'bizum', 'paypal'];
const WELCOME_COUPON_CODE = 'WELCOME10';
const WELCOME_COUPON_PERCENT = 10;

const generatePurchaseCode = () => {
    return `EVT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
};

const getSortOrder = (value) => {
    const parsed = String(value || 'desc').toLowerCase();
    return parsed === 'asc' ? 1 : -1;
};

const applyCoupon = async ({ userId, couponCode, subtotal }) => {
    if (!couponCode) {
        return { discountCode: null, discountAmount: 0, totalPrice: subtotal };
    }

    const normalizedCoupon = normalizeText(couponCode).toUpperCase();

    if (normalizedCoupon !== WELCOME_COUPON_CODE) {
        throw new AppError('Cupon no valido', 400, 'COUPON_INVALID');
    }

    const userPurchasesCount = await Ticket.countDocuments({ user: userId });
    if (userPurchasesCount > 0) {
        throw new AppError('El cupon WELCOME10 solo aplica en la primera compra', 400, 'COUPON_NOT_FIRST_PURCHASE');
    }

    const discountAmount = Number(((subtotal * WELCOME_COUPON_PERCENT) / 100).toFixed(2));
    const totalPrice = Number((subtotal - discountAmount).toFixed(2));

    return {
        discountCode: normalizedCoupon,
        discountAmount,
        totalPrice
    };
};

export const buyTicket = asyncHandler(async (req, res) => {
    const { eventId, quantity, paymentMethod, couponCode } = req.body;
    const userId = req.user.id;
    const parsedQuantity = toPositiveInt(quantity);

    if (!isValidObjectId(eventId)) {
        throw new AppError('ID de evento no valido', 400, 'EVENT_INVALID_ID');
    }

    if (!parsedQuantity) {
        throw new AppError('La cantidad debe ser un numero entero mayor que 0', 400, 'TICKET_QUANTITY_INVALID');
    }

    if (parsedQuantity > MAX_TICKETS_PER_EVENT) {
        throw new AppError(
            `No puedes comprar mas de ${MAX_TICKETS_PER_EVENT} entradas por operacion`,
            400,
            'TICKET_QUANTITY_LIMIT'
        );
    }

    if (paymentMethod && !ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
        throw new AppError('Metodo de pago no valido', 400, 'PAYMENT_METHOD_INVALID');
    }

    const event = await Event.findById(eventId);
    if (!event) throw new AppError('Evento no encontrado', 404, 'EVENT_NOT_FOUND');

    const activePurchases = await Ticket.find({ user: userId, event: eventId, status: 'active' });
    const alreadyPurchased = activePurchases.reduce((total, ticket) => total + ticket.quantity, 0);

    if (alreadyPurchased + parsedQuantity > MAX_TICKETS_PER_EVENT) {
        throw new AppError(
            `Solo puedes tener ${MAX_TICKETS_PER_EVENT} entradas por evento. Ya tienes ${alreadyPurchased}.`,
            400,
            'TICKET_USER_LIMIT_REACHED'
        );
    }

    if (event.availableTickets < parsedQuantity) {
        throw new AppError('No hay suficientes entradas disponibles', 400, 'TICKET_NOT_AVAILABLE');
    }

    event.availableTickets -= parsedQuantity;
    await event.save();

    const unitPrice = event.price;
    const subtotalPrice = Number((unitPrice * parsedQuantity).toFixed(2));
    const discount = await applyCoupon({ userId, couponCode, subtotal: subtotalPrice });
    if (discount.discountCode) {
        console.log(`[coupon] user=${userId} code=${discount.discountCode} discount=${discount.discountAmount}`);
    }

    const ticket = await Ticket.create({
        user: userId,
        event: eventId,
        quantity: parsedQuantity,
        unitPrice,
        subtotalPrice,
        discountCode: discount.discountCode,
        discountAmount: discount.discountAmount,
        totalPrice: discount.totalPrice,
        paymentMethod: paymentMethod || 'card',
        purchaseCode: generatePurchaseCode()
    });

    console.log(`[purchase] user=${userId} event=${eventId} quantity=${parsedQuantity} total=${discount.totalPrice}`);

    res.status(201).json(ticket);
});

export const quoteTicket = asyncHandler(async (req, res) => {
    const { eventId, quantity, couponCode } = req.body;
    const userId = req.user.id;
    const parsedQuantity = toPositiveInt(quantity);

    if (!isValidObjectId(eventId)) {
        throw new AppError('ID de evento no valido', 400, 'EVENT_INVALID_ID');
    }

    if (!parsedQuantity) {
        throw new AppError('La cantidad debe ser un numero entero mayor que 0', 400, 'TICKET_QUANTITY_INVALID');
    }

    if (parsedQuantity > MAX_TICKETS_PER_EVENT) {
        throw new AppError(
            `No puedes comprar mas de ${MAX_TICKETS_PER_EVENT} entradas por operacion`,
            400,
            'TICKET_QUANTITY_LIMIT'
        );
    }

    const event = await Event.findById(eventId);
    if (!event) throw new AppError('Evento no encontrado', 404, 'EVENT_NOT_FOUND');

    if (event.availableTickets < parsedQuantity) {
        throw new AppError('No hay suficientes entradas disponibles', 400, 'TICKET_NOT_AVAILABLE');
    }

    const activePurchases = await Ticket.find({ user: userId, event: eventId, status: 'active' });
    const alreadyPurchased = activePurchases.reduce((total, ticket) => total + ticket.quantity, 0);

    if (alreadyPurchased + parsedQuantity > MAX_TICKETS_PER_EVENT) {
        throw new AppError(
            `Solo puedes tener ${MAX_TICKETS_PER_EVENT} entradas por evento. Ya tienes ${alreadyPurchased}.`,
            400,
            'TICKET_USER_LIMIT_REACHED'
        );
    }

    const unitPrice = event.price;
    const subtotalPrice = Number((unitPrice * parsedQuantity).toFixed(2));
    const discount = await applyCoupon({ userId, couponCode, subtotal: subtotalPrice });

    res.json({
        unitPrice,
        subtotalPrice,
        discountCode: discount.discountCode,
        discountAmount: discount.discountAmount,
        totalPrice: discount.totalPrice
    });
});

export const getUserTickets = asyncHandler(async (req, res) => {
    const sortOrder = getSortOrder(req.query.sort);

    const tickets = await Ticket.find({ user: req.user.id })
        .populate({ path: 'event', populate: { path: 'artist', select: 'name image' } })
        .sort({ createdAt: sortOrder });

    res.json(tickets);
});

export const cancelTicket = asyncHandler(async (req, res) => {
    const ticketId = req.params.id;

    if (!isValidObjectId(ticketId)) {
        throw new AppError('ID de ticket no valido', 400, 'TICKET_INVALID_ID');
    }

    const ticket = await Ticket.findOne({ _id: ticketId, user: req.user.id });
    if (!ticket) throw new AppError('Ticket no encontrado', 404, 'TICKET_NOT_FOUND');

    if (ticket.status === 'cancelled') {
        throw new AppError('Este ticket ya estaba cancelado', 400, 'TICKET_ALREADY_CANCELLED');
    }

    await Event.findByIdAndUpdate(ticket.event, { $inc: { availableTickets: ticket.quantity } });

    ticket.status = 'cancelled';
    ticket.cancelledAt = new Date();
    await ticket.save();

    res.json({ message: 'Ticket cancelado correctamente' });
});

export const getAllTickets = asyncHandler(async (_req, res) => {
    const tickets = await Ticket.find()
        .populate('user', 'name email')
        .populate({ path: 'event', populate: { path: 'artist', select: 'name' } })
        .sort({ createdAt: -1 });

    res.json(tickets);
});
