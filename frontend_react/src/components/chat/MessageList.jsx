import React from 'react';
import { Message } from './Message';
import { useChat } from '../../context/ChatContext'; // <-- IMPORTAR CONTEXTO

export function MessageList() {
  
  // Pedimos los mensajes "cocinados" para el canal seleccionado
  const { messagesForSelectedChannel } = useChat();

  return (
    <div className="flex-1 p-4 space-y-4 overflow-y-auto">
      {messagesForSelectedChannel.map(msg => (
        <Message
          key={msg.MSGID}
          longcontent={msg.LONGCONTENT}
          senderName={msg.senderName}
          timestamp={msg.REGTIME}
          isMine={msg.isMine}
          replyTo={msg.replyTo}
        />
      ))}
    </div>
  );
}