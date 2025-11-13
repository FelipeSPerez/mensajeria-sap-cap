import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import * as db from '../components/chat/mockData';

// --- USUARIO ACTUAL ---
const CURRENT_USER_ID = 'u-001';

// --- Helpers ---
const getUserById = (userId, users) => users.find(u => u.USERID === userId);

const getFullDate = (msg) => {
  if (!msg || !msg.REGDATE || !msg.REGTIME) return new Date(0);
  return new Date(`${msg.REGDATE}T${msg.REGTIME}`); // <-- Sintaxis corregida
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

  // 2. MAPA: (Solo necesitamos este, para el memberCount)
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


  // --- 3. LÓGICA DE "JOIN" (¡AHORA MUCHO MÁS SIMPLE!) ---

  // Selector para la BARRA LATERAL
  const channelsForSidebar = useMemo(() => {
    const myChannelLinks = channelUsers.filter(cu => cu.USERID === CURRENT_USER_ID);
    const myChannelIds = new Set(myChannelLinks.map(cu => cu.CHANNELID));
    const myChannels = channels.filter(c => myChannelIds.has(c.CHANNELID));

    return myChannels.map(channel => {
      const userSet = channelUserMap.get(channel.CHANNELID);
      const memberCount = userSet ? userSet.size : 0; // <-- Conteo de miembros
      
      // a. Encontrar mensajes ¡USANDO CHANNELID!
      const messagesForChannel = messages.filter(m => m.CHANNELID === channel.CHANNELID);

      // b. Encontrar el último mensaje
      const lastMessage = messagesForChannel.length > 0
        ? messagesForChannel.reduce((latest, current) => 
            getFullDate(latest) > getFullDate(current) ? latest : current
          )
        : null;

      // c. Calcular no leídos
      const unreadCount = messagesForChannel.filter(msg => 
        !messageStatus.some(s => s.MSGID === msg.MSGID && s.USERID === CURRENT_USER_ID)
      ).length;

      // d. Devolver objeto "cocinado"
      return {
        id: channel.CHANNELID,
        channelname: channel.CHANNELNAME,
        description: channel.DESCRIPTION, 
        memberCount: userSet ? userSet.size : 0, 
        lastMessage: lastMessage?.LONGCONTENT || 'Sin mensajes...',
        timestamp: lastMessage?.REGTIME || '',
        unreadCount: unreadCount,
        avatarInitials: channel.CHANNELNAME.substring(0, 2).toUpperCase(),
        
        // --- ¡LÓGICA INTEGRADA! ---
        isDirect: memberCount === 2, 
        isGroup: memberCount > 2
      };
    });
  }, [channels, channelUsers, messages, messageStatus, channelUserMap]); // ¡Dependencias más simples!


  // Selector para la VISTA DE CHAT
  const messagesForSelectedChannel = useMemo(() => {
    if (!selectedChannelId) return [];

    // --- ¡LÓGICA INTEGRADA! ---
    // (Para canales de sistema de solo lectura)
    if (selectedChannelId.startsWith('system_')) {
      if (selectedChannelId === 'system_notifications') {
        return [{ MSGID: 'sys1', LONGCONTENT: 'El sistema se actualizó a la v2.15.1', REGTIME: '10:00', REGDATE: '2025-01-01', senderName: 'Sistema', isMine: false }];
      }
      if (selectedChannelId === 'system_errors') {
        return [{ MSGID: 'sys2', LONGCONTENT: 'Fallo al conectar con el servidor Azure Cosmos.', REGTIME: '09:30', REGDATE: '2025-01-01', senderName: 'Errores', isMine: false }];
      }
    }
    // --- FIN DE LÓGICA INTEGRADA ---

    const channelMessages = messages
      .filter(m => m.CHANNELID === selectedChannelId)
      .slice()
      .sort((a, b) => getFullDate(a) - getFullDate(b));

    // b. Mapear a formato "cocinado"
    return channelMessages.map(msg => {
      const sender = getUserById(msg.REGUSER, users);
      const modifier = msg.MODUSER ? getUserById(msg.MODUSER, users) : null;
      return {
        ...msg,
        MSGID: msg.MSGID,
        LONGCONTENT: msg.LONGCONTENT,
        REGTIME: msg.REGTIME,
        REGDATE: msg.REGDATE,
        senderName: sender?.UserName || 'Desconocido',
        modifierName: modifier?.UserName || msg.MODUSER,
        isMine: sender?.USERID === CURRENT_USER_ID,
        replyTo: null,
      };
    });
  }, [selectedChannelId, messages, users]); // ¡Dependencias mucho más simples!

  const selectChannel = useCallback((channelId) => {
    // 1. Pone el canal como "activo"
    setSelectedChannelId(channelId);

    // --- ¡LÓGICA INTEGRADA! ---
    // (No marcar como leídos los canales de sistema)
    if (channelId.startsWith('system_')) return; 
    // --- FIN DE LÓGICA INTEGRADA ---

    // 2. Encuentra todos los mensajes de este canal
    const messagesForThisChannel = messages.filter(m => m.CHANNELID === channelId);

    // 3. Filtra solo los que están NO LEÍDOS
    const unreadMessages = messagesForThisChannel.filter(msg => 
      !messageStatus.some(s => 
        s.MSGID === msg.MSGID && s.USERID === CURRENT_USER_ID
      )
    );

    if (unreadMessages.length === 0) return;

    // 5. Crea los nuevos "recibos de lectura"
    const newReadReceipts = unreadMessages.map(msg => ({
      MSGID: msg.MSGID,
      USERID: CURRENT_USER_ID, // El usuario actual
      STATUSID: 'READ',      // El estado "leído"
    }));

    // 6. Actualiza el estado 'messageStatus'
    setMessageStatus(prevStatus => [...prevStatus, ...newReadReceipts]);
    
  }, [messages, messageStatus, setMessageStatus]); 

  // Función para ENVIAR MENSAJE
  const sendMessage = useCallback((text) => {
    if (!text.trim() || !selectedChannelId) return;

    const userSet = channelUserMap.get(selectedChannelId);
    if (!userSet) return; 

    // ... (Formatear fecha)
    const today = new Date();
    // --- ¡SINTAXIS CORREGIDA! ---
    const formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    // 1. Crear el nuevo ZTMESSAGES
    const newMsg = {
      MSGID: Date.now(),
      CHANNELID: selectedChannelId,
      LONGCONTENT: text,
      REGUSER: CURRENT_USER_ID,
      REGTIME: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      REGDATE: formattedDate,
    };


    // 2. Crear los nuevos ZTMESSAGES_USERS
    const newLinks = Array.from(userSet).map(userId => ({
      MSGID: newMsg.MSGID,
      USERID: userId,
    }));

    // 3. ¡NUEVO! Crear el recibo de lectura PARA EL REMITENTE
    const senderReadReceipt = {
      MSGID: newMsg.MSGID,
      USERID: CURRENT_USER_ID, 
      STATUSID: 'READ'
    };

    // 4. Actualizar todos los estados
    setMessages(prev => [...prev, newMsg]);
    setMessageUsers(prev => [...prev, ...newLinks]);
    setMessageStatus(prev => [...prev, senderReadReceipt]); // <-- Se añade el recibo

  }, [selectedChannelId, channelUserMap, setMessages, setMessageUsers, setMessageStatus]);

  // src/context/ChatContext.jsx

  // ... (tu función 'sendMessage' va aquí arriba) ...

  // --- ¡AQUÍ ESTÁ LA FUNCIÓN CORREGIDA! ---
  const updateMessage = useCallback((msgId, newText) => {
    // No guardar si el texto está vacío
    if (!newText.trim()) return;

    const today = new Date();
    // --- ¡SINTAXIS CORREGIDA! ---
    const formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const formattedTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

    setMessages(prevMessages =>
      // Creamos un nuevo array
      prevMessages.map(msg => {
        // Si no es el mensaje, lo devolvemos tal cual
        if (msg.MSGID !== msgId) {
          return msg;
        }
        
        return {
          ...msg,
          LONGCONTENT: newText,
          MODUSER: CURRENT_USER_ID,
          MODDATE: formattedDate,
          MODTIME: formattedTime,
        };
      })
    );
  }, [setMessages]); // 'setMessages' es la única dependencia
  
  // 5. VALOR (con el 'value' envuelto en useMemo)
  const value = useMemo(() => ({
    channelsForSidebar,
    messagesForSelectedChannel,
    selectedChannelId,
    updateMessage,
    selectChannel, 
    sendMessage,
  }), [
    channelsForSidebar, 
    messagesForSelectedChannel, 
    selectedChannelId,
    selectChannel,
    updateMessage,
    sendMessage
  ]);

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};