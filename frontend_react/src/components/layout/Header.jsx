// src/components/layout/Header.jsx
import React from 'react';
import { Bar, Title, Text } from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection } from '@ui5/webcomponents-react';
import BtnChat from '../common/BottomChat'; 

// 1. Acepta la nueva prop 'isSystemChannel'
const Header = ({ channelName, channelDescription, memberCount, onSettingsClick, onViewMembersClick, isSystemChannel }) => {
  
  if (!channelName) {
    return null;
  }
  
  const descriptionText = `${channelDescription || '...'} • ${memberCount || '0'} miembros`;

  return (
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
          {/* 2. Lógica para ocultar el botón "..." */}
          {!isSystemChannel && (
            <BtnChat 
              onSettingsClick={onSettingsClick}
              onViewMembersClick={onViewMembersClick}
            />
          )}
        </FlexBox>
      }
    />
  );
};

export default Header;