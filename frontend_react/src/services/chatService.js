import axios from 'axios';

// URL base del backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3020';


// Token de desarrollo (generado con: node scripts/get-token.js)
const DEV_TOKEN = import.meta.env.VITE_DEV_TOKEN;

// Helper para parsear respuestas que pueden venir como string o ya como objeto
// También maneja formato OData de CDS: { "@odata.context": "...", "value": ... }
const parseResponse = (data) => {
  // Si es formato OData, extraer el value
  if (data && typeof data === 'object' && data.hasOwnProperty('value')) {
    const value = data.value;
    // Si el value es string, parsearlo
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch (e) {
        console.warn('⚠️ No se pudo parsear el value de OData:', value);
        return value;
      }
    }
    return value;
  }

  // Si es string directo, parsearlo
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch (e) {
      console.warn('⚠️ No se pudo parsear la respuesta:', data);
      return data;
    }
  }

  return data;
};

// Crear instancia de axios con configuración base
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  timeout: 15000
});

// Interceptor para agregar token automáticamente a todas las peticiones
apiClient.interceptors.request.use(
  (config) => {
    // Ya no necesitamos token JWT, solo USERID del localStorage
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para manejar errores de autenticación
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Sesión inválida
      localStorage.removeItem('user');
      console.warn('⚠️ Sesión inválida. Debes iniciar sesión nuevamente.');
    }
    return Promise.reject(error);
  }
);

// ==================== AUTENTICACIÓN ====================

/**
 * Login simple: email + alias
 */
