import { registerUser, loginUser, getCurrentUser, confirmarCorreoService } from '../services/auth_service.js';

export const register = async (req, res) => {
    try {
        const user = await registerUser(req.body);
        res.status(201).json({ success: true, data: user });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const result = await loginUser(req.body);
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(401).json({ success: false, message: error.message });
    }
};

export const confirmarCorreo = async (req, res) => {
    try {
        const user = await confirmarCorreoService(req.params.token);
        res.json({ success: true, data: user });
    } catch (error) {
        res.status(404).json({ success: false, message: error.message });
    }
};

export const getMe = async (req, res) => {
    try {
        const user = await getCurrentUser(req.user.userId);
        res.json({ success: true, data: user });
    } catch (error) {
        res.status(404).json({ success: false, message: error.message });
    }
};
