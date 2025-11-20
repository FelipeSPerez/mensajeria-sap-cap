import axios from 'axios';

const EXTERNAL_API_BASE_URL = 'https://gadev-usuarios.onrender.com/api/users/crud';

/**
 * Obtiene todos los usuarios de la API externa
 * @param {string} loggedUser - Usuario que hace la consulta (para auditoría)
 * @returns {Promise<Array>} Lista de usuarios
 */
export const getAllExternalUsers = async (loggedUser = 'SYSTEM') => {
  try {
    console.log('🔄 Consultando API externa de usuarios...');
    console.log('URL:', EXTERNAL_API_BASE_URL);
    
    // La API usa POST a la action 'crud' con query params (patrón CDS)
    // El body debe tener la estructura { usuario: {} }
    const url = `${EXTERNAL_API_BASE_URL}?ProcessType=getAll&LoggedUser=${loggedUser}&DBServer=MongoDB`;
    
    console.log('Full URL:', url);
    
    const response = await axios.post(
      url,
      { usuario: {} }, // Body con estructura esperada por el servicio
      {
        timeout: 15000,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('✅ Respuesta recibida. Status:', response.status);
    console.log('🔍 Tipo de response.data:', typeof response.data);
    console.log('🔍 Keys de response.data:', Object.keys(response.data || {}));

    // La API de gadev con SAP CDS retorna estructura OData:
    // { @odata.context, value: [{ success, data: [{ dataRes: [...usuarios...] }] }] }
    let users = [];
    
    // Navegar estructura OData
    if (response.data.value && Array.isArray(response.data.value) && response.data.value.length > 0) {
      const bitacoraRoot = response.data.value[0];
      console.log('✓ Encontrado value[0], success:', bitacoraRoot.success);
      
      if (bitacoraRoot.success && Array.isArray(bitacoraRoot.data) && bitacoraRoot.data.length > 0) {
        const dataPaso = bitacoraRoot.data[0];
        console.log('✓ Encontrado data[0], tiene dataRes:', Array.isArray(dataPaso.dataRes));
        
        if (Array.isArray(dataPaso.dataRes)) {
          users = dataPaso.dataRes;
          console.log(`📊 Usuarios encontrados: ${users.length}`);
          console.log(`📊 Mensaje: ${dataPaso.messageUSR}`);
          
          // Debug: mostrar primer usuario
          if (users.length > 0) {
            console.log('🔍 Primer usuario USERID:', users[0].USERID);
          }
        }
      }
    } else {
      console.warn('⚠️ No se encontró estructura value en response.data');
    }
    
    // Filtrar solo usuarios activos y no eliminados
    const activeUsers = users.filter(user => {
      const detailRow = user.DETAIL_ROW || {};
      const isActive = detailRow.ACTIVED === true;
      const isNotDeleted = detailRow.DELETED === false;
      
      console.log(`Usuario ${user.USERID}: ACTIVED=${isActive}, DELETED=${isNotDeleted}`);
      
      return isActive && isNotDeleted;
    });
    
    console.log(`✅ Total usuarios: ${users.length}, Activos: ${activeUsers.length}`);
    
    // Si no hay usuarios activos, retornar todos (para debug)
    if (activeUsers.length === 0 && users.length > 0) {
      console.warn('⚠️ No hay usuarios activos, retornando todos para debug');
      return users;
    }
    
    return activeUsers;
    
  } catch (error) {
    console.error('❌ Error completo:', error.message);
    console.error('Response data:', error.response?.data);
    console.error('Response status:', error.response?.status);
    
    if (error.code === 'ECONNABORTED') {
      throw new Error('Timeout: La API de usuarios tardó demasiado en responder');
    }
    if (error.response?.status === 405) {
      throw new Error(`Método no permitido (405). La API requiere un método diferente. Status: ${error.response.status}`);
    }
    throw new Error(`No se pudo conectar con la API de usuarios: ${error.message}`);
  }
};

/**
 * Busca un usuario específico por USERID en la API externa
 * @param {string} userId - ID del usuario a buscar
 * @param {string} loggedUser - Usuario que hace la consulta
 * @returns {Promise<Object|null>} Usuario encontrado o null
 */
export const getExternalUserById = async (userId, loggedUser = 'SYSTEM') => {
  try {
    const users = await getAllExternalUsers(loggedUser);
    const user = users.find(u => u.USERID === userId);
    
    if (!user) {
      throw new Error(`Usuario ${userId} no encontrado en la API externa`);
    }
    
    return user;
  } catch (error) {
    console.error(`❌ Error al buscar usuario ${userId}:`, error.message);
    throw error;
  }
};

/**
 * Valida que un usuario existe y está activo en la API externa
 * @param {string} userId - ID del usuario a validar
 * @returns {Promise<boolean>} true si existe y está activo
 */
export const validateExternalUserExists = async (userId) => {
  try {
    const user = await getExternalUserById(userId);
    return user !== null;
  } catch (error) {
    return false;
  }
};

/**
 * Obtiene múltiples usuarios por sus IDs
 * @param {Array<string>} userIds - Array de IDs de usuarios
 * @param {string} loggedUser - Usuario que hace la consulta
 * @returns {Promise<Array>} Lista de usuarios encontrados
 */
export const getExternalUsersByIds = async (userIds, loggedUser = 'SYSTEM') => {
  try {
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return [];
    }

    const allUsers = await getAllExternalUsers(loggedUser);
    
    // Filtrar usuarios que coincidan con los IDs solicitados
    return allUsers.filter(user => userIds.includes(user.USERID));
  } catch (error) {
    console.error('❌ Error al obtener usuarios por IDs:', error.message);
    throw error;
  }
};

/**
 * Actualiza un usuario en la API externa (gadev)
 * @param {string} userId - ID del usuario a actualizar
 * @param {Object} userData - Datos a actualizar (alias, phone, etc.)
 * @param {string} loggedUser - Usuario que hace la actualización
 * @returns {Promise<Object>} Usuario actualizado
 */
export const updateExternalUser = async (userId, userData, loggedUser = 'SYSTEM') => {
  try {
    console.log(`🔄 Actualizando usuario ${userId} en API externa...`);
    console.log('Datos a actualizar:', userData);
    
    // ProcessType correcto es "updateOne" según gadev
    const url = `${EXTERNAL_API_BASE_URL}?ProcessType=updateOne&LoggedUser=${loggedUser}&DBServer=MongoDB`;
    
    // Estructura esperada por la API de gadev
    const requestBody = {
      usuario: {
        USERID: userId,
        ...userData  // ALIAS, PHONENUMBER, USERNAME, etc.
      }
    };
    
    console.log('Request URL:', url);
    console.log('Request body:', JSON.stringify(requestBody, null, 2));
    
    const response = await axios.post(
      url,
      requestBody,
      {
        timeout: 15000,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      }
    );
    
    console.log('✅ Respuesta recibida. Status:', response.status);
    
    // Parsear respuesta OData
    if (response.data.value && Array.isArray(response.data.value) && response.data.value.length > 0) {
      const result = response.data.value[0];
      
      if (result.success) {
        console.log(`✅ Usuario ${userId} actualizado exitosamente`);
        console.log(`📊 Mensaje: ${result.data?.[0]?.messageUSR || 'Sin mensaje'}`);
        
        // Retornar el usuario actualizado - dataRes es un OBJETO, no un array
        if (result.data?.[0]?.dataRes) {
          console.log('📦 Usuario actualizado:', result.data[0].dataRes.USERID);
          return result.data[0].dataRes;
        }
        
        // Si no viene el usuario en la respuesta, obtenerlo
        console.log('⚠️ No se encontró dataRes, obteniendo usuario actualizado...');
        return await getExternalUserById(userId, loggedUser);
      } else {
        throw new Error(result.data?.[0]?.messageUSR || 'Error al actualizar usuario');
      }
    }
    
    throw new Error('Respuesta inválida de la API externa');
    
  } catch (error) {
    console.error(`❌ Error al actualizar usuario ${userId}:`, error.message);
    console.error('Response data:', error.response?.data);
    console.error('Response status:', error.response?.status);
    throw new Error(`No se pudo actualizar el usuario: ${error.message}`);
  }
};

/**
 * Busca usuario por EMAIL en la API externa
 * @param {string} email - Email del usuario
 * @returns {Promise<Object|null>} Usuario encontrado o null
 */
export const getExternalUserByEmail = async (email) => {
  try {
    const users = await getAllExternalUsers();
    return users.find(u => u.EMAIL?.toLowerCase() === email?.toLowerCase()) || null;
  } catch (error) {
    console.error(`❌ Error al buscar usuario por email ${email}:`, error.message);
    throw error;
  }
};

/**
 * Busca usuario por ALIAS (username) en la API externa
 * @param {string} alias - Alias del usuario
 * @returns {Promise<Object|null>} Usuario encontrado o null
 */
export const getExternalUserByAlias = async (alias) => {
  try {
    const users = await getAllExternalUsers();
    return users.find(u => u.ALIAS?.toLowerCase() === alias?.toLowerCase()) || null;
  } catch (error) {
    console.error(`❌ Error al buscar usuario por alias ${alias}:`, error.message);
    throw error;
  }
};
