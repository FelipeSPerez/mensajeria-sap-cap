import jwt from 'jsonwebtoken';

/**
 * Middleware para extraer y validar el token JWT
 * Agrega req.user con los datos del token decodificado
 */
export const authMiddleware = (req, res, next) => {
    try {
        // Extraer token del header Authorization
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                error: 'No se proporcionó token de autenticación' 
            });
        }

        const token = authHeader.substring(7); // Remover 'Bearer '

        // Verificar y decodificar el token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'tu_clave_secreta');

        // Agregar datos del usuario al request
        req.user = {
            userid: decoded.userid,      // USERID de gadev (USR00x)
            userId: decoded.userId,      // Compatibilidad
            username: decoded.username,
            alias: decoded.alias,
            email: decoded.email,
            type: decoded.type
        };

        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                error: 'Token expirado. Inicia sesión nuevamente.' 
            });
        }
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                error: 'Token inválido' 
            });
        }

        return res.status(500).json({ 
            error: 'Error al validar autenticación' 
        });
    }
};

/**
 * Extrae el USERID del token JWT para usar en servicios CDS
 * @param {Object} req - Request object de CDS
 * @returns {string|null} - USERID extraído o null
 */
export const extractUserIdFromToken = (req) => {
    try {
        const authHeader = req.headers?.authorization || req._.req?.headers?.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return null;
        }

        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'tu_clave_secreta');
        
        return decoded.userid || decoded.userId;
    } catch (error) {
        console.warn('⚠️ No se pudo extraer USERID del token:', error.message);
        return null;
    }
};
