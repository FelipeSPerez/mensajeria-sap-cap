// src/components/layout/Header.jsx

import React from 'react';
import { Bar, Title, Text, Button } from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection } from '@ui5/webcomponents-react';

// **ACTUALIZACIÓN:**
// Header ahora recibe el nombre y descripción del canal como props.
const Header = ({ channelName, channelDescription, memberCount }) => {
  
  // Texto descriptivo dinámico
  const descriptionText = `${channelDescription || '...'} • ${memberCount || '0'} miembros`;

  return (
    <Bar
      design="Header"
      startContent={
        <FlexBox direction={FlexBoxDirection.Column}>
          
          {/* Contenido Dinámico */}
          <Title level="H4">{channelName || 'Selecciona un canal'}</Title>
          <Text style={{ fontSize: '0.8rem', color: '#aaa' }}>
            {descriptionText}
          </Text>

        </FlexBox>
      }
      endContent={
        <>
          {/* Estos botones pueden recibir su lógica (onClick) vía props también */}
          <Button icon="bell" design="Transparent" />
          <Button icon="group" design="Transparent" />
        </>
      }
    />
  );
};

export default Header;