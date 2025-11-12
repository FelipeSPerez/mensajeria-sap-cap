// src/components/chat/ChannelItem.jsx

import { Avatar, Icon } from '@ui5/webcomponents-react'; // <-- 1. Importa Icon
import BtnChat from '../common/BottomChat';

// 2. Acepta la nueva prop 'isDirect'
export function ChannelItem({ 
  channelname, 
  lastMessage, 
  timestamp, 
  unreadCount, 
  avatarInitials, 
  isActive, 
  onClick,
  onSettingsClick, 
  onViewMembersClick,
  isDirect // <-- Nueva prop
}) {

  const activeBg = isActive
    ? 'bg-blue-900' // Color para el canal activo
    : 'hover:bg-gray-700'; // Color al pasar el mouse

  return (
    <div
      onClick={onClick}
      className={`flex items-center w-full p-3 space-x-3 cursor-pointer rounded-lg transition-colors duration-150 ${activeBg}`}
    >

      {/* --- 3. LÓGICA DEL AVATAR --- */}
      <Avatar initials={isDirect ? undefined : avatarInitials} size="S" className="bg-blue-600">
        {/* Si es chat Directo (1-1), muestra un ícono de persona */}
        {isDirect && <Icon name="employee" />}
      </Avatar>
      {/* --- FIN DE LA LÓGICA --- */}

      {/* Columna 2: Nombre y Mensaje */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-white truncate">
          {channelname}
        </p>
        <p className="text-xs text-gray-400 truncate">
          {lastMessage}
        </p>
      </div>

      {/* Columna 3: Hora y Menú "..." */}
      <div className="flex flex-col items-end text-xs space-y-1">
        
        {/* Mostramos el menú "..." solo si está activo o al pasar el mouse (requeriría CSS) */}
        {/* Por ahora lo dejamos simple: */}
        <div className="h-5"> {/* Espaciador para el botón */}
          {isActive && ( // Solo muestra el "..." en el canal activo
            <BtnChat 
              onSettingsClick={onSettingsClick}
              onViewMembersClick={onViewMembersClick}
            />
          )}
        </div>

        <span className="text-gray-500">{timestamp}</span>

        {/* Badge de no leídos */}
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