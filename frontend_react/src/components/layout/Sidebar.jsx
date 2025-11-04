import React, { useState } from 'react'; // <-- 1. Importa useState
import {
  Bar,
  Button,
  Title,
  Avatar,
  Input
} from '@ui5/webcomponents-react';
import { FlexBox } from '@ui5/webcomponents-react';

import CreateChannelModal from '../chat/CreateChannelModal';
// 2. Importa el nuevo modal de perfil
import ProfileModal from '../profile/ProfileModal'; 

const Sidebar = ({ children, searchValue, onSearchChange }) => {

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  // 3. Añade el estado para el modal de perfil
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  
  return (
    <div className="flex h-full flex-col bg-zinc-800">
      
      <Bar
        design="Header"
        startContent={
          // 4. Haz que el Avatar sea clickeable
          <FlexBox 
            className="items-center cursor-pointer" 
            onClick={() => setIsProfileModalOpen(true)}
          >
            <Avatar icon="person-placeholder" size="S" />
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
      <div className="p-4">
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