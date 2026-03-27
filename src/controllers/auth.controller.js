import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const generarToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existe = await User.findOne({ email });
        if (existe) return res.status(400).json({ message: 'Email ya registrado' });

        // La contraseña se hashea en el modelo antes de guardarse (ver User.js)
        const user = await User.create({ name, email, password });
        const token = generarToken(user._id);

        res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Credenciales incorrectas' });

        const valida = await user.comparePassword(password);
        if (!valida) return res.status(400).json({ message: 'Credenciales incorrectas' });

        const token = generarToken(user._id);
        res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const profile = async (req, res) => {
    try {
        // Excluyo la password aunque esté cifrada, no tiene sentido devolverla
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};