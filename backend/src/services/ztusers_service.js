import User from '../models/ztusers.js';
import Channel from '../models/ztchannels.js';

export const getUserById = async (userId) => {
    try {
        const user = await User.findById(userId)
            .select('username email type status createdAt updatedAt'); // Solo campos públicos

        if (!user) {
            throw new Error('Usuario no encontrado');
        }

        return user;
    } catch (error) {
        console.error('Error obteniendo usuario por ID:', error.message);
        throw error;
    }
};

export const getUserSubscriptions = async (userId, authenticatedUserId, userType) => {
    try {
        // Verificación de autorización: solo el propio usuario o un admin puede ver las suscripciones
        if (userId !== authenticatedUserId.toString() && userType !== 'admin') {
            throw new Error('No autorizado para acceder a estas suscripciones');
        }

        // Buscar canales donde el usuario esté en el array de users
        const subscriptions = await Channel.find({ 
            users: userId 
        })
        .select('name description createdAt updatedAt users')
        .populate('users', 'username email'); // Poblar información básica de usuarios

        return subscriptions;
    } catch (error) {
        console.error('Error obteniendo suscripciones:', error.message);
        throw error;
    }
};