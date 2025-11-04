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


// Importa el modal
import CreateChannelModal from './components/chat/CreateChannelModal';

import { useChat } from './context/ChatContext';

function App() {
  // 6. Estado local para la barra de búsqueda
  const [search, setSearch] = useState('');

  // 7. Estado para controlar el modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // 8. Lee el ESTADO del Contexto
  const { selectedChannelId, channelsForSidebar } = useChat();

  // 9. Busca el objeto del canal seleccionado (para el Header)
  const selectedChannel = channelsForSidebar.find(
    channel => channel.id === selectedChannelId
  );

  // 10. Manejar click en el botón "add" del sidebar
  const handleAddClick = () => {
    setIsCreateModalOpen(true);
  };

  // 11. Manejar cierre del modal
  const handleCloseModal = () => {
    setIsCreateModalOpen(false);
  };

  // 12. Manejar cambio en la búsqueda
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  // 3. Renderiza el esqueleto (MainLayout)
  return (
    <div className="h-screen w-screen overflow-hidden bg-zinc-900 text-white">
      <MainLayout
        // --- Prop para el Sidebar ---
        sidebar={
          <Sidebar
            searchValue={search}
            onSearchChange={handleSearchChange}
            onAddClick={handleAddClick}  // <-- Conectado al estado del modal
          >
            <ChannelList searchTerm={search} />
          </Sidebar>
        }

        // --- Prop para el Toolbar FIJO (¡NUEVO!) ---
        toolbar={
          <AppToolbar className=''/>
        }
        
        // --- Prop para el Header del Canal ---
        header={
          <Header
            channelName={selectedChannel ? selectedChannel.channelname : "Mensajería"}
            channelDescription={selectedChannel ? selectedChannel.description : "Selecciona un canal"}
            memberCount={selectedChannel ? selectedChannel.memberCount : 0}
          />
        }
        
        // --- Props para Mensajes e Input ---
        messages={
          selectedChannelId ? (
            <MessageList />
          ) : (
            <SelectChannel />
          )
        }
        
        input={
          selectedChannelId ? (
            <MessageInput />
          ) : (
            null
          )
        }
      />

      {/* Modal para crear canal */}
      <CreateChannelModal 
        open={isCreateModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}

export default App;