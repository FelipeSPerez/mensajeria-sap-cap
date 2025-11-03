// src/components/layout/Header.jsx

import React from 'react';
import { Bar, Title, Text } from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection } from '@ui5/webcomponents-react';

// Esta es la SEGUNDA barra (Título del Canal)
const Header = ({ channelName, channelDescription, memberCount }) => {
  
  // Si no hay canal activo, esta barra no debería mostrarse.
  // La lógica para ocultarla (pasando props vacías) se manejará desde App.jsx
  if (!channelName) {
    return null;
  }
  
  const descriptionText = `${channelDescription || '...'} • ${memberCount || '0'} miembros`;

  return (
    // Usamos 'Subheader' para que tenga un estilo visual diferente
    <Bar
      design="Subheader" 
      startContent={
        <FlexBox direction={FlexBoxDirection.Column}>
          <Title level="H4">{channelName}</Title>
          <Text style={{ fontSize: '0.8rem', color: '#aaa' }}>
            {descriptionText}
          </Text>
        </FlexBox>
      }
    />
  );
};

export default Header;