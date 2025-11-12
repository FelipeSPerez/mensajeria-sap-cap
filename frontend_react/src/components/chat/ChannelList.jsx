// src/components/chat/ChannelList.jsx

import { ChannelItem } from './ChannelItem';
import { useChat } from '../../context/ChatContext';

// (Las props que recibe de App.jsx no cambian)
export function ChannelList({ searchTerm = "", onSettingsClickForChannel, onViewMembersClickForChannel }) {
 
  const { channelsForSidebar, selectedChannelId, selectChannel } = useChat();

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
          onClick={() => selectChannel(channel.id)} 
          
          // Pasa los handlers para el menú "..."
          onSettingsClick={() => onSettingsClickForChannel(channel.id)}
          onViewMembersClick={() => onViewMembersClickForChannel(channel.id)}
          
          // --- ¡AQUÍ ESTÁ EL CAMBIO! ---
          isDirect={channel.isDirect} // Pasa el nuevo flag
        />
      ))}
    </div>
  );
}