import { getExternalUserByEmail } from './external_users_service.js';

/**
 * Login simple: valida email y alias contra API de gadev
 * @param {string} email - Email del usuario
 * @param {string} alias - Alias del usuario (usado como contraseña)
 * @returns {Object} Datos del usuario si las credenciales son válidas
 */
export const loginUser = async (email, alias) => {
  try {
    console.log('🔐 Intentando login:', email);

    // Buscar usuario en gadev por email
    const externalUser = await getExternalUserByEmail(email);

    if (!externalUser) {
      throw new Error('Usuario no encontrado');
    }

    console.log('👤 Usuario encontrado:', externalUser.USERID);

    // Validar que el alias coincida
    if (externalUser.ALIAS !== alias) {
      throw new Error('Credenciales inválidas');
    }

    // Validar que el usuario esté activo
    if (!externalUser.ACTIVED || externalUser.DELETED) {
      throw new Error('Usuario inactivo o eliminado');
    }

    console.log('✅ Login exitoso:', externalUser.USERID);

    // Retornar datos del usuario
    return {
      success: true,
      user: {
        userid: externalUser.USERID,
        username: externalUser.USERNAME,
        email: externalUser.EMAIL,
        alias: externalUser.ALIAS,
        phone: externalUser.PHONENUMBER,
        cediid: externalUser.CEDIID,
        actived: externalUser.ACTIVED
      }
    };
  } catch (error) {
    console.error('❌ Error en login:', error.message);
    throw error;
  }
};
