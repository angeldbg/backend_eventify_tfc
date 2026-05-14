import jwt from 'jsonwebtoken';
import Event from '../models/Event.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
    isNonEmptyString,
    isValidEmail,
    isValidObjectId,
    normalizeText
} from '../utils/validation.js';

const generateToken = (user) => jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
);

const mapUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
});

export const register = asyncHandler(async (req, res) => {
    const name = normalizeText(req.body.name);
    const email = normalizeText(req.body.email).toLowerCase();
    const password = String(req.body.password || '');

    if (!isNonEmptyString(name, 2)) {
        throw new AppError('El nombre debe tener al menos 2 caracteres', 400, 'AUTH_NAME_INVALID');
    }

    if (!isValidEmail(email)) {
        throw new AppError('El email no es valido', 400, 'AUTH_EMAIL_INVALID');
    }

    if (password.length < 6) {
        throw new AppError('La contrasena debe tener al menos 6 caracteres', 400, 'AUTH_PASSWORD_TOO_SHORT');
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        throw new AppError('Email ya registrado', 409, 'AUTH_EMAIL_EXISTS');
    }

    const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
    const role = adminEmail && email === adminEmail ? 'admin' : 'user';

    const user = await User.create({ name, email, password, role });
    const token = generateToken(user);

    res.status(201).json({ token, user: mapUser(user) });
});

export const login = asyncHandler(async (req, res) => {
    const email = normalizeText(req.body.email).toLowerCase();
    const password = String(req.body.password || '');

    if (!isValidEmail(email) || !password) {
        throw new AppError('Credenciales incorrectas', 400, 'AUTH_INVALID_CREDENTIALS');
    }

    const user = await User.findOne({ email });
    if (!user) {
        throw new AppError('Credenciales incorrectas', 400, 'AUTH_INVALID_CREDENTIALS');
    }

    const passwordIsValid = await user.comparePassword(password);
    if (!passwordIsValid) {
        throw new AppError('Credenciales incorrectas', 400, 'AUTH_INVALID_CREDENTIALS');
    }

    const token = generateToken(user);
    res.json({ token, user: mapUser(user) });
});

export const profile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) throw new AppError('Usuario no encontrado', 404, 'USER_NOT_FOUND');

    res.json(user);
});

export const updateProfile = asyncHandler(async (req, res) => {
    const name = normalizeText(req.body.name);
    const email = normalizeText(req.body.email).toLowerCase();

    if (!isNonEmptyString(name, 2) || !isValidEmail(email)) {
        throw new AppError('Nombre o email no validos', 400, 'PROFILE_INVALID_PAYLOAD');
    }

    const existingEmailUser = await User.findOne({ email, _id: { $ne: req.user.id } });
    if (existingEmailUser) {
        throw new AppError('Ese email ya esta en uso', 409, 'PROFILE_EMAIL_ALREADY_USED');
    }

    const updatedUser = await User.findByIdAndUpdate(
        req.user.id,
        { name, email },
        { new: true, runValidators: true }
    ).select('-password');

    res.json(updatedUser);
});

export const changePassword = asyncHandler(async (req, res) => {
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');

    if (!currentPassword || !newPassword) {
        throw new AppError('Debes enviar contrasena actual y nueva', 400, 'PASSWORD_MISSING_FIELDS');
    }

    if (newPassword.length < 6) {
        throw new AppError('La nueva contrasena debe tener al menos 6 caracteres', 400, 'PASSWORD_TOO_SHORT');
    }

    if (newPassword === currentPassword) {
        throw new AppError('La nueva contrasena no puede ser igual a la actual', 400, 'PASSWORD_SAME_AS_CURRENT');
    }

    const user = await User.findById(req.user.id);
    if (!user) throw new AppError('Usuario no encontrado', 404, 'USER_NOT_FOUND');

    const passwordIsValid = await user.comparePassword(currentPassword);
    if (!passwordIsValid) {
        throw new AppError('La contrasena actual no es correcta', 400, 'PASSWORD_CURRENT_INVALID');
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Contrasena actualizada correctamente' });
});

export const getFavorites = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id)
        .select('favorites')
        .populate({
            path: 'favorites',
            populate: { path: 'artist', select: 'name image genre' }
        });

    if (!user) throw new AppError('Usuario no encontrado', 404, 'USER_NOT_FOUND');

    res.json(user.favorites || []);
});

export const addFavorite = asyncHandler(async (req, res) => {
    const { eventId } = req.params;

    if (!isValidObjectId(eventId)) {
        throw new AppError('ID de evento no valido', 400, 'EVENT_INVALID_ID');
    }

    const event = await Event.findById(eventId);
    if (!event) throw new AppError('Evento no encontrado', 404, 'EVENT_NOT_FOUND');

    const user = await User.findById(req.user.id);
    if (!user) throw new AppError('Usuario no encontrado', 404, 'USER_NOT_FOUND');

    const alreadyExists = user.favorites.some((favoriteId) => favoriteId.toString() === eventId);

    if (!alreadyExists) {
        user.favorites.push(eventId);
        await user.save();
    }

    res.json({ message: 'Evento guardado en favoritos' });
});

export const removeFavorite = asyncHandler(async (req, res) => {
    const { eventId } = req.params;

    if (!isValidObjectId(eventId)) {
        throw new AppError('ID de evento no valido', 400, 'EVENT_INVALID_ID');
    }

    const user = await User.findById(req.user.id);
    if (!user) throw new AppError('Usuario no encontrado', 404, 'USER_NOT_FOUND');

    user.favorites = user.favorites.filter((favoriteId) => favoriteId.toString() !== eventId);
    await user.save();

    res.json({ message: 'Evento eliminado de favoritos' });
});
