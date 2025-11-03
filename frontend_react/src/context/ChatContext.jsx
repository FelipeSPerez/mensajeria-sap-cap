import { createContext, useContext, useState, useMemo, useCallback } from 'react';
import * as db from '../components/chat/mockData';

// --- USUARIO ACTUAL ---
const CURRENT_USER_ID = 'u-001';

// --- Funciones Helper ---
const getUserById = (userId, users) => users.find(u => u.USERID === userId);
// Función para comparar si dos Sets de usuarios son idénticos
function isSetEqual(setA, setB) {
  if (setA.size !== setB.size) return false;
  for (const item of setA) {
    if (!setB.has(item)) return false;
  }
  return true;
}

const ChatContext = createContext();
export const useChat = () => useContext(ChatContext);

export const ChatProvider = ({ children }) => {
  // 1. ESTADO: Tablas crudas
  const [channels, setChannels] = useState(db.ZTCHANNELS);
  const [channelUsers, setChannelUsers] = useState(db.ZTCHANNELS_USERS);
  const [messages, setMessages] = useState(db.ZTMESSAGES);
  const [messageUsers, setMessageUsers] = useState(db.ZTMESSAGES_USERS);
  const [messageStatus, setMessageStatus] = useState(db.ZTMESSAGES_STATUS);
  const [users, setUsers] = useState(db.ZTUSERS);
  const [selectedChannelId, setSelectedChannelId] = useState(null);

  // 2. MAPAS: Pre-calculamos las relaciones (¡Esto es lo importante!)

  // Crea un Mapa de: Map<CHANNELID, Set<USERID>>
  const channelUserMap = useMemo(() => {
    const map = new Map();
    for (const link of channelUsers) {
      if (!map.has(link.CHANNELID)) {
        map.set(link.CHANNELID, new Set());
      }
      map.get(link.CHANNELID).add(link.USERID);
    }
    return map;
  }, [channelUsers]);

  // Crea un Mapa de: Map<MSGID, Set<USERID>>
  const messageUserMap = useMemo(() => {
    const map = new Map();
    for (const link of messageUsers) {
      if (!map.has(link.MSGID)) {
        map.set(link.MSGID, new Set());
      }
      map.get(link.MSGID).add(link.USERID);
    }
    return map;
  }, [messageUsers]);

    const sendMessage = useCallback((text) => {
    // No enviar si no hay texto o canal seleccionado
    if (!text.trim() || !selectedChannelId) return;

    // 1. Encontrar el grupo de usuarios del canal activo
    const userSet = channelUserMap.get(selectedChannelId);
    if (!userSet) return; // No se encontró el grupo, no hacer nada

    // 2. Crear el nuevo objeto ZTMESSAGES
    const newMsg = {
      MSGID: Date.now(), // Un ID único simple
      LONGCONTENT: text,
      REGUSER: CURRENT_USER_ID,
      REGTIME: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    };

    // 3. Crear los nuevos objetos ZTMESSAGES_USERS
    // (Un link por cada usuario en el grupo)
    const newLinks = Array.from(userSet).map(userId => ({
      MSGID: newMsg.MSGID,
      USERID: userId,
    }));

    // 4. Actualizar el estado (la "base de datos")
    setMessages(prev => [...prev, newMsg]);
    setMessageUsers(prev => [...prev, ...newLinks]);

  }, [selectedChannelId, channelUserMap, setMessages, setMessageUsers]); // Dependencias de la función  

  // Crea un Mapa de: Map<MSGID, ZTMESSAGE> para búsquedas rápidas
  const messageMap = useMemo(() => {
    const map = new Map();
    for (const msg of messages) {
      map.set(msg.MSGID, msg);
    }
    return map;
  }, [messages]);


  // --- 3. LÓGICA DE "JOIN" (Selectores) ---

  // Obtener todos los mensajes que pertenecen a un grupo de usuarios
  const getMessagesForUserSet = (userSet) => {
    const matchingMessages = [];
    // Compara cada mensaje contra el grupo de usuarios del canal
    for (const [msgId, msgUserSet] of messageUserMap.entries()) {
      if (isSetEqual(userSet, msgUserSet)) {
        const message = messageMap.get(msgId);
        if (message) {
          matchingMessages.push(message);
        }
      }
    }
    return matchingMessages;
  };

  // Selector para la BARRA LATERAL
  const channelsForSidebar = useMemo(() => {
    // Obtenemos solo los canales donde está el usuario actual
    const myChannelLinks = channelUsers.filter(cu => cu.USERID === CURRENT_USER_ID);
    const myChannelIds = new Set(myChannelLinks.map(cu => cu.CHANNELID));
    
    // --- ESTA LÍNEA FALTABA ---
    const myChannels = channels.filter(c => myChannelIds.has(c.CHANNELID));
    // ---

    // Ahora 'myChannels' está definido, y el .map() (línea 88) funcionará
    return myChannels.map(channel => {
      // a. Encontrar el grupo de usuarios de este canal
      const userSet = channelUserMap.get(channel.CHANNELID);
      
      // b. Encontrar TODOS los mensajes de este grupo
      const messagesForChannel = getMessagesForUserSet(userSet);

      // c. Encontrar el último mensaje (con el fix de 'Ayer')
      const lastMessage = messagesForChannel.length > 0
        ? messagesForChannel.reduce((latest, current) => {
            const timeLatest = new Date(`1970/01/01 ${latest.REGTIME}`);
            const timeCurrent = new Date(`1970/01/01 ${current.REGTIME}`);
            if (isNaN(timeLatest.getTime())) return current;
            if (isNaN(timeCurrent.getTime())) return latest;
            return timeLatest > timeCurrent ? latest : current;
          })
        : null;

      // d. Calcular no leídos
      const unreadCount = messagesForChannel.filter(msg => {
        return !messageStatus.some(s => s.MSGID === msg.MSGID && s.USERID === CURRENT_USER_ID);
      }).length;

      // e. Devolver objeto "cocinado" (CON LOS DATOS DEL HEADER)
      return {
        id: channel.CHANNELID,
        channelname: channel.CHANNELNAME,
        description: channel.DESCRIPTION, // Para el Header
        memberCount: userSet ? userSet.size : 0, // Para el Header
        lastMessage: lastMessage?.LONGCONTENT || 'Sin mensajes...',
        timestamp: lastMessage?.REGTIME || '',
        unreadCount: unreadCount,
        avatarInitials: channel.CHANNELNAME.substring(0, 2).toUpperCase(),
      };
    });
  }, [channels, channelUsers, messageStatus, users, channelUserMap, messageUserMap, messageMap]);


  // Selector para la VISTA DE CHAT
  const messagesForSelectedChannel = useMemo(() => {
    if (!selectedChannelId) return [];

    // a. Encontrar el grupo de usuarios del canal seleccionado
    const userSet = channelUserMap.get(selectedChannelId);
    if (!userSet) return []; // Canal no encontrado

    // b. Encontrar TODOS los mensajes de este grupo
    const channelMessages = getMessagesForUserSet(userSet)
      .slice() // Fix de mutación
      .sort((a, b) => { // Fix de 'Ayer'
        const timeA = new Date(`1970/01/01 ${a.REGTIME}`);
        const timeB = new Date(`1970/01/01 ${b.REGTIME}`);
        if (isNaN(timeA.getTime())) return -1;
        if (isNaN(timeB.getTime())) return 1;
        return timeA - timeB;
      });

    // c. Mapear a formato "cocinado"
    return channelMessages.map(msg => {
      const sender = getUserById(msg.REGUSER, users);
      return {
        MSGID: msg.MSGID,
        LONGCONTENT: msg.LONGCONTENT,
        REGTIME: msg.REGTIME,
        senderName: sender?.UserName || 'Desconocido',
        isMine: sender?.USERID === CURRENT_USER_ID,
        replyTo: null, // (La lógica de ReplyTo aún no está modelada)
      };
    });
  }, [selectedChannelId, users, channelUserMap, messageUserMap, messageMap]);

  // ... (El 'value' y el 'return' del Provider, recuerda envolver 'value' en useMemo)
  const value = useMemo(() => ({
    channelsForSidebar,
    messagesForSelectedChannel,
    selectedChannelId,
    setSelectedChannelId,
    sendMessage,
    // (puedes exponer los setters de CRUD aquí si los necesitas)
  }), [channelsForSidebar, messagesForSelectedChannel, selectedChannelId]);

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};