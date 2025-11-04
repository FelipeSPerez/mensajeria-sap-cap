// src/components/layout/Header.jsx
import React, { useState } from 'react'; // <-- 1. Importa useState
import { Bar, Title, Text } from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection } from '@ui5/webcomponents-react';
import BtnChat from '../common/BottomChat'; // Tu componente de botón

// 2. Importa el modal y el contexto
import { useChat } from '../../context/ChatContext';
import ChannelSettingsModal from '../chat/ChannelSettingModal';


const Header = ({ channelName, channelDescription, memberCount }) => {
  
  // 3. Añade el estado para el modal
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { selectedChannelId } = useChat(); // Para pasar el ID al modal

  if (!channelName) {
    return null;
  }
  
  const descriptionText = `${channelDescription || '...'} • ${memberCount || '0'} miembros`;

  return (
    // 4. Usa un Fragment (<>) para devolver la Bar Y el Modal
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
            {/* 5. PASA LA PROP con la función que abre el modal */}
            <BtnChat 
              onSettingsClick={() => setIsSettingsOpen(true)}
            />
          </FlexBox>
        }
      />

      {/* 6. Renderiza el modal (estará oculto) */}
      {selectedChannelId && (
        <ChannelSettingsModal 
          open={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          channelId={selectedChannelId}
        />
      )}
    </>
  );
};

export default Header;