import axios from "axios";
const isMongoActive = () => {
  return (localStorage.getItem("activeDB") || "mongo") === "mongo";
};
// URL base del backend
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3020";

// Token de desarrollo (generado con: node scripts/get-token.js)
const DEV_TOKEN = import.meta.env.VITE_DEV_TOKEN;

// Helper para parsear respuestas que pueden venir como string o ya como objeto
// También maneja formato OData de CDS: { "@odata.context": "...", "value": ... }
const parseResponse = (data) => {
  // Si es formato OData, extraer el value
  if (data && typeof data === "object" && data.hasOwnProperty("value")) {
    const value = data.value;
    // Si el value es string, parsearlo
    if (typeof value === "string") {
      try {
        return JSON.parse(value);
      } catch (e) {
        console.warn("⚠️ No se pudo parsear el value de OData:", value);
        return value;
      }
    }
    return value;
  }

  // Si es string directo, parsearlo
  if (typeof data === "string") {
    try {
      return JSON.parse(data);
    } catch (e) {
      console.warn("⚠️ No se pudo parsear la respuesta:", data);
      return data;
    }
  }

  return data;
};

// Crear instancia de axios con configuración base
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15000,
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
      localStorage.removeItem("user");
      console.warn("⚠️ Sesión inválida. Debes iniciar sesión nuevamente.");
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
    const response = await apiClient.post("/api/v1/auth/login", { email, alias });

    const data = parseResponse(response.data);

    if (!data.success || !data.user) {
      throw new Error("Respuesta de login inválida");
    }

    // Guardar usuario en localStorage
    localStorage.setItem("user", JSON.stringify(data.user));

    return data.user;
  } catch (error) {
    console.error("❌ Error en login:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Logout
 */
export const logout = () => {
  localStorage.removeItem("user");
};

/**
 * Obtener usuario actual del localStorage
 */
export const getCurrentUser = () => {
  const userStr = localStorage.getItem("user");
  if (!userStr || userStr === "undefined" || userStr === "null") {
    return null;
  }
  try {
    return JSON.parse(userStr);
  } catch (error) {
    console.warn("⚠️ Error parseando usuario del localStorage:", error);
    localStorage.removeItem("user");
    return null;
  }
};

/**
 * Verificar si hay sesión activa
 */
export const isAuthenticated = () => {
  return !!localStorage.getItem("user");
};

// ==================== CACHE DE FOTOS DE PERFIL ====================

/**
 * Cache en memoria para fotos de perfil
 * Map<userid, profilePicUrl>
 */
const profilePicCache = new Map();

/**
 * Obtener foto de perfil de un usuario (con cache optimizado)
 * @param {string} userid - ID del usuario
 * @returns {Promise<string|null>} URL de la foto o null
 */
export const getUserProfilePic = async (userid) => {
  try {
    // 1. Verificar cache primero
    if (profilePicCache.has(userid)) {
      return profilePicCache.get(userid);
    }

    // 2. Si no está en cache, hacer petición a gadev
    const GADEV_API_URL = "https://gadev-usuarios.onrender.com/api/users/crud";
    const url = `${GADEV_API_URL}?ProcessType=getById&LoggedUser=SYSTEM&DBServer=MongoDB`;

    const response = await axios.post(
      url,
      {
        usuario: {
          USERID: userid,
        },
      },
      {
        timeout: 15000,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      }
    );

    // 3. Parsear respuesta
    let profilePicUrl = null;
    if (response.data.value && Array.isArray(response.data.value) && response.data.value.length > 0) {
      const bitacoraRoot = response.data.value[0];

      if (bitacoraRoot.success && Array.isArray(bitacoraRoot.data) && bitacoraRoot.data.length > 0) {
        const dataPaso = bitacoraRoot.data[0];
        const userData = dataPaso.dataRes;
        profilePicUrl = userData?.PROFILE_PIC_URL || null;
      }
    }

    // 4. Guardar en cache
    profilePicCache.set(userid, profilePicUrl);

    return profilePicUrl;
  } catch (error) {
    console.error(`❌ Error al obtener foto de perfil de ${userid}:`, error);
    // Guardar null en cache para evitar reintentos
    profilePicCache.set(userid, null);
    return null;
  }
};

/**
 * Limpiar cache de fotos de perfil (útil para refrescar)
 */
export const clearProfilePicCache = () => {
  profilePicCache.clear();
};

// ==================== ENRIQUECIMIENTO DE USUARIO ACTUAL ====================

/**
 * Enriquecer datos del usuario actual con información adicional de gadev
 * Obtiene: ROLEID, BIRTHDATE, PROFILE_PIC_URL directamente de la API de gadev usando getById
 */
export const enrichCurrentUserData = async () => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser || !currentUser.userid) {
      console.warn("⚠️ No hay usuario en sesión");
      return null;
    }

    // Llamar directamente a la API de gadev con getById
    const GADEV_API_URL = "https://gadev-usuarios.onrender.com/api/users/crud";
    const url = `${GADEV_API_URL}?ProcessType=getById&LoggedUser=SYSTEM&DBServer=MongoDB`;

    const response = await axios.post(
      url,
      {
        usuario: {
          USERID: currentUser.userid,
        },
      },
      {
        timeout: 15000,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      }
    );

    // Parsear respuesta OData de gadev
    let fullUserData = null;
    if (response.data.value && Array.isArray(response.data.value) && response.data.value.length > 0) {
      const bitacoraRoot = response.data.value[0];

      if (bitacoraRoot.success && Array.isArray(bitacoraRoot.data) && bitacoraRoot.data.length > 0) {
        const dataPaso = bitacoraRoot.data[0];
        fullUserData = dataPaso.dataRes; // getById retorna un objeto, no un array
      }
    }

    if (!fullUserData) {
      console.warn("⚠️ No se encontró el usuario en la API de gadev");
      return currentUser;
    }

    // Extraer ROLEID del primer rol
    const roleid = fullUserData.ROLES?.[0]?.ROLEID || null;

    // Extraer solo la fecha de BIRTHDATE
    let birthdate = null;
    if (fullUserData.BIRTHDATE) {
      const date = new Date(fullUserData.BIRTHDATE);
      birthdate = date.toISOString().split("T")[0]; // Formato: YYYY-MM-DD
    }

    // Crear usuario enriquecido
    const enrichedUser = {
      ...currentUser,
      roleid: roleid,
      birthdate: birthdate,
      profilePicUrl: fullUserData.PROFILE_PIC_URL || null,
    };

    // Actualizar localStorage con los datos enriquecidos
    localStorage.setItem("user", JSON.stringify(enrichedUser));

    return enrichedUser;
  } catch (error) {
    console.error("❌ Error al enriquecer datos del usuario:", error);
    // Retornar usuario actual sin cambios si hay error
    return getCurrentUser();
  }
};

