import axios from "axios";

// Todas las llamadas HTTP del frontend. El backend identifica al usuario por el JWT,
// así que ninguna función manda USERID del usuario de la sesión.
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3020";
// Microservicio de usuarios (otro equipo); el navegador lo consulta para perfil y foto
const USERS_API_URL = import.meta.env.VITE_USERS_API_URL;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
  timeout: 15000,
});

// Sesión y base de datos activa (ver DatabaseContext) en cada petición
apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.headers["X-DB-Type"] = localStorage.getItem("activeDB") || "mongo";
  return config;
});

// Si el token expiró o no es válido, se cierra la sesión y se vuelve al login
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && getToken()) {
      logout();
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

// Las acciones de CAP responden { value: "<json>" }
const post = async (path, body = {}) => {
  const { data } = await apiClient.post(path, body);
  return typeof data?.value === "string" ? JSON.parse(data.value) : data?.value;
};

// Mensaje que manda el backend (req.reject) o uno genérico si no hubo respuesta
export const errorMessage = (error, fallback) => error.response?.data?.error?.message || fallback;

// ==================== SESIÓN ====================

export const login = async (email, alias) => {
  const { token, user } = await post("/api/v1/auth/login", { email, alias });
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  return user;
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const getToken = () => localStorage.getItem("token");

export const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

export const isAuthenticated = () => Boolean(getToken() && getCurrentUser()?.userid);

// ==================== MICROSERVICIO DE USUARIOS ====================

// El servicio de usuarios responde { value: [{ success, data: [{ dataRes }] }] }
const fetchUserProfile = async (userid) => {
  const { data } = await axios.post(
    `${USERS_API_URL}?ProcessType=getById&LoggedUser=SYSTEM&DBServer=MongoDB`,
    { usuario: { USERID: userid } },
    { timeout: 15000 }
  );
  const result = data.value?.[0];
  return result?.success ? result.data?.[0]?.dataRes ?? null : null;
};

// Una consulta por usuario; si falla se guarda null para no reintentar
const profilePicCache = new Map();

export const getUserProfilePic = async (userid) => {
  if (!profilePicCache.has(userid)) {
    const profile = await fetchUserProfile(userid).catch(() => null);
    profilePicCache.set(userid, profile?.PROFILE_PIC_URL || null);
  }
  return profilePicCache.get(userid);
};

// Completa el usuario de la sesión con rol, fecha de nacimiento y foto
export const enrichCurrentUserData = async () => {
  const currentUser = getCurrentUser();
  if (!currentUser) return null;

  const profile = await fetchUserProfile(currentUser.userid).catch(() => null);
  if (!profile) return currentUser;

  const enrichedUser = {
    ...currentUser,
    roleid: profile.ROLES?.[0]?.ROLEID || null,
    birthdate: profile.BIRTHDATE ? new Date(profile.BIRTHDATE).toISOString().split("T")[0] : null,
    profilePicUrl: profile.PROFILE_PIC_URL || null,
  };
  localStorage.setItem("user", JSON.stringify(enrichedUser));
  return enrichedUser;
};

export const getAllExternalUsers = () => post("/api/v1/external-users/getAllUsers");

// Actualiza el perfil del usuario de la sesión y lo refleja en localStorage
export const updateExternalUser = async (userData) => {
  const { user } = await post("/api/v1/external-users/updateUser", {
    ALIAS: userData.alias,
    PHONENUMBER: userData.phone,
    USERNAME: userData.username,
  });
  localStorage.setItem(
    "user",
    JSON.stringify({
      ...getCurrentUser(),
      username: user.USERNAME,
      alias: user.ALIAS,
      email: user.EMAIL,
      phone: user.PHONENUMBER,
    })
  );
  return user;
};

// ==================== CANALES ====================

export const getAllChannels = () => post("/api/v1/channels/getAllChannels");

// Canales con último mensaje, mensajes sin leer y número de miembros
export const getChannelsSummary = () => post("/api/v1/channels/getChannelsSummary");

export const createChannel = ({ channelname, description }) =>
  post("/api/v1/channels/createChannel", { ZTCHANNEL: { CHANNELNAME: channelname, DESCRIPTION: description || "" } });

export const updateChannel = (channelId, { name, description }) =>
  post("/api/v1/channels/updateChannel", { CHANNELID: channelId, ZTCHANNEL: { CHANNELNAME: name, DESCRIPTION: description } });

export const deleteChannel = (channelId) => post("/api/v1/channels/deleteChannel", { CHANNELID: channelId });

export const getChannelMembers = (channelId) =>
  post("/api/v1/channel-members/getChannelMembers", { CHANNELID: channelId });

export const addUserToChannel = (channelId, userId) =>
  post("/api/v1/channel-members/addUserToChannel", { CHANNELID: channelId, USERID: userId });

// Si userId es el usuario de la sesión, es salir del canal
export const removeUserFromChannel = (channelId, userId) =>
  post("/api/v1/channel-members/removeUserFromChannel", { CHANNELID: channelId, USERID: userId });

// ==================== MENSAJES ====================

export const getMessagesByChannel = (channelId) =>
  post("/api/v1/messages/getMessagesByChannel", { CHANNELID: channelId });

export const getAllMessages = () => post("/api/v1/messages/getAllMessages");

export const createMessage = (channelId, content) =>
  post("/api/v1/messages/createMessage", { ZTMESSAGE: { CHANNELID: channelId, LONGCONTENT: content } });

export const updateMessage = (msgId, newContent) =>
  post("/api/v1/messages/updateMessage", { MSGID: msgId, LONGCONTENT: newContent });

export const deleteMessage = (msgId) => post("/api/v1/messages/deleteMessage", { MSGID: msgId });

export const markMessagesAsRead = (messageIds) => post("/api/v1/messages/markMessagesRead", { MSGIDS: messageIds });

// Quién ha leído el mensaje
export const getAllView = (msgId) => post("/api/v1/messages/getAllView", { MSGID: msgId });

export const getMensajesSistema = () => post("/api/v1/messages/getMensajesSistema");

export const markMensajesSistemaRead = () => post("/api/v1/messages/markMensajesSistemaRead");
