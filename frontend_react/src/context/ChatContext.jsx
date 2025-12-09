import React, { createContext, useContext, useState, useMemo, useCallback, useEffect } from "react";
import * as chatService from "../services/chatService";
import { useDatabase } from "../context/DatabaseContext";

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
  const [channelsSummary, setChannelsSummary] = useState([]); // 🚀 NUEVO: resumen optimizado
  const [messages, setMessages] = useState([]);
  const [messageUsers, setMessageUsers] = useState([]);
  const [messageStatus, setMessageStatus] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedChannelId, setSelectedChannelId] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { activeDB } = useDatabase();

  // 2. CARGA INICIAL
  useEffect(() => {
    const initializeApp = async () => {
      try {
        setIsLoading(true);
        
        // Resetear el canal seleccionado al cambiar de base de datos
        setSelectedChannelId(null);
        setMessages([]);

        // Verificar autenticación (token de .env.local se inyecta automáticamente)
        const user = chatService.getCurrentUser();
        if (user) {
          setCurrentUserId(user.userid);
        }

        // Cargar datos iniciales en paralelo
        // 🚀 Usamos getChannelsSummary en lugar de getAllChannels + cargar todos los mensajes
        const [channelsSummaryData, usersData] = await Promise.all([
          chatService.getChannelsSummary(),
          chatService.getAllExternalUsers(),
        ]);

        setChannelsSummary(channelsSummaryData || []);
        setUsers(usersData || []);

        // Extraer canales básicos del resumen (para compatibilidad)
        const channelsData = channelsSummaryData.map((cs) => ({
          CHANNELID: cs.CHANNELID,
          CHANNELNAME: cs.CHANNELNAME,
          DESCRIPTION: cs.DESCRIPTION,
          REGUSER: cs.REGUSER,
          REGDATE: cs.REGDATE,
          REGTIME: cs.REGTIME,
          ACTIVED: cs.ACTIVED,
          DELETED: cs.DELETED,
        }));
        setChannels(channelsData || []);

        // Cargar miembros y mensajes solo si hay canales
        if (channelsData?.length > 0) {
          // Cargar miembros de todos los canales en paralelo
          const allMembersPromises = channelsData.map((channel) => chatService.getChannelMembers(channel.CHANNELID));
          const allMembersResults = await Promise.all(allMembersPromises);

          // Combinar todos los miembros en un solo array
          const allMembers = allMembersResults.flat();
          setChannelUsers(allMembers || []);

          // Cargar mensajes del primer canal para la vista de chat (Eliminado)
          /*const firstChannelId = channelsData[0].CHANNELID;
          const messagesData = await chatService.getMessagesByChannel(firstChannelId);
          setMessages(messagesData || []);
          setSelectedChannelId(firstChannelId);*/
        }

        setError(null);
      } catch (err) {
        console.error("❌ Error inicializando app:", err);
        setError(err.message || "Error al cargar la aplicación");
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
  }, [activeDB]);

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

  // 🚀 OPTIMIZADO: Selector para la BARRA LATERAL usando resumen del backend
  const channelsForSidebar = useMemo(() => {
    if (!currentUserId) return [];

    // 🔹 Filtrar el canal SISTEMA (se muestra en sección aparte)
    return channelsSummary
      .filter((summary) => summary.CHANNELNAME !== "SISTEMA")
      .map((summary) => ({
        id: summary.CHANNELID,
        channelname: summary.CHANNELNAME,
        description: summary.DESCRIPTION,

        creatorId: summary.REGUSER, // <--- (El ID del creador)

        memberCount: summary.memberCount || 0,
        lastMessage: summary.lastMessage?.LONGCONTENT || "",
        timestamp: summary.lastMessage?.REGTIME || "",
        unreadCount: summary.unreadCount || 0, // ✅ Ya calculado en backend
        avatarInitials: summary.CHANNELNAME.substring(0, 2).toUpperCase(),
        isDirect: summary.memberCount === 2,
        isGroup: summary.memberCount > 2,
      }));
  }, [channelsSummary, currentUserId]);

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
      
      // 🔹 Si el usuario es SISTEMA o no se encuentra, mostrar "Sistema"
      let senderName = sender?.USERNAME || "Desconocido";
      if (msg.REGUSER === "SISTEMA" || !sender) {
        senderName = "Sistema";
      }
      
      const displayContent = msg.DELETED
      ? "Este Mensaje Fue eliminado"
      : msg.LONGCONTENT;



      return {
        ...msg,
        LONGCONTENT: displayContent,
        senderName,
        modifierName: modifier?.USERNAME || msg.MODUSER,
        isMine: sender?.USERID === currentUserId,
        replyTo: null,
      };
    });
  }, [selectedChannelId, messages, users, currentUserId]);

  const selectChannel = useCallback(
    async (channelId) => {
      setSelectedChannelId(channelId);

      if (channelId === "SISTEMA") {
        try {
          const resultado = await chatService.getMensajesSistema();
          setMessages(resultado.notificaciones || []);

          await chatService.markMensajesSistemaRead();

          // 🔹 Actualizar el contador de SISTEMA sin duplicar
          setChannelsSummary((prev) => {
            const sinSistema = prev.filter(ch => ch.CHANNELNAME !== "SISTEMA");
            return [
              ...sinSistema,
              { CHANNELNAME: "SISTEMA", lastMessage: resultado.ultimoMensaje, unreadCount: 0 },
            ];
          });
        } catch (error) {
          console.error("❌ Error al seleccionar canal:", error.toString());
        }
        return;
      }

      if (channelId.startsWith("system_")) return;

      try {
        // Cargar mensajes del canal seleccionado
        const messagesData = await chatService.getMessagesByChannel(channelId);
        setMessages(messagesData || []);

        // Marcar mensajes como leídos en el backend
        const messagesToMarkRead = messagesData.map((msg) => msg.MSGID);
        if (messagesToMarkRead.length > 0) {
          await chatService.markMessagesAsRead(messagesToMarkRead);
        }

        // 🚀 Recargar resumen optimizado para actualizar contador en sidebar
        const updatedSummary = await chatService.getChannelsSummary();
        setChannelsSummary(updatedSummary || []);
      } catch (err) {
        console.error("❌ Error al seleccionar canal:", err);
      }
    },
    [currentUserId]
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

        // 🚀 Recargar resumen optimizado para actualizar contadores en sidebar
        const updatedSummary = await chatService.getChannelsSummary();
        setChannelsSummary(updatedSummary || []);

        return newMsg;
      } catch (err) {
        console.error("❌ Error al enviar mensaje:", err);
      }
    },
    [selectedChannelId, currentUserId]
  );

  const recibirMessage = useCallback(
    async (text, chatId, user, msgId, time, date) => {
      const newMsg = {
        MSGID: msgId,
        CHANNELID: chatId, // <-- ¡LA CLAVE ESTÁ AQUÍ!
        LONGCONTENT: text,
        REGUSER: user,
        REGTIME: time,
        REGDATE: date,
      };
      // // 2. Crear los nuevos ZTMESSAGES_USERS (Tu modelo aún lo requiere)
      // const newLinks = Array.from(userSet).map(userId => ({
      //   MSGID: newMsg.MSGID,
      //   USERID: userId,
      // }));
      // 3. Actualizar el estado
      setMessages((prev) => [...prev, newMsg]);
      // setMessageUsers(prev => [...prev, ...newLinks]);

      // 🔔 Actualizar el resumen de canales para reflejar el nuevo contador de no leídos
      try {
        const updatedSummary = await chatService.getChannelsSummary();
        setChannelsSummary(updatedSummary || []);
      } catch (error) {
        console.error("❌ Error al actualizar resumen de canales:", error);
      }
    },
    [selectedChannelId, channelUserMap, setMessages, setMessageUsers]
  );

  // Función para CREAR CANAL
  const createChannel = useCallback(
    async (channelName, description, memberIds = []) => {
      if (!channelName.trim() || !currentUserId) return;

      try {
        // Crear canal en el backend
        const newChannel = await chatService.createChannel({
          channelname: channelName,
          description: description || "",
          creatorId: currentUserId,
        });

        console.log("Canal creado exitosamente");

        // Agregar miembros al canal (creador + seleccionados)
        const allMemberIds = [currentUserId, ...memberIds.filter((id) => id !== currentUserId)];

        for (const memberId of allMemberIds) {
          try {
            await chatService.addUserToChannel(newChannel.CHANNELID, memberId);
          } catch (err) {
            console.error(`Error agregando miembro ${memberId}:`, err);
          }
        }

        // Recargar resumen optimizado en lugar de cargar todo
        const updatedSummary = await chatService.getChannelsSummary();
        setChannelsSummary(updatedSummary || []);

        // Extraer canales básicos del resumen
        const updatedChannels = updatedSummary.map((cs) => ({
          CHANNELID: cs.CHANNELID,
          CHANNELNAME: cs.CHANNELNAME,
          DESCRIPTION: cs.DESCRIPTION,
          REGUSER: cs.REGUSER,
          REGDATE: cs.REGDATE,
          REGTIME: cs.REGTIME,
          ACTIVED: cs.ACTIVED,
          DELETED: cs.DELETED,
        }));
        setChannels(updatedChannels || []);

        // Recargar miembros del nuevo canal
        const updatedMembers = await chatService.getChannelMembers(newChannel.CHANNELID);
        setChannelUsers((prev) => {
          const filtered = prev.filter((cu) => cu.CHANNELID !== newChannel.CHANNELID);
          return [...filtered, ...(updatedMembers || [])];
        });

        // Seleccionar el nuevo canal automáticamente
        setSelectedChannelId(newChannel.CHANNELID);

        return newChannel;
      } catch (err) {
        console.error("❌ Error al crear canal:", err);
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
      // 1. Actualizar en backend
      await chatService.updateMessage(msgId, newText);

      // 2. Actualizar estado local SIN usar la respuesta del backend
      setMessages((prevMessages) =>
        prevMessages.map((msg) => {
          if (msg.MSGID !== msgId) return msg;

          return {
            ...msg,
            LONGCONTENT: newText,        // ← ← IMPORTANTE
            MODUSER: currentUserId,
            MODDATE: new Date().toISOString().split("T")[0],
            MODTIME: new Date().toTimeString().slice(0, 5),
          };
        })
      );
    } catch (err) {
      console.error("❌ Error al actualizar mensaje:", err);
    }
  },
  [currentUserId]
);


  // Función para ACTUALIZAR MENSAJE
  const updateMessageSocket = useCallback(
    async (msgId, newText, userId) => {
      if (!newText.trim() || !currentUserId) return;

      try {
        // Actualizar estado local con los datos del backend
        setMessages((prevMessages) =>
          prevMessages.map((msg) => {
            if (msg.MSGID !== msgId) {
              return msg;
            }
            return {
              ...msg,
              LONGCONTENT: newText,
              MODUSER: userId,
            };
          })
        );
      } catch (err) {
        console.error("❌ Error al actualizar mensaje:", err);
      }
    },
    [currentUserId]
  );
  // --- FUNCIONES INTEGRADAS PARA MODALES ---
  // 1. Salir del Canal (Requerido por ViewMembersModal)
  const leaveChannel = useCallback(
    async (channelId) => {
      if (!currentUserId || !channelId) return;
      try {
        // Asegúrate que chatService tenga 'removeUserFromChannel' implementado
        await chatService.removeUserFromChannel(channelId, currentUserId);

        // Recargar lista para que desaparezca del sidebar
        const updatedSummary = await chatService.getChannelsSummary();
        setChannelsSummary(updatedSummary || []);

        if (selectedChannelId === channelId) {
          setSelectedChannelId(null);
          setMessages([]);
        }
      } catch (err) {
        console.error("Error en leaveChannel:", err);
        throw err;
      }
    },
    [currentUserId, selectedChannelId]
  );

  // 2. Agregar Miembro (Requerido por ViewMembersModal)
  const addMember = useCallback(async (channelId, userId) => {
    try {
      await chatService.addUserToChannel(channelId, userId);
      // No necesitamos hacer nada más, el modal se encargará de recargar la lista visual
    } catch (err) {
      console.error("Error en addMember:", err);
      throw err;
    }
  }, []);

  // 3. Editar Canal (Requerido por ChannelSettingsModal)
  // En tu rama anterior se llamaba updateChannelDetails, aquí lo renombramos a editChannel
  const updateChannelDetails = useCallback(
  async (channelId, name, description) => {
    if (!channelId || !name.trim()) return;

    try {
      // 1. Llamar al servicio para actualizar el canal
      await chatService.updateChannel(channelId, { name, description });

      // 2. Recargar resumen de canales actualizado
      const updatedSummary = await chatService.getChannelsSummary();
      setChannelsSummary(updatedSummary || []);

      // 3. Opcional: si el canal actualizado es el seleccionado, refrescar mensajes o info
      if (selectedChannelId === channelId) {
        // setMessages(await chatService.getMessages(channelId));
      }

      return true;
    } catch (err) {
      console.error("❌ Error en updateChannelDetails:", err);
      throw err;
    }
  },
  [selectedChannelId]
);

  // 4. Eliminar Canal (Requerido por ChannelSettingsModal)
  // En tu rama anterior se llamaba deleteChannel, aquí lo renombramos a removeChannel
  const deleteChannel = useCallback(
    async (channelId) => {
      if (!channelId) return;

      try {
        // 1. Llamar al servicio
        await chatService.deleteChannel(channelId);
        const updatedSummary = await chatService.getChannelsSummary();
        setChannelsSummary(updatedSummary || []);
        // 3. Deseleccionar si estaba activo
        if (selectedChannelId === channelId) {
          setSelectedChannelId(null);
        }
        return true;
      } catch (err) {
        console.error("❌ Error en deleteChannel:", err);
        throw err;
      }
    },
    [selectedChannelId]
  );

  const deleteMessage = useCallback(async (msgId) => {
    if (!msgId) return;


    try {
      // Llamar al backend
      const result = await chatService.deleteMessage(msgId);

      // Actualizar estado local cambiando el contenido del mensaje
      setMessages((prev) =>
        prev.map((msg) =>
          msg.MSGID === msgId
            ? {...msg,DELETED: true}
            : msg
        )
      );

      return result;
    } catch (err) {
      console.error("❌ Error al eliminar mensaje:", err);
    }
  }, []);

  // Función para recibir eliminación por socket
  const deleteMessageSocket = useCallback((msgId) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.MSGID === msgId
          ? { ...msg, LONGCONTENT: "Este mensaje fue eliminado", DELETED: true }
          : msg
      )
    );
  }, []);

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
      messages,
      createChannel,
      leaveChannel,
      updateChannelDetails,
      deleteChannel,
      addMember,
      updateMessage,
      selectChannel,
      sendMessage,
      recibirMessage,
      updateMessageSocket,
      deleteMessage,
      deleteMessageSocket,
    }),
    [
      channelsForSidebar,
      messagesForSelectedChannel,
      selectedChannelId,
      currentUserId,
      users,
      isLoading,
      error,
      messages,
      createChannel,
      selectChannel,
      leaveChannel,
      updateChannelDetails,
      deleteChannel,
      addMember,
      updateMessage,
      sendMessage,
      recibirMessage,
      updateMessageSocket,
      deleteMessage,
      deleteMessageSocket,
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
          <button onClick={() => window.location.reload()} className="px-4 py-2 bg-blue-500 text-white rounded">
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