// ==================== USUARIOS EXTERNOS ====================

export const getAllExternalUsers = async () => {
  try {
    const response = await apiClient.post("/api/v1/external-users/getAllUsers", {
      LOGGEDUSER: getCurrentUser()?.userid || "SYSTEM",
    });
    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al obtener usuarios externos:", error);
    throw error;
  }
};

export const getExternalUserById = async (userid) => {
  try {
    const response = await apiClient.post("/api/v1/external-users/getUserById", {
      USERID: userid,
    });
    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al obtener usuario externo:", error);
    throw error;
  }
};

export const updateExternalUser = async (userid, userData) => {
  try {
    const currentUser = getCurrentUser();
    const response = await apiClient.post("/api/v1/external-users/updateUser", {
      USERID: userid,
      ALIAS: userData.alias,
      PHONENUMBER: userData.phone,
      USERNAME: userData.username,
      LOGGEDUSER: currentUser?.userid || userid,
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
          phone: result.user.PHONENUMBER,
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        console.log("Usuario actualizado exitosamente");
      }
      return result.user;
    }

    throw new Error("Respuesta inválida del servidor");
  } catch (error) {
    console.error("❌ Error al actualizar usuario:", error);
    throw error;
  }
};

// ==================== CANALES ====================

export const getAllChannels = async () => {
  try {
    const currentUser = getCurrentUser();

    if (!currentUser || !currentUser.userid) {
      console.error("❌ No hay usuario en localStorage o falta userid");
      return [];
    }

    const response = await apiClient.post("/api/v1/channels/getAllChannels", {
      USERID: currentUser.userid,
      DBTYPE: isMongoActive() ? "mongo" : "cosmos", //DOne
    });

    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al obtener canales:", error);
    console.error("   Response data:", error.response?.data);
    console.error("   Status:", error.response?.status);
    throw error;
  }
};

