// src/components/layout/Header.jsx
import React from 'react'; // <-- useState ya no es necesario aquí
import { Bar, Title, Text } from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection } from '@ui5/webcomponents-react';
import BtnChat from '../common/BottomChat'; 

// 1. Ya no se importan los modales ni useChat

// 2. Acepta las nuevas props 'onSettingsClick' y 'onViewMembersClick'
const Header = ({ channelName, channelDescription, memberCount, onSettingsClick, onViewMembersClick }) => {
  
  // 3. El estado 'isSettingsOpen' y 'isMembersModalOpen' se ha ELIMINADO

  if (!channelName) {
    return null;
  }
  
  const descriptionText = `${channelDescription || '...'} • ${memberCount || '0'} miembros`;

  return (
    // 4. Ya no se necesita el Fragment (<>)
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
          {/* 5. Pasa las props directamente a BtnChat */}
          <BtnChat 
            onSettingsClick={onSettingsClick}
            onViewMembersClick={onViewMembersClick}
          />
        </FlexBox>
      }
    />
    // 6. El render de los modales se ha ELIMINADO de aquí
  );
};

export default Header;