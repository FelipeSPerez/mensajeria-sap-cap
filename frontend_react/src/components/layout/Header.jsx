// src/components/layout/Header.jsx
import React from 'react'; // <-- 1. useState ya no es necesario
import { Bar, Title, Text } from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection } from '@ui5/webcomponents-react';
import BtnChat from '../common/BottomChat'; 

// 2. Ya no se importan los modales ni useChat

// 3. ACEPTA LAS NUEVAS PROPS
const Header = ({ channelName, channelDescription, memberCount, onSettingsClick, onViewMembersClick }) => {
  
  // 4. QUITA los 'useState'

  if (!channelName) {
    return null;
  }
  
  const descriptionText = `${channelDescription || '...'} • ${memberCount || '0'} miembros`;

  return (
    // 5. Quita el Fragment (<>)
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
          {/* 6. Pasa las props directamente a BtnChat */}
          <BtnChat 
            onSettingsClick={onSettingsClick}
            onViewMembersClick={onViewMembersClick}
          />
        </FlexBox>
      }
    />
    
    // 7. QUITA el render de los modales de aquí
  );
};

export default Header;