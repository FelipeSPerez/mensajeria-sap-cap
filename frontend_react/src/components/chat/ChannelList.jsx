import React, { useState } from 'react';
import { ChannelItem } from './ChannelItem'; // 1. Importa el item
import { ZTCHANNELS } from './mockData';   // 2. Importa los datos

export function ChannelList() {
  
  // 3. Un estado para saber qué canal está activo (como en tu UI)
  const [selectedChannelId, setSelectedChannelId] = useState('channel_2'); // "Reuniones" por defecto

  return (
    <div className="flex flex-col p-2 space-y-1">
      {/* 4. Usamos .map() para "dibujar" un ChannelItem por cada objeto en los datos */}
      {ZTCHANNELS.map((channel) => (
        <ChannelItem
          key={channel.id} // 5. 'key' es OBLIGATORIO en React para las listas
          
          // 6. Pasamos todos los datos del objeto 'channel' como props
          channelname={channel.channelname}
          lastMessage={channel.lastMessage}
          timestamp={channel.timestamp}
          unreadCount={channel.unreadCount}
          avatarInitials={channel.avatarInitials}
          
          // 7. Lógica para saber si está activo
          isActive={channel.id === selectedChannelId}
          
          // 8. Hacemos que se pueda hacer clic
          onClick={() => setSelectedChannelId(channel.id)}
        />
      ))}
    </div>
  );
}