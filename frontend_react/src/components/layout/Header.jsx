// src/components/layout/Header.jsx
import React, { useState } from 'react'; // Importa useState
import { Bar, Title, Text } from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection } from '@ui5/webcomponents-react';
import BtnChat from '../common/BottomChat'; // Tu componente de botón

// Importa el contexto y AMBOS modales
import { useChat } from '../../context/ChatContext';
import ChannelSettingsModal from '../chat/ChannelSettingModal';
import ViewMembersModal from '../chat/ViewMembersModal'; // <-- 1. IMPORTA EL NUEVO MODAL


const Header = ({ channelName, channelDescription, memberCount }) => {
  
  // 2. AÑADE ESTADO PARA AMBOS MODALES
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false); // <-- NUEVO
  const { selectedChannelId } = useChat(); // Para pasar el ID al modal

  if (!channelName) {
    return null;
  }
  
  const descriptionText = `${channelDescription || '...'} • ${memberCount || '0'} miembros`;

  return (
    // 3. Usa un Fragment (<>) para devolver la Bar Y los Modales
    <>
      <Bar
        design="Subheader" 
        startContent={
          <FlexBox direction={FlexBoxDirection.Column}>
            <Title level="H4">{channelName}</Title>
            <Text className="text-xs text-gray-400">
              {descriptionText}
            </Text>
          </FlexBox>
        }
        endContent={
          <FlexBox>
            {/* 4. PASA LA NUEVA PROP */}
            <BtnChat 
              onSettingsClick={() => setIsSettingsOpen(true)}
              onViewMembersClick={() => setIsMembersModalOpen(true)} // <-- NUEVO
            />
          </FlexBox>
        }
      />

      {/* Renderiza el modal de Configuración */}
      {selectedChannelId && (
        <ChannelSettingsModal 
          open={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          channelId={selectedChannelId}
        />
      )}

      {/* 5. RENDERIZA EL NUEVO MODAL DE MIEMBROS */}
      {selectedChannelId && (
        <ViewMembersModal 
          open={isMembersModalOpen}
          onClose={() => setIsMembersModalOpen(false)}
          channelId={selectedChannelId}
        />
      )}
    </>
  );
};

export default Header;