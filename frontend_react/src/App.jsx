import React, { useState } from 'react';
// 1. Importa TUS 4 componentes de layout
import MainLayout from './components/layout/MainLayout';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import AppToolbar from './components/layout/AppToolBar';

import { ChannelList } from './components/chat/ChannelList';
import { MessageList } from './components/chat/MessageList';
import { MessageInput } from './components/chat/MessageInput';
import { SelectChannel } from './components/chat/SelectChannel';

// Importa TODOS los modales
import CreateChannelModal from './components/chat/CreateChannelModal';
import ChannelSettingsModal from './components/chat/ChannelSettingModal'; // <-- 1. Mover import aquí
import ViewMembersModal from './components/chat/ViewMembersModal'; // <-- 1. Mover import aquí

import { useChat } from './context/ChatContext';

function App() {
  // --- ESTADOS ---
  const [search, setSearch] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // --- 2. MOVER ESTADO DEL HEADER AQUÍ ---
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);

  // --- CONTEXTO ---
  const { selectedChannelId, channelsForSidebar, selectChannel } = useChat();
  const selectedChannel = channelsForSidebar.find(
    channel => channel.id === selectedChannelId
  );

  // --- HANDLERS (Controladores de eventos) ---
  const handleAddClick = () => setIsCreateModalOpen(true);
  const handleCloseModal = () => setIsCreateModalOpen(false);
  const handleSearchChange = (e) => setSearch(e.target.value);

  // --- 3. CREAR HANDLERS PARA LOS NUEVOS MODALES ---
  // Estos se usan para el botón en el HEADER (ya sabe qué canal está activo)
  const handleOpenSettings = () => {
    if (selectedChannelId) setIsSettingsOpen(true);
  };
  const handleOpenMembers = () => {
    if (selectedChannelId) setIsMembersModalOpen(true);
  };
  
  // Estos se usan para los botones en la LISTA (necesitan saber en qué canal se hizo clic)
  const handleOpenSettingsForChannel = (channelId) => {
    selectChannel(channelId); // Selecciona el canal
    setIsSettingsOpen(true);  // Y abre el modal
  };
  const handleOpenMembersForChannel = (channelId) => {
    selectChannel(channelId);
    setIsMembersModalOpen(true);
  };

  // --- RENDER ---
  return (
    <div className="h-screen w-screen overflow-hidden bg-zinc-900 text-white">
      <MainLayout
        // --- Prop para el Sidebar ---
        sidebar={
          <Sidebar
            searchValue={search}
            onSearchChange={handleSearchChange}
            onAddClick={handleAddClick}
          >
            {/* --- 4. ¡AQUÍ ESTÁ LA CORRECCIÓN! --- */}
            {/* Pasamos los handlers que faltaban a ChannelList */}
            <ChannelList 
              searchTerm={search} 
              onSettingsClickForChannel={handleOpenSettingsForChannel}
              onViewMembersClickForChannel={handleOpenMembersForChannel}
            />
          </Sidebar>
        }

        // --- Prop para el Toolbar FIJO ---
        toolbar={
          <AppToolbar className=''/>
        }
        
        // --- Prop para el Header del Canal ---
        header={
          <Header
            channelName={selectedChannel ? selectedChannel.channelname : "Mensajería"}
            channelDescription={selectedChannel ? selectedChannel.description : "Selecciona un canal"}
            memberCount={selectedChannel ? selectedChannel.memberCount : 0}
            // 5. Pasamos los handlers simples al Header
            onSettingsClick={handleOpenSettings}
            onViewMembersClick={handleOpenMembers}
          />
        }
        
        // --- Props para Mensajes e Input ---
        messages={
          selectedChannelId ? <MessageList /> : <SelectChannel />
        }
        
        input={
          selectedChannelId ? <MessageInput /> : null
        }
      />

      {/* --- 6. RENDER DE TODOS LOS MODALES --- */}
      <CreateChannelModal 
        open={isCreateModalOpen}
        onClose={handleCloseModal}
      />

      {/* Modales de Configuración y Miembros (controlados por este componente) */}
      {selectedChannelId && (
        <ChannelSettingsModal 
          open={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          channelId={selectedChannelId}
        />
      )}
      {selectedChannelId && (
        <ViewMembersModal 
          open={isMembersModalOpen}
          onClose={() => setIsMembersModalOpen(false)}
          channelId={selectedChannelId}
        />
      )}
    </div>
  );
}

export default App;