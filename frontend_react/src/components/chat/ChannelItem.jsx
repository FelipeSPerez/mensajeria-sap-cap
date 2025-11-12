import { Avatar } from '@ui5/webcomponents-react';
import BtnChat from '../common/BottomChat';

// 1. AÑADE 'onSettingsClick' y 'onViewMembersClick' A LAS PROPS
export function ChannelItem({ 
  channelname, 
  lastMessage, 
  timestamp, 
  unreadCount, 
  avatarInitials, 
  isActive, 
  onClick,
  onSettingsClick, 
  onViewMembersClick
}) {

  const activeBg = isActive
    ? 'bg-blue-900'
    : 'hover:bg-gray-700';

  return (
    <div
      onClick={onClick}
      className={`flex items-center w-full p-3 space-x-3 cursor-pointer rounded-lg transition-colors duration-150 ${activeBg}`}
    >

      {/* Columna 1: Avatar */}
      <Avatar initials={avatarInitials} size="S" />

      {/* Columna 2: Nombre y Mensaje */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-white truncate">
          {channelname}
        </p>
        <p className="text-xs text-gray-400 truncate">
          {lastMessage}
        </p>
      </div>

      {/* Columna 3: Hora y Badge */}
      <div className="flex flex-col items-end text-xs space-y-1">
        
        {/* 2. PASA LAS PROPS A BtnChat */}
        <BtnChat 
          onSettingsClick={onSettingsClick}
          onViewMembersClick={onViewMembersClick}
        />

        <span className="text-gray-500">{timestamp}</span>

        {unreadCount > 0 && !isActive ? (
          <div
            className="transform scale-90 min-w-5 h-5 rounded-full flex items-center justify-center px-1.5 text-xs bg-red-600 text-white"
          >
            {unreadCount}
          </div>
        ) : (
          <div className="h-5"></div>
        )}
      </div>
    </div>
  );
}