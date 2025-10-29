import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, MoreVertical, Phone, Video, Send, Smile, Paperclip, Mic } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';

const mockMessages = [
  {
    id: 1,
    text: 'Hola! ¿Cómo estás?',
    sent: false,
    time: '09:00',
  },
  {
    id: 2,
    text: 'Hola! Todo bien, gracias. ¿Y tú?',
    sent: true,
    time: '09:02',
  },
  {
    id: 3,
    text: 'Muy bien también! Oye, te quería preguntar sobre el proyecto',
    sent: false,
    time: '09:03',
  },
  {
    id: 4,
    text: 'Claro, dime',
    sent: true,
    time: '09:05',
  },
  {
    id: 5,
    text: '¿Ya tienes los documentos que necesitábamos?',
    sent: false,
    time: '09:06',
  },
  {
    id: 6,
    text: 'Sí, los tengo listos. Te los puedo enviar en un momento',
    sent: true,
    time: '09:08',
  },
  {
    id: 7,
    text: 'Perfecto! Muchas gracias',
    sent: false,
    time: '09:10',
  },
];

export default function ChatView({ chat, onBack }) {
  const [messages, setMessages] = useState(mockMessages);
  const [inputValue, setInputValue] = useState('');
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (inputValue.trim()) {
      const newMessage = {
        id: messages.length + 1,
        text: inputValue,
        sent: true,
        time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages([...messages, newMessage]);
      setInputValue('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-3 flex items-center gap-3 shadow-md">
        <button onClick={onBack} className="hover:bg-white/10 p-2 rounded-full -ml-2 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        
        <div className="relative">
          <Avatar className="w-10 h-10">
            <AvatarImage src={chat.avatar} alt={chat.name} />
            <AvatarFallback>{chat.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
          </Avatar>
          {chat.online && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-blue-600 rounded-full" />
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <h2 className="truncate">{chat.name}</h2>
          <p className="text-xs text-blue-100">
            {chat.online ? 'En línea' : 'Última vez hace 2h'}
          </p>
        </div>
        
        <div className="flex gap-1">
          <button className="hover:bg-white/10 p-2 rounded-full transition-colors">
            <Video className="w-5 h-5" />
          </button>
          <button className="hover:bg-white/10 p-2 rounded-full transition-colors">
            <Phone className="w-5 h-5" />
          </button>
          <button className="hover:bg-white/10 p-2 rounded-full transition-colors">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-3"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%239C92AC" fill-opacity="0.02"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sent ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[75%] rounded-lg px-4 py-2 ${
                message.sent
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-white text-gray-900 rounded-bl-none shadow-sm'
              }`}
            >
              <p className="break-words">{message.text}</p>
              <span
                className={`text-xs mt-1 block ${
                  message.sent ? 'text-blue-100' : 'text-gray-500'
                }`}
              >
                {message.time}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-3">
        <div className="flex items-end gap-2">
          <button className="text-gray-500 hover:text-gray-700 p-2 hover:bg-gray-100 rounded-full transition-colors">
            <Smile className="w-6 h-6" />
          </button>
          
          <div className="flex-1 bg-gray-100 rounded-full px-4 py-2 flex items-center gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Escribe un mensaje..."
              className="border-0 bg-transparent p-0 focus-visible:ring-0 focus-visible:ring-offset-0"
            />
            <button className="text-gray-500 hover:text-gray-700 transition-colors">
              <Paperclip className="w-5 h-5" />
            </button>
          </div>
          
          {inputValue.trim() ? (
            <button 
              onClick={handleSend}
              className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 active:bg-blue-800 transition-colors"
            >
              <Send className="w-6 h-6" />
            </button>
          ) : (
            <button className="text-gray-500 hover:text-gray-700 p-2 hover:bg-gray-100 rounded-full transition-colors">
              <Mic className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
