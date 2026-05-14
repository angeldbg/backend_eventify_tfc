import { Router } from 'express';
import { getDashboardStats } from '../controllers/admin.controller.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/dashboard', authMiddleware, requireAdmin, getDashboardStats);

export default router;
