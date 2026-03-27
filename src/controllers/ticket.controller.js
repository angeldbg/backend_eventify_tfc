import Ticket from '../models/Ticket.js';
import Event from '../models/Event.js';

const MAX_TICKETS = 6;

export const buyTicket = async (req, res) => {
    try {
        const { eventId, quantity } = req.body;
        const userId = req.user.id;

        const event = await Event.findById(eventId);
        if (!event) return res.status(404).json({ message: 'Evento no encontrado' });

        // Miro si este usuario ya tiene tickets para este evento
        const ticketExistente = await Ticket.findOne({ user: userId, event: eventId, status: 'active' });
        const yaComprados = ticketExistente ? ticketExistente.quantity : 0;

        if (yaComprados + quantity > MAX_TICKETS) {
            return res.status(400).json({
                message: `Solo puedes tener ${MAX_TICKETS} tickets por evento. Ya tienes ${yaComprados}.`
            });
        }

        if (event.availableTickets < quantity) {
            return res.status(400).json({ message: 'No hay suficientes entradas disponibles' });
        }

        event.availableTickets -= quantity;
        await event.save();

        const totalPrice = event.price * quantity;

        // Si ya tenía un ticket activo para este evento, sumo en vez de crear uno nuevo
        if (ticketExistente) {
            ticketExistente.quantity += quantity;
            ticketExistente.totalPrice += totalPrice;
            await ticketExistente.save();
            return res.json(ticketExistente);
        }

        const ticket = await Ticket.create({ user: userId, event: eventId, quantity, totalPrice });
        res.status(201).json(ticket);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getUserTickets = async (req, res) => {
    try {
        const tickets = await Ticket.find({ user: req.user.id })
            .populate({ path: 'event', populate: { path: 'artist', select: 'name image' } });
        res.json(tickets);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const cancelTicket = async (req, res) => {
    try {
        const ticket = await Ticket.findOne({ _id: req.params.id, user: req.user.id });
        if (!ticket) return res.status(404).json({ message: 'Ticket no encontrado' });

        // Al cancelar devuelvo las entradas al aforo del evento
        await Event.findByIdAndUpdate(ticket.event, { $inc: { availableTickets: ticket.quantity } });

        ticket.status = 'cancelled';
        await ticket.save();
        res.json({ message: 'Ticket cancelado correctamente' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};