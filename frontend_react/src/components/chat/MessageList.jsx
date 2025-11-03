import React, { useRef, useEffect } from 'react'; // (Las importaciones son correctas)
import { Message } from './Message';
import { useChat } from '../../context/ChatContext';

export function MessageList() {
  const { messagesForSelectedChannel } = useChat();
  
  // 1. Crea una "referencia" para el CONTENEDOR de la lista
  const listContainerRef = useRef(null);

  // 2. Este 'hook' se ejecuta CADA VEZ que messagesForSelectedChannel cambia
  useEffect(() => {
    // Solo se ejecuta si el contenedor ya existe en el DOM
    if (listContainerRef.current) {
      const { scrollHeight, clientHeight } = listContainerRef.current;
      
      // 3. Forzamos el 'scrollTop' (la posición del scroll)
      // para que sea igual a la altura total.
      // Esto empuja el scroll hasta el fondo.
      listContainerRef.current.scrollTop = scrollHeight - clientHeight;
    }
  }, [messagesForSelectedChannel]); // Se ejecuta cada vez que llega un mensaje

  return (
    <div 
      // 4. Asigna el 'ref' al DIV que tiene el 'overflow-y-auto'
      ref={listContainerRef} 
      // (Quitamos todas las clases 'flex', 'flex-col', 'justify-end')
      className="flex-1 p-4 space-y-4 overflow-y-auto"
    >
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
      
      {/* 5. Ya NO necesitamos el 'div' ancla al final */}
    </div>
  );
}