import { Search, MoreVertical, Edit } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Input } from './ui/input';

const mockChats = [
  {
    id: 1,
    name: 'María García',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    lastMessage: 'Nos vemos mañana!',
    time: '10:30',
    unread: 2,
    online: true,
  },
  {
    id: 2,
    name: 'Carlos López',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    lastMessage: 'Perfecto, gracias',
    time: '09:15',
    unread: 0,
    online: false,
  },
  {
    id: 3,
    name: 'Ana Martínez',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    lastMessage: '👍',
    time: 'Ayer',
    unread: 0,
    online: true,
  },
  {
    id: 4,
    name: 'Grupo Proyecto',
    avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=100&h=100&fit=crop',
    lastMessage: 'Juan: Enviado los archivos',
    time: 'Ayer',
    unread: 5,
    online: false,
  },
  {
    id: 5,
    name: 'Pedro Sánchez',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
    lastMessage: 'Te llamo en 5 minutos',
    time: 'Lunes',
    unread: 0,
    online: false,
  },
  {
    id: 6,
    name: 'Laura Fernández',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop',
    lastMessage: 'Claro, sin problema',
    time: 'Domingo',
    unread: 1,
    online: true,
  },
];

export default function ChatList({ onSelectChat }) {
  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl">Mensajes</h1>
          <div className="flex gap-4">
            <button className="hover:bg-white/10 p-2 rounded-full transition-colors">
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Buscar conversaciones..."
            className="pl-10 bg-white/90 border-0 text-gray-900 placeholder:text-gray-500"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {mockChats.map((chat) => (
          <div
            key={chat.id}
            onClick={() => onSelectChat(chat)}
            className="flex items-center gap-3 p-4 hover:bg-gray-50 active:bg-gray-100 cursor-pointer border-b border-gray-100 transition-colors"
          >
            <div className="relative">
              <Avatar className="w-14 h-14">
                <AvatarImage src={chat.avatar} alt={chat.name} />
                <AvatarFallback>{chat.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              {chat.online && (
                <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white rounded-full" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h3 className="truncate">{chat.name}</h3>
                <span className="text-gray-500 text-xs whitespace-nowrap ml-2">{chat.time}</span>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-gray-600 text-sm truncate">{chat.lastMessage}</p>
                {chat.unread > 0 && (
                  <span className="bg-blue-600 text-white text-xs rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5 ml-2">
                    {chat.unread}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Floating Action Button */}
      <button className="absolute bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 active:bg-blue-800 transition-colors">
        <Edit className="w-6 h-6" />
      </button>
    </div>
  );
}
