import React, { useState } from 'react';
// Layout
import MainLayout from './components/layout/MainLayout';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import AppToolbar from './components/layout/AppToolBar';
// Chat
import { ChannelList } from './components/chat/ChannelList';
import { MessageList } from './components/chat/MessageList';
import { MessageInput } from './components/chat/MessageInput';
import { SelectChannel } from './components/chat/SelectChannel';
// Modales
import CreateChannelModal from './components/chat/CreateChannelModal';
import ChannelSettingsModal from './components/chat/ChannelSettingModal'; // <-- 1. Mover import
import ViewMembersModal from './components/chat/ViewMembersModal'; // <-- 1. Mover import
// Contexto
import { useChat } from './context/ChatContext';

function App() {
  const [search, setSearch] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // --- 2. MOVER ESTADO DEL HEADER AQUÍ ---
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);

  const { selectedChannelId, channelsForSidebar, selectChannel } = useChat();

  const selectedChannel = channelsForSidebar.find(
    channel => channel.id === selectedChannelId
  );

  const handleAddClick = () => {
    setIsCreateModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsCreateModalOpen(false);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  // --- 3. CREAR HANDLERS PARA LOS MODALES ---
  // (Estos se pasarán al Header)
  const handleOpenSettings = () => {
    if (selectedChannelId) setIsSettingsOpen(true);
  };
  const handleOpenMembers = () => {
    if (selectedChannelId) setIsMembersModalOpen(true);
  };
  
  // (Estos se pasarán a la ChannelList)
  const handleOpenSettingsForChannel = (channelId) => {
    selectChannel(channelId); // Selecciona el canal
    setIsSettingsOpen(true);  // Y abre el modal
  };
  const handleOpenMembersForChannel = (channelId) => {
    selectChannel(channelId);
    setIsMembersModalOpen(true);
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-zinc-900 text-white">
      <MainLayout
        sidebar={
          <Sidebar
            searchValue={search}
            onSearchChange={handleSearchChange}
            onAddClick={handleAddClick}
          >
            {/* 4. PASAR LOS NUEVOS HANDLERS A CHANNEL LIST */}
            <ChannelList 
              searchTerm={search} 
              onSettingsClickForChannel={handleOpenSettingsForChannel}
              onViewMembersClickForChannel={handleOpenMembersForChannel}
            />
          </Sidebar>
        }

        toolbar={
          <AppToolbar className=''/>
        }
        
        header={
          <Header
            channelName={selectedChannel ? selectedChannel.channelname : "Mensajería"}
            channelDescription={selectedChannel ? selectedChannel.description : "Selecciona un canal"}
            memberCount={selectedChannel ? selectedChannel.memberCount : 0}
            // 5. PASAR LOS HANDLERS SIMPLES AL HEADER
            onSettingsClick={handleOpenSettings}
            onViewMembersClick={handleOpenMembers}
          />
        }
        
        messages={
          selectedChannelId ? <MessageList /> : <SelectChannel />
        }
        
        input={
          selectedChannelId ? <MessageInput /> : null
        }
      />

      {/* Modal para crear canal */}
      <CreateChannelModal 
        open={isCreateModalOpen}
        onClose={handleCloseModal}
      />

      {/* --- 6. MOVER RENDER DE MODALES AQUÍ --- */}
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