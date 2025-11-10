import React, { useRef, useEffect, useState } from 'react'; // 1. Importa useState
import { Message } from './Message';
import { useChat } from '../../context/ChatContext';

export function MessageList() {
  // 2. Obtén la función 'updateMessage' del contexto
  const { messagesForSelectedChannel, updateMessage } = useChat();
  
  const listContainerRef = useRef(null);

  // 3. Añade estado para controlar qué mensaje se está editando
  const [editingMsgId, setEditingMsgId] = useState(null);

  // (Tu lógica de auto-scroll - sin cambios)
  useEffect(() => {
    if (listContainerRef.current) {
      const { scrollHeight, clientHeight } = listContainerRef.current;
      listContainerRef.current.scrollTop = scrollHeight - clientHeight;
    }
  }, [messagesForSelectedChannel]); 

  return (
    <div 
      ref={listContainerRef} 
      className="flex-1 p-4 space-y-4 overflow-y-auto"
    >
      {messagesForSelectedChannel.map(msg => (
        <Message
          key={msg.MSGID}
          // --- 4. Pasa todas las props del mensaje ---
          msgId={msg.MSGID} // Pasa el ID
          longcontent={msg.LONGCONTENT}
          senderName={msg.senderName}
          timestamp={msg.REGTIME}
          isMine={msg.isMine}
          replyTo={msg.replyTo}
          
          // --- 5. Pasa las NUEVAS props de edición ---
          
          // Prop 1: ¿Es este el mensaje que se está editando? (true/false)
          isEditing={editingMsgId === msg.MSGID} 
          
          // Prop 2: Función para *empezar* a editar
          onStartEdit={() => setEditingMsgId(msg.MSGID)}
          
          // Prop 3: Función para *cancelar* la edición
          onCancelEdit={() => setEditingMsgId(null)}
          
          // Prop 4: Función para *guardar* la edición
          onSaveEdit={(newText) => {
            updateMessage(msg.MSGID, newText); // Llama al contexto
            setEditingMsgId(null); // Cierra el modo edición
          }}
        />
      ))}
    </div>
  );
}