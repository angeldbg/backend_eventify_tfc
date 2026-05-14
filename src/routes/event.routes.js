import { Router } from 'express';
import { getEvents, getEvent, getEventsByArtist, createEvent, updateEvent, deleteEvent } from '../controllers/event.controller.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.middleware.js';

const router = Router();
router.get('/', getEvents);
router.get('/artist/:artistId', getEventsByArtist);
router.get('/:id', getEvent);
router.post('/', authMiddleware, requireAdmin, createEvent);
router.put('/:id', authMiddleware, requireAdmin, updateEvent);
router.delete('/:id', authMiddleware, requireAdmin, deleteEvent);

export default router;
