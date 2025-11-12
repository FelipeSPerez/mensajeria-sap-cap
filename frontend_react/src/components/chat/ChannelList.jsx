import { ChannelItem } from './ChannelItem';
import { useChat } from '../../context/ChatContext'; 

// 1. ACEPTA LAS NUEVAS PROPS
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
          
          // 2. PASA LOS HANDLERS ESPECÍFICOS AL ITEM
          onSettingsClick={() => onSettingsClickForChannel(channel.id)}
          onViewMembersClick={() => onViewMembersClickForChannel(channel.id)}
        />
      ))}
    </div>
  );
}