export const login = async (email, alias) => {
  try {
    const response = await apiClient.post('/api/v1/auth/login', { email, alias });

    const data = parseResponse(response.data);

    if (!data.success || !data.user) {
      throw new Error('Respuesta de login inválida');
    }

    // Guardar usuario en localStorage
    localStorage.setItem('user', JSON.stringify(data.user));

    return data.user;
  } catch (error) {
    console.error('❌ Error en login:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Logout
 */
export const logout = () => {
  localStorage.removeItem('user');
};

/**
 * Obtener usuario actual del localStorage
 */
export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  if (!userStr || userStr === 'undefined' || userStr === 'null') {
    return null;
  }
  try {
    return JSON.parse(userStr);
  } catch (error) {
    console.warn('⚠️ Error parseando usuario del localStorage:', error);
    localStorage.removeItem('user');
    return null;
  }
};

/**
 * Verificar si hay sesión activa
 */
export const isAuthenticated = () => {
  return !!localStorage.getItem('user');
};

// ==================== USUARIOS EXTERNOS ====================

export const getAllExternalUsers = async () => {
  try {
    const response = await apiClient.post('/api/v1/external-users/getAllUsers', {
      LOGGEDUSER: getCurrentUser()?.userid || 'SYSTEM'
    });
    return parseResponse(response.data);
  } catch (error) {
    console.error('❌ Error al obtener usuarios externos:', error);
    throw error;
  }
};

export const getExternalUserById = async (userid) => {
  try {
    const response = await apiClient.post('/api/v1/external-users/getUserById', {
      USERID: userid
    });
    return parseResponse(response.data);
  } catch (error) {
    console.error('❌ Error al obtener usuario externo:', error);
    throw error;
  }
};

export const updateExternalUser = async (userid, userData) => {
  try {
    const currentUser = getCurrentUser();
    const response = await apiClient.post('/api/v1/external-users/updateUser', {
      USERID: userid,
      ALIAS: userData.alias,
      PHONENUMBER: userData.phone,
      USERNAME: userData.username,
      LOGGEDUSER: currentUser?.userid || userid
    });

    const result = parseResponse(response.data);

    if (result.success && result.user) {
      // Actualizar localStorage si es el usuario actual
      if (currentUser && currentUser.userid === userid) {
        const updatedUser = {
          userid: result.user.USERID,
          username: result.user.USERNAME,
          alias: result.user.ALIAS,
          email: result.user.EMAIL,
          phone: result.user.PHONENUMBER
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        console.log('Usuario actualizado exitosamente');
      }
      return result.user;
    }

    throw new Error('Respuesta inválida del servidor');
  } catch (error) {
    console.error('❌ Error al actualizar usuario:', error);
    throw error;
  }
};

// ==================== CANALES ====================

export const getAllChannels = async () => {
  try {
    const currentUser = getCurrentUser();

    if (!currentUser?.userid) {
      console.error('❌ No hay usuario o falta userid');
      return [];
    }

    const response = await apiClient.post(
      `/api/v1/channels/getAllChannels`,
      { USERID: currentUser.userid }
    );

    return parseResponse(response.data);

  } catch (error) {
    console.error('❌ Error getAllChannels:', error);
    throw error;
  }
};

export const getChannelsSummary = async () => {
  try {
    const currentUser = getCurrentUser();

    if (!currentUser?.userid) {
      console.error('❌ No hay usuario o falta userid');
      return [];
    }

    const response = await apiClient.post(
      `/api/v1/channels/getChannelsSummary`,
      { USERID: currentUser.userid }
    );

    return parseResponse(response.data);

  } catch (error) {
    console.error('❌ Error getChannelsSummary:', error);
    throw error;
  }
};

export const createChannel = async (channelData) => {
  try {
    const response = await apiClient.post(
      `/api/v1/channels/createChannel`,
      {
        ZTCHANNEL: {
          CHANNELNAME: channelData.channelname,
          DESCRIPTION: channelData.description || '',
          REGUSER: channelData.creatorId
        }
      }
    );
    return parseResponse(response.data);

  } catch (error) {
    console.error('❌ Error crear canal:', error);
    throw error;
  }
};

export const getChannelMembers = async (channelId) => {
  try {
    const response = await apiClient.post(
      `/api/v1/channel-members/getChannelMembers`,
      { CHANNELID: channelId }
    );
    return parseResponse(response.data);

  } catch (error) {
    console.error('❌ Error miembros canal:', error);
    throw error;
  }
};

export const addUserToChannel = async (channelId, userId) => {
  try {
    const currentUser = getCurrentUser();

    const response = await apiClient.post(
      `/api/v1/channel-members/addUserToChannel`,
      {
        CHANNELID: channelId,
        USERID: userId,
        REGUSER: currentUser?.userid || 'SYSTEM'
      }
    );
    return parseResponse(response.data);

  } catch (error) {
    console.error('❌ Error addUserToChannel:', error);
    throw error;
  }
};
// Salir de un canal (Eliminar mi usuario)
export const removeUserFromChannel = async (channelId, userId) => {
  try {
    const currentUser = getCurrentUser();
    const response = await apiClient.post('/api/v1/channel-members/removeUserFromChannel', {
      CHANNELID: channelId,
      USERID: userId,
      MODUSER: currentUser?.userid || 'SYSTEM'
    });
    return parseResponse(response.data);
  } catch (error) {
    console.error('❌ Error al salir del canal:', error);
    throw error;
  }
};

// Editar nombre/descripción del canal
export const updateChannel = async (channelId, channelData) => {
  try {
    const currentUser = getCurrentUser();
    const response = await apiClient.post('/api/v1/channels/updateChannel', {
      CHANNELID: channelId,
      ZTCHANNEL: {
        CHANNELNAME: channelData.name,
        DESCRIPTION: channelData.description
      },
      USERID: currentUser?.userid
    });
    return parseResponse(response.data);
  } catch (error) {
    console.error('❌ Error al actualizar canal:', error);
    throw error;
  }
};

// Eliminar canal (Borrado lógico)
export const deleteChannel = async (channelId) => {
  try {
    const response = await apiClient.post('/api/v1/channels/deleteChannel', {
      CHANNELID: channelId
    });
    return parseResponse(response.data);
  } catch (error) {
    console.error('❌ Error al eliminar canal:', error);
    throw error;
  }
};


// ==================== MENSAJES ====================

export const getMessagesByChannel = async (channelId) => {
  try {
    const response = await apiClient.post(
      `/api/v1/messages/getMessagesByChannel`,
      { CHANNELID: channelId }
    );
    return parseResponse(response.data);

  } catch (error) {
    console.error('❌ Error mensajes canal:', error);
    throw error;
  }
};

export const createMessage = async (channelId, content) => {
  try {
    const currentUser = getCurrentUser();

    const response = await apiClient.post(
      `/api/v1/messages/createMessage`,
      {
        ZTMESSAGE: {
          CHANNELID: channelId,
          LONGCONTENT: content,
          REGUSER: currentUser?.userid || 'SYSTEM'
        }
      }
    );
    console.log("response createMessage:", parseResponse(response.data));
    return parseResponse(response.data);

  } catch (error) {
    console.error('❌ Error crear mensaje:', error);
    throw error;
  }
};

export const markMessagesAsRead = async (messageIds) => {
  try {
    const currentUser = getCurrentUser();

    const readReceipts = messageIds.map(msgId => ({
      MSGID: msgId,
      USERID: currentUser?.userid
    }));

    const response = await apiClient.post(
      `/api/v1/messages/markMessagesRead`,
      { READ_RECEIPTS: readReceipts }
    );

    return parseResponse(response.data);

  } catch (error) {
    console.error('❌ Error markMessagesAsRead:', error);
    throw error;
  }
};

export const updateMessage = async (msgId, newContent) => {
  try {
    const currentUser = getCurrentUser();

    if (!currentUser?.userid) throw new Error('Usuario no autenticado');

    const response = await apiClient.post(
      `/api/v1/messages/updateMessage`,
      {
        MSGID: msgId,
        LONGCONTENT: newContent,
        USERID: currentUser.userid
      }
    );
    return parseResponse(response.data);

  } catch (error) {
    console.error('❌ Error updateMessage:', error);
    throw error;
  }
};

export const getAllMessages = async () => {
  try {
    const response = await apiClient.post(
      `/api/v1/messages/getAllMessages`
    );
    return parseResponse(response.data);

  } catch (error) {
    console.error('❌ Error obtener mensajes:', error);
    throw error;
  }
};

export const getAllMessageStatus = async () => {
  try {
    const response = await apiClient.post(
      `/api/v1/messages/getAllMessageStatus`
    );
    return parseResponse(response.data);

  } catch (error) {
    console.error('❌ Error estados mensajes:', error);
    throw error;
  }
};

export const deleteMessage = async (msgId) => {
  try {
    const response = await apiClient.post(
      `/api/v1/messages/deleteMessage`,
      {},   // body vacío
      { params: { msgid: msgId } } // ← AQUÍ van los query params
    );

    return parseResponse(response.data);

  } catch (error) {
    console.error('❌ Error deleteMessage:', error.response?.data || error);
    throw error;
  }
};


// ==================== COMPATIBILIDAD ====================
// Mantener compatibilidad con código existente
export const channelsAPI = {
  getAll: getAllChannels,
  create: createChannel,
  getMembers: getChannelMembers,
  addMember: addUserToChannel
};

export const messagesAPI = {
  getAll: getAllMessages,
  getByChannel: getMessagesByChannel,
  create: createMessage,
  markAsRead: markMessagesAsRead,
  delete: deleteMessage
};