/**
 * 🚀 OPTIMIZADO: Obtener canales con resumen (último mensaje + conteo no leídos)
 * Reemplaza la necesidad de cargar todos los mensajes en el cliente
 */
export const getChannelsSummary = async () => {
  try {
    const currentUser = getCurrentUser();

    if (!currentUser || !currentUser.userid) {
      console.error("❌ No hay usuario en localStorage o falta userid");
      return [];
    }

    const response = await apiClient.post("/api/v1/channels/getChannelsSummary", {
      USERID: currentUser.userid,
      DBTYPE: isMongoActive() ? "mongo" : "cosmos", //DOne
    });

    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al obtener resumen de canales:", error);
    throw error;
  }
};

export const createChannel = async (channelData) => {
  try {
    const activeDB = localStorage.getItem("activeDB") || "mongo";

    const response = await apiClient.post(`/api/v1/channels/createChannel?dbType=${activeDB}`, {
      ZTCHANNEL: {
        CHANNELNAME: channelData.channelname,
        DESCRIPTION: channelData.description || "",
        REGUSER: channelData.creatorId,
      },
    }); //done

    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al crear canal:", error);
    throw error;
  }
};

export const getChannelMembers = async (channelId) => {
  try {
    const response = await apiClient.post("/api/v1/channel-members/getChannelMembers", {
      CHANNELID: channelId,
      DBTYPE: isMongoActive() ? "mongo" : "cosmos",
    });
    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al obtener miembros del canal:", error); //Done
    throw error;
  }
};

export const addUserToChannel = async (channelId, userId) => {
  try {
    const currentUser = getCurrentUser();
    const response = await apiClient.post("/api/v1/channel-members/addUserToChannel", {
      CHANNELID: channelId,
      USERID: userId,
      REGUSER: currentUser?.userid || "SYSTEM",
      DBTYPE: isMongoActive() ? "mongo" : "cosmos", //Done
    });
    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al agregar usuario al canal:", error);
    throw error;
  }
};
// Salir de un canal (Eliminar mi usuario)
export const removeUserFromChannel = async (channelId, userId) => {
  try {
    const activeDB = isMongoActive() ? "mongo" : "cosmos";
    const currentUser = getCurrentUser();

    // Pasamos dbType por query params
    const response = await apiClient.post(`/api/v1/channel-members/removeUserFromChannel?dbType=${activeDB}`, {
      CHANNELID: channelId,
      USERID: userId,
      MODUSER: currentUser?.userid || "SYSTEM",
    });

    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al salir del canal:", error);
    throw error;
  }
};

// Editar nombre/descripción del canal
export const updateChannel = async (channelId, channelData) => {
  try {
    //Por query
    const activeDB = localStorage.getItem("activeDB") || "mongo";

    const currentUser = getCurrentUser();
    const response = await apiClient.post(`/api/v1/channels/updateChannel?dbType=${activeDB}`, {
      CHANNELID: channelId,
      ZTCHANNEL: {
        CHANNELNAME: channelData.name,
        DESCRIPTION: channelData.description,
      },
      USERID: currentUser?.userid,
    });
    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al actualizar canal:", error);
    throw error;
  }
};

// Eliminar canal (Borrado lógico)
export const deleteChannel = async (channelId) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser?.userid) {
      throw new Error("Usuario no autenticado");
    }

    const activeDB = isMongoActive() ? "mongo" : "cosmos";

    // Pasamos DBTYPE por query params
    const response = await apiClient.post(`/api/v1/channels/deleteChannel?dbType=${activeDB}`, {
      CHANNELID: channelId,
      USERID: currentUser.userid,
    });

    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al eliminar canal:", error);
    throw error;
  }
};

// ==================== MENSAJES ====================

export const getMessagesByChannel = async (channelId) => {
  try {
    const response = await apiClient.post("/api/v1/messages/getMessagesByChannel", {
      CHANNELID: channelId,
      DBTYPE: isMongoActive() ? "mongo" : "cosmos",
    });
    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al obtener mensajes del canal:", error);
    throw error;
  } //Done
};

export const createMessage = async (channelId, content) => {
  try {
    const activeDB = localStorage.getItem("activeDB") || "mongo";
    const currentUser = getCurrentUser();

    // Pasamos DBTYPE por query params
    const response = await apiClient.post(`/api/v1/messages/createMessage?dbType=${activeDB}`, {
      ZTMESSAGE: {
        CHANNELID: channelId,
        LONGCONTENT: content,
        REGUSER: currentUser?.userid || "SYSTEM",
      },
    });

    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al crear mensaje:", error);
    throw error;
  }
};

