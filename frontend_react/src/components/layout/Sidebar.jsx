// src/components/layout/Sidebar.jsx

import React, { useState } from 'react';
import {
  Bar,
  Button,
  Title,
  Avatar,
  Input
} from '@ui5/webcomponents-react';
import { FlexBox } from '@ui5/webcomponents-react';

import CreateChannelModal from '../chat/CreateChannelModal';
import ProfileModal from '../profile/ProfileModal'; 

const Sidebar = ({ children, searchValue, onSearchChange }) => {

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  
  return (
    <div className="flex h-full flex-col bg-zinc-800">
      
      <Bar
        design="Header"
        startContent={
          <FlexBox 
            className="items-center cursor-pointer" 
            onClick={() => setIsProfileModalOpen(true)}
            // --- ¡AQUÍ ESTÁ LA CORRECCIÓN! ---
            // Aplicamos padding vertical (arriba y abajo) para
            // forzar al <Bar> a ser más alto.
            style={{ padding: '0.4rem 0' }} 
          >
            {/* También añadimos un margen izquierdo al Avatar 
                para que no esté pegado al borde */}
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

      {/* ... (Input de Búsqueda) ... */}
      <div className="p-2">
        <Input
          icon="search"
          placeholder="Buscar canales, usuarios, mensaje"
          style={{ width: '100%' }}
          value={searchValue}
          onInput={onSearchChange}
        />
      </div>

      {/* ... (Lista de Canales) ... */}
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>

      {/* Renderiza el modal de Crear Canal */}
      <CreateChannelModal 
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      {/* 5. Renderiza el nuevo modal de Perfil */}
      <ProfileModal
        open={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />
    </div>
  );
};

export default Sidebar;