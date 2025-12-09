// src/App.jsx

import React, { useState, useEffect, useRef } from "react";
// (El resto de tus imports)
import MainLayout from "./components/layout/MainLayout";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import AppToolbar from "./components/layout/AppToolBar";
import { ChannelList } from "./components/chat/ChannelList";
import { MessageList } from "./components/chat/MessageList";
import { MessageInput } from "./components/chat/MessageInput";
import { SelectChannel } from "./components/chat/SelectChannel";
import CreateChannelModal from "./components/chat/CreateChannelModal";
import ChannelSettingsModal from "./components/chat/ChannelSettingModal";
import ViewMembersModal from "./components/chat/ViewMembersModal";
import { useChat } from "./context/ChatContext";
import NotificationPop from "./components/common/NotificationPop";
import UserMessagesModal from "./components/chat/UserMessagesModal";
import { getCurrentUser, updateMessage, getMensajesSistema } from "./services/chatService";
import { useSocket } from "./context/SocketContext";

import UserActivityTable from "./components/reports/UserActivityTable";
import { useDatabase } from "./context/DatabaseContext";

function App() {
  const { socket } = useSocket();
  // --- ESTADOS ---
  const [search, setSearch] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);
  const [isUserMessagesOpen, setIsUserMessagesOpen] = useState(false);
  const [notificacionesSinLeer, setNotificacionesSinLeer] = useState(0);

  // 2. NUEVO ESTADO para la tabla dinámica (actividad)
  const [isActivityReportOpen, setIsActivityReportOpen] = useState(false);
  // --- CONTEXTO ---
  // 1. Obtenemos 'selectChannel' del contexto
  const {
    selectedChannelId,
    channelsForSidebar,
    selectChannel,
    recibirMessage,
    setMessages,
    updateMessageSocket,
    deleteMessageSocket,
  } = useChat();

  // 2. LÓGICA PARA EL HEADER Y PARA "SOLO LECTURA"
  const isSystemChannel =
    selectedChannelId && (selectedChannelId.startsWith("system_") || selectedChannelId === "SISTEMA");
  let channelData;

  if (isSystemChannel) {
    // Mock data para el Header de canales de sistema
    if (selectedChannelId === "system_notifications") {
      channelData = { channelname: "Sistema", description: "Notificaciones del sistema", memberCount: 0 };
    } else if (selectedChannelId === "system_errors") {
      channelData = { channelname: "Errores", description: "Errores y fallos", memberCount: 0 };
    }
  } else {
    // Lógica normal para canales de chat
    channelData = channelsForSidebar.find((channel) => channel.id === selectedChannelId);
  }

  // --- HANDLERS (Controladores de eventos) ---
  const handleAddClick = () => setIsCreateModalOpen(true);
  const handleCloseModal = () => setIsCreateModalOpen(false);
  const handleSearchChange = (e) => setSearch(e.target.value);
  const handleOpenSettings = () => {
    if (selectedChannelId) setIsSettingsOpen(true);
  };
  const handleOpenMembers = () => {
    if (selectedChannelId) setIsMembersModalOpen(true);
  };
  const handleOpenSettingsForChannel = (channelId) => {
    selectChannel(channelId);
    setIsSettingsOpen(true);
  };
  const handleOpenMembersForChannel = (channelId) => {
    selectChannel(channelId);
    setIsMembersModalOpen(true);
  };

  // ... (Handlers de la DB, si los tienes) ...
  const { activeDB, setActiveDB } = useDatabase();
  const handleSelectMondongo = () => setActiveDB("mongo");
  const handleSelectCosmos = () => setActiveDB("cosmos");
  const handleOpenUserMessages = () => setIsUserMessagesOpen(true);
  const handleOpenActivityReport = () => setIsActivityReportOpen(true);

  useEffect(() => {
    const fetchCountNotificacionesSistema = async () => {
      try {
        const resultado = await getMensajesSistema();
        setNotificacionesSinLeer(resultado?.sinLeer || 0);
      } catch (error) {
        console.error("❌ Error al obtener la cantidad de notificaciones de sistema sin leer", error);
      }
    };

    fetchCountNotificacionesSistema();
  }, []);

  //sockets
  useEffect(() => {
    const receiveMessage = (message) => {
      const user = getCurrentUser();
      if (user.userid != message.userId) {
        console.log(message.msgId);
        recibirMessage(message.longcontent, message.chatId, message.userId, message.msgId, message.time, message.date);
        NotificationPop("Nuevo mensaje recibido:", message.longcontent);
      }
    };

    const receiveEditedMessage = (message) => {
      //console.log(message)
      //console.log(selectedChannelId)
      //if (message.chatId == selectedChannelId) {
      updateMessageSocket(message.messageId, message.longcontent, message.userId);
      //}
    };

    const receiveNotificacionSistema = (message) => {
      console.log("Nueva notificacion del sistema: ", message);
      NotificationPop("SISTEMA:", message.longcontent);
      if (!isSystemChannel) {
        setNotificacionesSinLeer((prev) => prev + 1);
      } else {
        setMessages((prev) => [...prev, message]);
      }
    };

    const receiveDeletedMessage = (message) => {
      deleteMessageSocket(message.msgId);
    };

    if (socket) {
      socket.on("message", receiveMessage);
      socket.on("editmessage", receiveEditedMessage);
      socket.on("nueva_notificacion_sistema", receiveNotificacionSistema);
      socket.on("deletemessage", receiveDeletedMessage);

      return () => {
        socket.off("message", receiveMessage);
        socket.off("editmessage", receiveEditedMessage);
        socket.off("nueva_notificacion_sistema", receiveNotificacionSistema);
        socket.off("deletemessage", receiveDeletedMessage);
      };
    }
  }, [socket, recibirMessage, updateMessageSocket, deleteMessageSocket]);

  // 3. Renderiza el esqueleto (MainLayout)
  return (
    <div className="h-screen w-screen overflow-hidden bg-zinc-900 text-white">
      <MainLayout
        sidebar={
          <Sidebar
            searchValue={search}
            onSearchChange={handleSearchChange}
            onAddClick={handleAddClick}
            selectChannel={selectChannel}
            selectedChannelId={selectedChannelId}
            setNotificacionesSinLeer={setNotificacionesSinLeer}
            notificacionesSinLeer={notificacionesSinLeer}
          >
            <ChannelList
              searchTerm={search}
              onSettingsClickForChannel={handleOpenSettingsForChannel}
              onViewMembersClickForChannel={handleOpenMembersForChannel}
            />
          </Sidebar>
        }
        toolbar={
          <AppToolbar
            className=""
            onSelectMondongo={handleSelectMondongo}
            onSelectCosmos={handleSelectCosmos}
            onOpenUserMessages={handleOpenUserMessages}
            onOpenActivityReport={handleOpenActivityReport} // <--- Pasamos el handler
            activeDB={activeDB}
          />
        }
        header={
          <Header
            channelName={channelData ? channelData.channelname : "Mensajería"}
            channelDescription={channelData ? channelData.description : "Selecciona un canal"}
            memberCount={channelData ? channelData.memberCount : 0}
            onSettingsClick={handleOpenSettings}
            onViewMembersClick={handleOpenMembers}
            isSystemChannel={isSystemChannel}
          />
        }
        messages={selectedChannelId ? <MessageList selectedChannelId={selectedChannelId} /> : <SelectChannel />}
        input={selectedChannelId && !isSystemChannel ? <MessageInput selectedChannelId={selectedChannelId} /> : null}
      />

      <CreateChannelModal open={isCreateModalOpen} onClose={handleCloseModal} />

      {selectedChannelId && !isSystemChannel && (
        <ChannelSettingsModal
          open={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          channelId={selectedChannelId}
        />
      )}

      {selectedChannelId && !isSystemChannel && (
        <ViewMembersModal
          open={isMembersModalOpen}
          onClose={() => setIsMembersModalOpen(false)}
          channelId={selectedChannelId}
        />
      )}

      {/* Modal 1: Mensajes de Usuarios (Tabla estática) */}
      <UserMessagesModal open={isUserMessagesOpen} onClose={() => setIsUserMessagesOpen(false)} />

      {/* Modal 2: Monitor de Actividad (Tabla Dinámica NUEVA) */}
      <UserActivityTable open={isActivityReportOpen} onClose={() => setIsActivityReportOpen(false)} />
    </div>
  );
}
export default App;