export const markMessagesAsRead = async (messageIds) => {
  try {
    const currentUser = getCurrentUser();
    const readReceipts = messageIds.map((msgId) => ({
      MSGID: msgId,
      USERID: currentUser?.userid,
    }));

    // El backend decidirá si usa Mongo o Cosmos automáticamente
    const response = await apiClient.post("/api/v1/messages/markMessagesRead", { READ_RECEIPTS: readReceipts });

    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al marcar mensajes como leídos:", error);
    throw error;
  }
};

// Actualizar mensaje (Mongo + Cosmos)
export const updateMessage = async (msgId, newContent) => {
  try {
    //  Verificar usuario autenticado
    const currentUser = getCurrentUser();
    if (!currentUser?.userid) {
      throw new Error("Usuario no autenticado");
    }

    //  Determinar base de datos activa
    const activeDB = isMongoActive() ? "mongo" : "cosmos";

    //  Llamar al backend para ACTUALIZAR el mensaje
    const response = await apiClient.post(
      `/api/v1/messages/updateMessage?dbType=${activeDB}`,
      {
        MSGID: msgId,
        LONGCONTENT: newContent,
        USERID: currentUser.userid,
      }
    );

    // Parsear y retornar la respuesta
    return parseResponse(response.data);

  } catch (error) {
    console.error("❌ Error al actualizar mensaje:", error);
    throw error;
  }
};

// Eliminar mensaje
export const deleteMessage = async (msgId) => {
  try {
    // Verificar usuario autenticado
    const currentUser = getCurrentUser();
    if (!currentUser?.userid) {
      throw new Error("Usuario no autenticado");
    }

    //  Determinar base de datos activa
    const activeDB = isMongoActive() ? "mongo" : "cosmos";

    //  Llamar al backend para eliminar el mensaje
    const response = await apiClient.post(
      `/api/v1/messages/deleteMessage?dbType=${activeDB}`,
      {
        MSGID: msgId,
        USERID: currentUser.userid,
      }
    );

    //  Parsear y retornar la respuesta
    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al eliminar mensaje:", error);
    throw error;
  }
};

export const getAllMessages = async () => {
  try {
    const activeDB = localStorage.getItem("activeDB") || "mongo";

    // Pasamos DBTYPE por query params
    const response = await apiClient.post(`/api/v1/messages/getAllMessages?DBTYPE=${activeDB}`);

    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al obtener todos los mensajes:", error);
    throw error;
  }
};

export const getAllMessageStatus = async () => {
  try {
    const activeDB = localStorage.getItem("activeDB") || "mongo";

    // Pasamos DBTYPE por query params
    const response = await apiClient.post(`/api/v1/messages/getAllMessageStatus?DBTYPE=${activeDB}`);

    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al obtener estados de mensajes:", error);
    throw error;
  }
};

export const getAllView = async (MSGID) => {
  try {
    const activeDB = localStorage.getItem("activeDB") || "mongo";

    // Pasamos DBTYPE por query params
    const response = await apiClient.post(`/api/v1/messages/getAllView?DBTYPE=${activeDB}&MSGID=${MSGID}`);

    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al obtener vistos de mensajes:", error);
    throw error;
  }
};

export const getMensajesSistema = async () => {
  try {
    const currentUser = getCurrentUser();
    const response = await apiClient.post("/api/v1/messages/getMensajesSistema", { USERID: currentUser.userid });
    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al obtener los mensajes de sistema:", error);
    throw error;
  }
};

export const markMensajesSistemaRead = async () => {
  try {
    const currentUser = getCurrentUser();
    const response = await apiClient.post("/api/v1/messages/markMensajesSistemaRead", { USERID: currentUser.userid });
    return parseResponse(response.data);
  } catch (error) {
    console.error("❌ Error al obtener los mensajes de sistema:", error);
    throw error;
  }
};

// ==================== COMPATIBILIDAD ====================
// Mantener compatibilidad con código existente
export const channelsAPI = {
  getAll: getAllChannels,
  create: createChannel,
  getMembers: getChannelMembers,
  addMember: addUserToChannel,
};

export const messagesAPI = {
  getAll: getAllMessages,
  getByChannel: getMessagesByChannel,
  create: createMessage,
  markAsRead: markMessagesAsRead,
};
