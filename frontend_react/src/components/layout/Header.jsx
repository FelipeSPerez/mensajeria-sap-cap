import React from 'react';
import { Bar, Title, Text, Button } from '@ui5/webcomponents-react';
import { FlexBox, FlexBoxDirection } from '@ui5/webcomponents-react';

const Header = ({ channelName, channelDescription, memberCount }) => {
  
  const descriptionText = `${channelDescription || '...'} • ${memberCount || '0'} miembros`;

  return (
    // Esta es la barra superior del chat
    <Bar
      design="Header"
      startContent={
        <FlexBox direction={FlexBoxDirection.Column}>
          <Title level="H4">{channelName || 'Selecciona un canal'}</Title>
          <Text style={{ fontSize: '0.8rem', color: '#aaa' }}>
            {descriptionText}
          </Text>
        </FlexBox>
      }
      endContent={
        <>
          <Button icon="bell" design="Transparent" />
          <Button icon="group" design="Transparent" />
        </>
      }
    />
  );
};

export default Header;