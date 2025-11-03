import { Avatar, Tag } from '@ui5/webcomponents-react';

export function ChannelItem({ channelname, lastMessage, timestamp, unreadCount, avatarInitials, isActive }) {
  
  // Tailwind: Cambia el fondo si el chat está activo
  const activeBg = isActive 
    ? 'bg-blue-900' 
    : 'hover:bg-gray-700';

  return (
    <div 
      className={`flex items-center w-full p-3 space-x-3 cursor-pointer rounded-lg transition-colors duration-150 ${activeBg}`}
    >
      
      {/* Columna 1: Avatar (SAP UI5) */}
      <Avatar initials={avatarInitials} size="S" />

      {/* Columna 2: Nombre y Mensaje (Tailwind) */}
      <div className="flex-1 min-w-0"> {/* min-w-0 es clave para que 'truncate' funcione */}
        <p className="font-semibold text-sm text-white truncate">
          {channelname}
        </p>
        <p className="text-xs text-gray-400 truncate">
          {lastMessage}
        </p>
      </div>

      {/* Columna 3: Hora y Badge (Tailwind + SAP UI5) */}
      <div className="flex flex-col items-end text-xs space-y-1">
        <span className="text-gray-500">{timestamp}</span>
        
        {unreadCount > 0 ? (
          <Tag colorScheme="7" className="transform scale-90">
            {unreadCount}
          </Tag>
        ) : (
          <div className="h-5"></div> // Espacio vacío para alinear
        )}
      </div>
    </div>
  );
}