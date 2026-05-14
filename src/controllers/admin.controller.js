import Artist from '../models/Artist.js';
import Event from '../models/Event.js';
import Ticket from '../models/Ticket.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
    const [
        users,
        artists,
        events,
        tickets,
        activeTickets,
        cancelledTickets,
        incomeData
    ] = await Promise.all([
        User.countDocuments(),
        Artist.countDocuments(),
        Event.countDocuments(),
        Ticket.countDocuments(),
        Ticket.countDocuments({ status: 'active' }),
        Ticket.countDocuments({ status: 'cancelled' }),
        Ticket.aggregate([
            { $match: { status: 'active' } },
            { $group: { _id: null, total: { $sum: '$totalPrice' } } }
        ])
    ]);

    res.json({
        users,
        artists,
        events,
        tickets,
        activeTickets,
        cancelledTickets,
        income: incomeData[0]?.total || 0
    });
});
