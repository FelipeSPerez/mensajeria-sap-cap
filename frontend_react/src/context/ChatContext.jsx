import React, { createContext, useContext, useState, useMemo, useCallback, useEffect } from "react";
import * as chatService from "../services/chatService";

// --- USUARIO ACTUAL (obtenido del localStorage después del login) ---
const getCurrentUserId = () => {
  const user = chatService.getCurrentUser();
  return user?.userid || null;
};

// --- Helpers ---
const getUserById = (userId, users) => users.find((u) => u.USERID === userId);

const getFullDate = (msg) => {
  if (!msg || !msg.REGDATE || !msg.REGTIME) return new Date(0);

  // --- ¡CORRECCIÓN #1! ---
  // Se usan backticks (`) en lugar de comillas simples (')
  return new Date(`${msg.REGDATE}T${msg.REGTIME}`);
};

const ChatContext = createContext();
export const useChat = () => useContext(ChatContext);

export const ChatProvider = ({ children }) => {
  // 1. ESTADO: Tablas crudas + loading/error
  const [channels, setChannels] = useState([]);
  const [channelUsers, setChannelUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [messageUsers, setMessageUsers] = useState([]);
  const [messageStatus, setMessageStatus] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedChannelId, setSelectedChannelId] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. CARGA INICIAL
  useEffect(() => {
    const initializeApp = async () => {
      try {
        setIsLoading(true);
        
        // Verificar autenticación (token de .env.local se inyecta automáticamente)
        const user = chatService.getCurrentUser();
        if (user) {
          setCurrentUserId(user.userid);
        }

        // Cargar datos iniciales en paralelo
        const [channelsData, usersData, messageStatusData] = await Promise.all([
          chatService.getAllChannels(),
          chatService.getAllExternalUsers(),
          chatService.getAllMessageStatus()
        ]);
        
        setChannels(channelsData || []);
        setUsers(usersData || []);
        setMessageStatus(messageStatusData || []);

        // Si hay canales, cargar miembros de TODOS los canales y mensajes del primero
        if (channelsData?.length > 0) {
          // Cargar miembros de todos los canales en paralelo
          const allMembersPromises = channelsData.map(channel => 
            chatService.getChannelMembers(channel.CHANNELID)
          );
          const allMembersResults = await Promise.all(allMembersPromises);
          
          // Combinar todos los miembros en un solo array
          const allMembers = allMembersResults.flat();
          setChannelUsers(allMembers || []);
          
          // Cargar mensajes del primer canal
          const firstChannelId = channelsData[0].CHANNELID;
          const messagesData = await chatService.getMessagesByChannel(firstChannelId);
          setMessages(messagesData || []);
        }

        setError(null);
      } catch (err) {
        console.error('❌ Error inicializando app:', err);
        setError(err.message || 'Error al cargar la aplicación');
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
  }, []);

  // 2. MAPA:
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

  // --- 3. LÓGICA DE "JOIN" ---

  // Selector para la BARRA LATERAL
  const channelsForSidebar = useMemo(() => {
    if (!currentUserId) return [];
    
    const myChannelLinks = channelUsers.filter((cu) => cu.USERID === currentUserId);
    const myChannelIds = new Set(myChannelLinks.map((cu) => cu.CHANNELID));
    const myChannels = channels.filter((c) => myChannelIds.has(c.CHANNELID));

    return myChannels.map((channel) => {
      const userSet = channelUserMap.get(channel.CHANNELID);
      const memberCount = userSet ? userSet.size : 0; // <-- Conteo de miembros

      const messagesForChannel = messages.filter((m) => m.CHANNELID === channel.CHANNELID);

      const lastMessage =
        messagesForChannel.length > 0
          ? messagesForChannel.reduce((latest, current) =>
              getFullDate(latest) > getFullDate(current) ? latest : current
            )
          : null;

      // Contar solo mensajes con STATUSID='SENT' (no leídos) para el usuario actual
      const unreadCount = messageStatus.filter(
        (s) => s.USERID === currentUserId && s.STATUSID === "SENT" && 
        messagesForChannel.some((msg) => msg.MSGID === s.MSGID)
      ).length;

      // d. Devolver objeto "cocinado"
      return {
        id: channel.CHANNELID,
        channelname: channel.CHANNELNAME,
        description: channel.DESCRIPTION,
        memberCount: memberCount, // <-- Usamos la variable de arriba
        lastMessage: lastMessage?.LONGCONTENT || "",
        timestamp: lastMessage?.REGTIME || "",
        unreadCount: unreadCount,
        avatarInitials: channel.CHANNELNAME.substring(0, 2).toUpperCase(),

        isDirect: memberCount === 2,
        isGroup: memberCount > 2,
      };
    });
  }, [channels, channelUsers, messages, messageStatus, channelUserMap, currentUserId]);

  // Selector para la VISTA DE CHAT
  const messagesForSelectedChannel = useMemo(() => {
    if (!selectedChannelId) return [];

    if (selectedChannelId.startsWith("system_")) {
      if (selectedChannelId === "system_notifications") {
        return [
          {
            MSGID: "sys1",
            LONGCONTENT: "El sistema se actualizó a la v2.15.1",
            REGTIME: "10:00",
            REGDATE: "2025-01-01",
            senderName: "Sistema",
            isMine: false,
          },
        ];
      }
      if (selectedChannelId === "system_errors") {
        return [
          {
            MSGID: "sys2",
            LONGCONTENT: "Fallo al conectar con el servidor Azure Cosmos.",
            REGTIME: "09:30",
            REGDATE: "2025-01-01",
            senderName: "Errores",
            isMine: false,
          },
        ];
      }
    }

    const channelMessages = messages
      .filter((m) => m.CHANNELID === selectedChannelId)
      .slice()
      .sort((a, b) => getFullDate(a) - getFullDate(b));

    // b. Mapear a formato "cocinado"
    return channelMessages.map((msg) => {
      const sender = getUserById(msg.REGUSER, users);
      const modifier = msg.MODUSER ? getUserById(msg.MODUSER, users) : null;
      return {
        ...msg, // <-- Incluimos todos los campos originales
        // (Ya no es necesario duplicar MSGID, LONGCONTENT, etc. aquí)
        senderName: sender?.USERNAME || "Desconocido",
        modifierName: modifier?.USERNAME || msg.MODUSER,
        isMine: sender?.USERID === currentUserId,
        replyTo: null,
      };
    });
  }, [selectedChannelId, messages, users, currentUserId]);

  const selectChannel = useCallback(
    async (channelId) => {
      setSelectedChannelId(channelId);
      if (channelId.startsWith("system_")) return;

      try {
        // Cargar mensajes del canal seleccionado
        const messagesData = await chatService.getMessagesByChannel(channelId);
        setMessages(messagesData || []);

        // Obtener mensajes que están en SENT (no leídos) para el usuario actual
        const unreadStatusRecords = messageStatus.filter(
          (s) => s.USERID === currentUserId && 
                 s.STATUSID === "SENT" &&
                 messagesData.some((msg) => msg.MSGID === s.MSGID)
        );

        if (unreadStatusRecords.length > 0) {
          const messageIds = unreadStatusRecords.map((s) => s.MSGID);
          await chatService.markMessagesAsRead(messageIds);
          
          // Actualizar el estado local: cambiar SENT a READ
          setMessageStatus((prevStatus) => 
            prevStatus.map((s) => 
              s.USERID === currentUserId && messageIds.includes(s.MSGID)
                ? { ...s, STATUSID: "READ" }
                : s
            )
          );
        }
      } catch (err) {
        console.error('❌ Error al seleccionar canal:', err);
      }
    },
    [messageStatus, currentUserId]
  );

  // Función para ENVIAR MENSAJE
  const sendMessage = useCallback(
    async (text) => {
      if (!text.trim() || !selectedChannelId || !currentUserId) return;

      try {
        // Enviar mensaje al backend (incluye REGUSER del token JWT)
        const newMsg = await chatService.createMessage(selectedChannelId, text);
        
        // Agregar mensaje al estado local inmediatamente
        setMessages((prev) => [...prev, newMsg]);

        // Marcar como leído para el remitente
        const senderReadReceipt = {
          MSGID: newMsg.MSGID,
          USERID: currentUserId,
          STATUSID: "READ",
        };
        setMessageStatus((prev) => [...prev, senderReadReceipt]);
      } catch (err) {
        console.error('❌ Error al enviar mensaje:', err);
      }
    },
    [selectedChannelId, currentUserId]
  );

  // Función para RECIBIR MENSAJE (WebSocket/polling)
  const recibirMessage = useCallback(
    (newMsg) => {
      // Actualizar estado con mensaje recibido del servidor
      setMessages((prev) => {
        // Evitar duplicados
        if (prev.some(m => m.MSGID === newMsg.MSGID)) {
          return prev;
        }
        return [...prev, newMsg];
      });
    },
    []
  );

  // Función para CREAR CANAL
  const createChannel = useCallback(
    async (channelName, description, memberIds = []) => {
      if (!channelName.trim() || !currentUserId) return;

      try {
        console.log('📝 Creando canal:', { channelName, description, memberIds });
        
        // Crear canal en el backend
        const newChannel = await chatService.createChannel({
          channelname: channelName,
          description: description || '',
          creatorId: currentUserId
        });
        
        console.log('✅ Canal creado:', newChannel);
        
        // Agregar canal al estado local
        setChannels((prev) => [...prev, newChannel]);
        
        // Agregar miembros al canal (creador + seleccionados)
        const allMemberIds = [currentUserId, ...memberIds.filter(id => id !== currentUserId)];
        
        for (const memberId of allMemberIds) {
          try {
            await chatService.addUserToChannel(newChannel.CHANNELID, memberId);
            console.log(`✅ Miembro ${memberId} agregado al canal`);
          } catch (err) {
            console.error(`❌ Error agregando miembro ${memberId}:`, err);
          }
        }
        
        // Recargar canales y miembros desde el backend para asegurar sincronización
        console.log('🔄 Recargando canales desde el backend...');
        const [updatedChannels, updatedMembers] = await Promise.all([
          chatService.getAllChannels(),
          chatService.getChannelMembers(newChannel.CHANNELID)
        ]);
        
        setChannels(updatedChannels || []);
        setChannelUsers((prev) => {
          // Remover miembros antiguos de este canal y agregar los nuevos
          const filtered = prev.filter(cu => cu.CHANNELID !== newChannel.CHANNELID);
          return [...filtered, ...(updatedMembers || [])];
        });
        
        // Seleccionar el nuevo canal automáticamente
        setSelectedChannelId(newChannel.CHANNELID);
        
        return newChannel;
      } catch (err) {
        console.error('❌ Error al crear canal:', err);
        throw err;
      }
    },
    [currentUserId]
  );

  // Función para ACTUALIZAR MENSAJE
  const updateMessage = useCallback(
    async (msgId, newText) => {
      if (!newText.trim() || !currentUserId) return;

      try {
        // TODO: Implementar endpoint de actualización en backend
        // const updatedMsg = await chatService.updateMessage(msgId, newText);
        
        // Por ahora, actualización local
        const today = new Date();
        const formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
          today.getDate()
        ).padStart(2, "0")}`;
        const formattedTime = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

        setMessages((prevMessages) =>
          prevMessages.map((msg) => {
            if (msg.MSGID !== msgId) {
              return msg;
            }

            return {
              ...msg,
              LONGCONTENT: newText,
              MODUSER: currentUserId,
              MODDATE: formattedDate,
              MODTIME: formattedTime,
            };
          })
        );
      } catch (err) {
        console.error('❌ Error al actualizar mensaje:', err);
      }
    },
    [currentUserId]
  );

  // 5. VALOR (con el 'value' envuelto en useMemo)
  const value = useMemo(
    () => ({
      channelsForSidebar,
      messagesForSelectedChannel,
      selectedChannelId,
      currentUserId,
      users,
      isLoading,
      error,
      createChannel,
      updateMessage,
      selectChannel,
      sendMessage,
      recibirMessage,
    }),
    [
      channelsForSidebar,
      messagesForSelectedChannel,
      selectedChannelId,
      currentUserId,
      users,
      isLoading,
      error,
      createChannel,
      selectChannel,
      updateMessage,
      sendMessage,
      recibirMessage,
    ]
  );

  // Mostrar loading o error
  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Cargando...</div>;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-red-500 mb-4">Error: {error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-blue-500 text-white rounded"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
