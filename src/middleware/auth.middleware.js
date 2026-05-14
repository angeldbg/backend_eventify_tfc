import jwt from 'jsonwebtoken';
import AppError from '../utils/AppError.js';
import User from '../models/User.js';

export const authMiddleware = (req, _res, next) => {
    const authorizationHeader = req.headers.authorization;
    const token = authorizationHeader?.startsWith('Bearer ')
        ? authorizationHeader.split(' ')[1]
        : null;

    if (!token) {
        return next(new AppError('No autorizado', 401, 'AUTH_MISSING_TOKEN'));
    }

    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decodedToken;
    next();
};

export const requireAdmin = async (req, _res, next) => {
    try {
        if (!req.user?.id) {
            return next(new AppError('No autorizado', 401, 'AUTH_MISSING_USER'));
        }

        // Validamos contra base de datos para evitar fallos por tokens antiguos.
        const user = await User.findById(req.user.id).select('role');
        if (!user || user.role !== 'admin') {
            return next(new AppError('Acceso restringido a administradores', 403, 'FORBIDDEN_ADMIN_ONLY'));
        }

        next();
    } catch (error) {
        next(error);
    }
};
