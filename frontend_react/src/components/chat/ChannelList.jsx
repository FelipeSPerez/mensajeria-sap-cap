import { ChannelItem } from './ChannelItem';
import { useChat } from '../../context/ChatContext'; // <-- IMPORTAR CONTEXTO

export function ChannelList({ searchTerm = "" }) {
 
  // --- CAMBIO #1 ---
  // Pedimos la función 'selectChannel' (la inteligente)
  // en lugar de 'setSelectedChannelId' (la tonta)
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
          
          // --- CAMBIO #2 ---
          // Llamamos a la nueva función 'selectChannel'
          onClick={() => selectChannel(channel.id)} 
        />
      ))}
    </div>
  );
}