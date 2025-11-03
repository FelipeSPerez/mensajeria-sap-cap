import React, { useState } from 'react';
import { Button, Input } from '@ui5/webcomponents-react';
import { ReplyPreview } from './ReplyPreview'; // Importamos el preview

// Importamos los íconos que usaremos
import '@ui5/webcomponents-icons/dist/paper-plane.js'; // Alternativa
import '@ui5/webcomponents-icons/dist/add.js';
import '@ui5/webcomponents-icons/dist/decline.js';

export function MessageInput() {
  // Estado local para controlar el texto del input
  const [longcontent, setLongContent] = useState('');

  // Estado local para simular que estamos respondiendo a un mensaje
  const [replyingTo, setReplyingTo] = useState({
    sender: 'Random',
    longcontent: 'La reunión será a las 3pm',
  });

  const handleSend = () => {
    console.log('Enviando:', longcontent);
    console.log('Respondiendo a:', replyingTo);
    // Limpiamos los campos después de enviar
    setLongContent('');
    setReplyingTo(null);
  };

  return (
    // Contenedor principal con fondo oscuro
    <div className="w-full bg-gray-800 border-t border-gray-700">
      
      {/* 1. Área de Vista Previa de Respuesta */}
      <ReplyPreview 
        message={replyingTo} 
        onCancel={() => setReplyingTo(null)} 
      />

      {/* 2. Área de Input */}
      <div className="flex items-center p-2 space-x-2">
        <Button icon="add" design="Transparent" />
        
        <Input
          placeholder="Escribe un mensaje..."
          value={longcontent}
          onInput={(e) => setLongContent(e.target.value)}
          style={{ width: '100%' }} // Dejamos que UI5 maneje el ancho
          onKeyPress={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              handleSend();
            }
          }}
        />
        
        <Button 
          icon="paper-plane" 
          design="Emphasized" 
          onClick={handleSend}
          disabled={!longcontent} // Deshabilitar si no hay texto
        />
      </div>
    </div>
  );
}