// src/components/layout/Sidebar.jsx

import React, { useState, useEffect } from "react";
import {
  Bar,
  Button,
  Title,
  Avatar,
  Input,
  Icon, // <-- 1. Importa Icon
} from "@ui5/webcomponents-react";
import { FlexBox } from "@ui5/webcomponents-react";

import CreateChannelModal from "../chat/CreateChannelModal";
import ProfileModal from "../profile/ProfileModal";
import { getCurrentUser, enrichCurrentUserData } from "../../services/chatService";
import { ChannelItem } from "../chat/ChannelItem";

// 2. Acepta 'selectChannel' y 'selectedChannelId' de App.jsx
const Sidebar = ({
  children,
  searchValue,
  onSearchChange,
  onAddClick,
  selectChannel,
  selectedChannelId,
  setNotificacionesSinLeer,
  notificacionesSinLeer,
}) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // Cargar datos enriquecidos del usuario al montar el componente
  useEffect(() => {
    const loadUserData = async () => {
      const user = getCurrentUser();
      setCurrentUser(user);

      // Enriquecer datos si no tiene profilePicUrl
      if (user && !user.profilePicUrl) {
        const enrichedUser = await enrichCurrentUserData();
        setCurrentUser(enrichedUser);
      }
    };

    loadUserData();
  }, []);

  // Helper para el estilo de los items estáticos
  const getStaticItemClass = (id) => {
    return `flex items-center w-full p-3 space-x-3 cursor-pointer rounded-lg transition-colors duration-150 ${
      selectedChannelId === id ? "bg-blue-900" : "hover:bg-gray-700"
    }`;
  };

  return (
    <div className="flex h-full flex-col bg-zinc-800">
      {/* --- BARRA DE PERFIL (ACTUALIZADA CON IMAGEN) --- */}
      <Bar
        design="Header"
        startContent={
          <FlexBox
            className="items-center cursor-pointer"
            onClick={() => setIsProfileModalOpen(true)}
            style={{ padding: "0.4rem 0" }}
          >
            <Avatar
              icon={currentUser?.profilePicUrl ? undefined : "person-placeholder"}
              size="S"
              style={{ marginLeft: "0.5rem" }}
            >
              {currentUser?.profilePicUrl && <img src={currentUser.profilePicUrl} alt="Profile" />}
            </Avatar>
            <Title level="H5" style={{ marginLeft: "0.5rem" }}>
              {currentUser?.username || "Tú"}
            </Title>
          </FlexBox>
        }
        endContent={<Button icon="add" design="Transparent" onClick={() => setIsCreateModalOpen(true)} />}
      />

      {/* --- BÚSQUEDA (Sin cambios) --- */}
      <div className="p-4">
        <Input
          icon="search"
          placeholder="Buscar canales, usuarios, mensaje"
          style={{ width: "100%" }}
          value={searchValue}
          onInput={onSearchChange}
        />
      </div>

      {/* --- 3. ÁREA DE LISTAS (MODIFICADA) --- */}
      {/* Contenedor principal de scroll */}
      <div className="flex-1 overflow-y-auto px-2 pt-2">
        {/* 'children' es el <ChannelList /> que viene de App.jsx */}
        {children}

        {/* --- 4. NUEVA SECCIÓN DE SISTEMA (ESTÁTICA Y FUNCIONAL) --- */}
        <div className="px-2 pt-4 pb-2">
          <hr className="border-zinc-700" />
          <span className="mt-3 block text-xs font-semibold text-zinc-400 uppercase tracking-wide">Sistema</span>

          <ChannelItem
            channelname={"SISTEMA"}
            lastMessage={""}
            timestamp={"21/12/2024"}
            unreadCount={notificacionesSinLeer}
            avatarInitials={"ST"}
            isActive={"SISTEMA" === selectedChannelId}
            onClick={() => {
              selectChannel("SISTEMA");
              setNotificacionesSinLeer(0);
            }}
            onSettingsClick={() => {}}
            onViewMembersClick={() => {}}
            isDirect={true} // Pasa el nuevo flag
          />
        </div>

        <div className="p-2 space-y-1"></div>
        {/* --- FIN DE LA NUEVA SECCIÓN --- */}
      </div>

      {/* --- MODALES (Sin cambios) --- */}
      <CreateChannelModal open={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />
      <ProfileModal open={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
    </div>
  );
};

export default Sidebar;
