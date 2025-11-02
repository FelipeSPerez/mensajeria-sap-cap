// src/components/layout/MainLayout.jsx

import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

// Importamos los componentes dinámicos que vendrán de /chat/
//import ChannelList from '../chat/ChannelList'; // (Tu lógica de lista de canales)
// Asumimos que también tendrás estos:
// import MessageList from '../chat/MessageList';
// import MessageInput from '../chat/MessageInput';


// **ACTUALIZACIÓN:**
// MainLayout ahora acepta `props` para las partes dinámicas.
// O, para seguir tu estructura, MainLayout ahora *importa*
// los componentes que sabe que debe renderizar.
// Vamos a hacerlo más limpio, pasando los componentes de /chat/ como props.

const MainLayout = ({
  sidebarContent, // El componente <ChannelList /> vendrá aquí
  headerContent,    // El componente <Header /> vendrá aquí
  messageListComponent, // El componente <MessageList /> vendrá aquí
  messageInputComponent // El componente <MessageInput /> vendrá aquí
}) => {
  return (
    <div className="flex h-screen w-screen overflow-hidden">
      
      {/* --- PANEL IZQUIERDO --- */}
      <div className="w-80 flex-shrink-0">
        {/* Renderizamos el Sidebar, pasándole su contenido dinámico */}
        <Sidebar>
          {sidebarContent} 
        </Sidebar>
      </div>

      {/* --- PANEL DERECHO --- */}
      <div className="flex flex-1 flex-col bg-zinc-900">
        
        {/* 1. Header del Chat */}
        <div className="flex-shrink-0">
          {headerContent}
        </div>
        
        {/* 2. Área de Mensajes (Dinámica) */}
        <main className="flex-1 overflow-y-auto p-4">
          {messageListComponent}
        </main>
        
        {/* 3. Input de Mensajes (Dinámico) */}
        <footer className="flex-shrink-0 p-4">
          {messageInputComponent}
        </footer>
      </div>

    </div>
  );
};

export default MainLayout;