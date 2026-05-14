import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import AppError from '../utils/AppError.js';

const mapKnownError = (error) => {
    if (error instanceof AppError) return error;

    if (error instanceof mongoose.Error.ValidationError) {
        return new AppError('Datos no validos', 400, 'VALIDATION_ERROR');
    }

    if (error instanceof mongoose.Error.CastError) {
        return new AppError('ID no valido', 400, 'INVALID_ID');
    }

    if (error?.code === 11000) {
        return new AppError('Registro duplicado', 409, 'DUPLICATE_KEY');
    }

    if (error instanceof jwt.JsonWebTokenError) {
        return new AppError('Token invalido', 401, 'AUTH_INVALID_TOKEN');
    }

    if (error instanceof jwt.TokenExpiredError) {
        return new AppError('Token expirado', 401, 'AUTH_TOKEN_EXPIRED');
    }

    return new AppError('Error interno del servidor', 500, 'INTERNAL_ERROR');
};

export const notFoundMiddleware = (req, _res, next) => {
    next(new AppError(`Ruta no encontrada: ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
};

export const errorHandlerMiddleware = (error, req, res, _next) => {
    const mappedError = mapKnownError(error);

    if (mappedError.statusCode >= 500) {
        console.error(`[${new Date().toISOString()}] requestId=${req.requestId} error=${error.message}`);
    }

    res.status(mappedError.statusCode).json({
        success: false,
        message: mappedError.message,
        errorCode: mappedError.errorCode,
        requestId: req.requestId
    });
};
