import User from '../models/mongodb/ztusers.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const registerUser = async (userData) => {
    try {
        // Verificar si el usuario ya existe
        const existingUser = await User.findOne({
            $or: [
                { email: userData.email },
                { username: userData.username }
            ]
        });
        
        if (existingUser) {
            throw new Error('Ya existe un usuario con este email o nombre de usuario');
        }

        // Hashear la contraseña
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

        // Crear nuevo usuario
        const newUser = new User({
            ...userData,
            password: hashedPassword
        });

        const savedUser = await newUser.save();
        
        // Eliminar password del objeto retornado
        const userObject = savedUser.toObject();
        delete userObject.password;
        
        return userObject;
    } catch (error) {
        console.error('Error en registro:', error.message);
        throw error;
    }
};

export const loginUser = async (credentials) => {
    try {
        // Buscar usuario por username o email
        const user = await User.findOne({
            $or: [
                { email: credentials.email || "" },
                { username: credentials.username || "" }
            ]
        });

        if (!user) {
            throw new Error('Usuario no existe');
        }

        // Verificar contraseña
        const isMatch = await bcrypt.compare(credentials.password, user.password);
        if (!isMatch) {
            throw new Error('Contraseña incorrecta');
        }

        // Verificar que el usuario esté activo
        if (user.status !== 'activo') {
            throw new Error('Usuario inactivo');
        }

        // Generar token JWT
        const token = jwt.sign(
            { 
                userId: user._id,
                username: user.username,
                type: user.type 
            },
            process.env.JWT_SECRET || 'tu_clave_secreta',
            { expiresIn: '24h' }
        );

        // Eliminar password del objeto usuario
        const userObject = user.toObject();
        delete userObject.password;

        return { token, user: userObject };
    } catch (error) {
        console.error('Error en login:', error.message);
        throw error;
    }
};

export const getCurrentUser = async (userId) => {
    try {
        const user = await User.findById(userId)
            .select('-password -__v') // Excluir campos sensibles
            .populate('blocked_users', 'username email'); // Poblar usuarios bloqueados

        if (!user) {
            throw new Error('Usuario no encontrado');
        }

        return user;
    } catch (error) {
        console.error('Error obteniendo usuario actual:', error.message);
        throw error;
    }
};
