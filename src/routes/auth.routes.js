import { Router } from 'express';
import {
    register,
    login,
    profile,
    updateProfile,
    changePassword,
    getFavorites,
    addFavorite,
    removeFavorite
} from '../controllers/auth.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();
router.post('/register', register);
router.post('/login', login);
router.get('/profile', authMiddleware, profile);
router.put('/profile', authMiddleware, updateProfile);
router.patch('/password', authMiddleware, changePassword);
router.get('/favorites', authMiddleware, getFavorites);
router.post('/favorites/:eventId', authMiddleware, addFavorite);
router.delete('/favorites/:eventId', authMiddleware, removeFavorite);

export default router;
