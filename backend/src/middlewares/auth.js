import jwt from 'jsonwebtoken';
import User from '../models/ztusers.js';

export const authMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ message: 'No se proporcionó token' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'tu_clave_secreta');
        
        // Verificar que el usuario aún existe
        const user = await User.findById(decoded.userId);
        if (!user || user.status !== 'activo') {
            return res.status(401).json({ message: 'Token inválido o usuario inactivo' });
        }

        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Token inválido o expirado' });
    }
};