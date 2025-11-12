// src/components/layout/Sidebar.jsx

import React, { useState } from 'react';
import {
  Bar,
  Button,
  Title,
  Avatar,
  Input,
  Icon // <-- 1. Importa Icon
} from '@ui5/webcomponents-react';
import { FlexBox } from '@ui5/webcomponents-react';

import CreateChannelModal from '../chat/CreateChannelModal';
import ProfileModal from '../profile/ProfileModal'; 

// 2. Acepta 'selectChannel' y 'selectedChannelId' de App.jsx
const Sidebar = ({ children, searchValue, onSearchChange, onAddClick, selectChannel, selectedChannelId }) => {

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Helper para el estilo de los items estáticos
  const getStaticItemClass = (id) => {
    return `flex items-center w-full p-3 space-x-3 cursor-pointer rounded-lg transition-colors duration-150 ${
      selectedChannelId === id ? 'bg-blue-900' : 'hover:bg-gray-700'
    }`;
  };
  
  return (
    <div className="flex h-full flex-col bg-zinc-800">
      
      {/* --- BARRA DE PERFIL (Sin cambios) --- */}
      <Bar
        design="Header"
        startContent={
          <FlexBox 
            className="items-center cursor-pointer" 
            onClick={() => setIsProfileModalOpen(true)}
            style={{ padding: '0.4rem 0' }} 
          >
            <Avatar 
              icon="person-placeholder" 
              size="S" 
              style={{ marginLeft: '0.5rem' }} 
            />
            <Title level="H5" style={{ marginLeft: '0.5rem' }}>Tú</Title>
          </FlexBox>
        }
        endContent={
          <Button 
            icon="add" 
            design="Transparent"
            onClick={() => setIsCreateModalOpen(true)} 
          />
        }
      />

      {/* --- BÚSQUEDA (Sin cambios) --- */}
      <div className="p-4">
        <Input
          icon="search"
          placeholder="Buscar canales, usuarios, mensaje"
          style={{ width: '100%' }}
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
          <span className="mt-3 block text-xs font-semibold text-zinc-400 uppercase tracking-wide">
            Sistema
          </span>
        </div>
        
        <div className="p-2 space-y-1">
          {/* Item 1: Sistema (Clickable) */}
          <div 
            className={getStaticItemClass('system_notifications')}
            onClick={() => selectChannel('system_notifications')}
          >
            <Avatar initials="S" size="S" className="bg-purple-600" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-white truncate">Sistema</p>
              <p className="text-xs text-gray-400 truncate">Actualización completada.</p>
            </div>
          </div>
          
          {/* Item 2: Errores (Clickable) */}
          <div 
            className={getStaticItemClass('system_errors')}
            onClick={() => selectChannel('system_errors')}
          >
            <Avatar initials="E" size="S" className="bg-red-700" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-white truncate">Errores</p>
              <p className="text-xs text-gray-400 truncate">Fallo en el inicio de sesión.</p>
            </div>
          </div>
        </div>
        {/* --- FIN DE LA NUEVA SECCIÓN --- */}

      </div>

      {/* --- MODALES (Sin cambios) --- */}
      <CreateChannelModal 
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
      <ProfileModal
        open={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />
    </div>
  );
};

export default Sidebar;