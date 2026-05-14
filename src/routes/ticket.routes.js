import { Router } from 'express';
import { buyTicket, quoteTicket, getUserTickets, cancelTicket, getAllTickets } from '../controllers/ticket.controller.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.middleware.js';

const router = Router();
router.post('/quote', authMiddleware, quoteTicket);
router.post('/buy', authMiddleware, buyTicket);
router.get('/my-tickets', authMiddleware, getUserTickets);
router.patch('/cancel/:id', authMiddleware, cancelTicket);
router.get('/admin/all', authMiddleware, requireAdmin, getAllTickets);

export default router;
