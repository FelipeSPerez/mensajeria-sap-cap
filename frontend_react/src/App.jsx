import React, { useState } from 'react';
// 1. Importa TUS 4 componentes de layout
import MainLayout from './components/layout/MainLayout';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import AppToolbar from './components/layout/AppToolBar'; // <-- ¡El nuevo!

import { ChannelList } from './components/chat/ChannelList';
import { MessageList } from './components/chat/MessageList';
import { MessageInput } from './components/chat/MessageInput';
import { SelectChannel } from './components/chat/SelectChannel';

import { useChat } from './context/ChatContext';
// ---

function App() {
  // 6. Estado local para la barra de búsqueda
  const [search, setSearch] = useState('');

  // 7. Lee el ESTADO del Contexto
  const { selectedChannelId, channelsForSidebar } = useChat();

  // 8. Busca el objeto del canal seleccionado (para el Header)
  const selectedChannel = channelsForSidebar.find(
    channel => channel.id === selectedChannelId
  );
  // 3. Renderiza el esqueleto (MainLayout)
  return (
    <div className="h-screen w-screen overflow-hidden bg-zinc-900 text-white">
      <MainLayout
        // --- Prop para el Sidebar ---
        sidebar={
          <Sidebar
            searchValue=""
            onSearchChange={() => {}}
            onAddClick={() => {}}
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
            
            // Antes: selectedChannel.lastMessage
            channelDescription={selectedChannel ? selectedChannel.description : "Selecciona un canal"}
            
            // Antes: 0
            memberCount={selectedChannel ? selectedChannel.memberCount : 0}
          />
        }
        
        // --- Props para Mensajes e Input ---
        // --- REEMPLAZADO ---
        messages={
          selectedChannelId ? (
            // ESTADO 2: Canal seleccionado
            <MessageList />
          ) : (
            // ESTADO 1: Ningún canal seleccionado
            <SelectChannel />
          )
        }
        
        input={
          selectedChannelId ? (
            // ESTADO 2: Canal seleccionado
            <MessageInput />
          ) : (
            // ESTADO 1: No mostrar input
            null
          )
        }
      />
    </div>
  );
}

export default App;