import React from 'react';
import { ChannelItem } from './ChannelItem';
import { useChat } from '../../context/ChatContext'; // <-- IMPORTAR CONTEXTO

export function ChannelList({ searchTerm = "" }) {
  
  // Pedimos los datos "cocinados" y los setters al contexto
  const { channelsForSidebar, selectedChannelId, setSelectedChannelId } = useChat();

  const filteredChannels = channelsForSidebar.filter(channel =>
    channel.channelname.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col p-2 space-y-1">
      {filteredChannels.map((channel) => (
        <ChannelItem
          key={channel.id}
          channelname={channel.channelname}
          lastMessage={channel.lastMessage}
          timestamp={channel.timestamp}
          unreadCount={channel.unreadCount}
          avatarInitials={channel.avatarInitials}
          isActive={channel.id === selectedChannelId}
          onClick={() => setSelectedChannelId(channel.id)} // Actualiza el estado global
        />
      ))}
    </div>
  );
}