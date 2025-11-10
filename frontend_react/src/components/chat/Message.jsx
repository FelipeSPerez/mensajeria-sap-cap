import React, { useState, useEffect } from 'react';
import { Button, Input } from '@ui5/webcomponents-react';

// (Asegúrate de tener los Assets de íconos en main.jsx)
// O importa los que necesitas aquí:
import '@ui5/webcomponents-icons/dist/edit.js';

/*
 * Props que recibe (¡Actualizado!):
 * - msgId, longcontent, senderName, regtime, isMine, replyTo
 * - isEditing: (boolean) ¿Es este el mensaje que se edita?
 * - onStartEdit: (fn) Para empezar a editar
 * - onCancelEdit: (fn) Para cancelar
 * - onSaveEdit: (fn) Para guardar
 */
export function Message({ 
  msgId, 
  longcontent, 
  senderName, 
  regtime, 
  isMine, 
  replyTo,
  isEditing,
  onStartEdit,
  onCancelEdit,
  onSaveEdit
}) {

  // Estado local para guardar el texto mientras se edita
  const [editText, setEditText] = useState(longcontent);

  // Asegura que si el usuario empieza a editar,
  // el input tenga el texto más reciente (evita bugs)
  useEffect(() => {
    setEditText(longcontent);
  }, [isEditing, longcontent]);

  // --- Lógica de Estilos (sin cambios) ---
  const containerAlignment = isMine ? 'justify-end' : 'justify-start';
  const bubbleColor = isMine ? 'bg-blue-600' : 'bg-gray-700';
  const timeAlignment = isMine ? 'text-right' : 'text-left';
  const bubbleRadius = replyTo ? 'rounded-b-xl' : 'rounded-xl';

  // --- Funciones para Guardar/Cancelar con el teclado ---
  const handleKeyDown = (e) => {
    // Guardar con Enter
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSaveEdit(editText);
    }
    // Cancelar con Escape
    if (e.key === 'Escape') {
      onCancelEdit();
    }
  };

  return (
    <div className={`flex w-full my-2 px-4 ${containerAlignment}`}>
      <div className="flex flex-col max-w-xs md:max-w-md">
        
        {/* Nombre del remitente (sin cambios) */}
        {!isMine && (
          <span className="text-xs text-gray-400 mb-1 ml-2">{senderName}</span>
        )}

        {/* Bloque de Respuesta (sin cambios) */}
        {replyTo && (
          <div className="bg-black bg-opacity-20 p-2 rounded-t-xl border-l-4 border-blue-400">
            <p className="font-semibold text-xs text-blue-300">{replyTo.sender}</p>
            <p className="text-sm text-gray-200 opacity-80 truncate">{replyTo.longcontent}</p>
          </div>
        )}

        {/* --- Burbuja de Mensaje Principal (¡AQUÍ ESTÁ EL CAMBIO!) --- */}
        <div className={`p-3 text-white ${bubbleColor} ${bubbleRadius}`}>
          
          {isEditing ? (
            /* --- MODO EDICIÓN --- */
            <div className="space-y-2">
              <Input
                value={editText}
                onInput={(e) => setEditText(e.target.value)}
                onKeyDown={handleKeyDown}
                style={{ width: '100%' }} // Input de UI5 necesita ancho
              />
              <div className="flex justify-end space-x-2">
                <Button onClick={onCancelEdit} className="text-white">Cancelar</Button>
                <Button design="Emphasized" onClick={() => onSaveEdit(editText)}>
                  Guardar
                </Button>
              </div>
            </div>

          ) : (
            
            /* --- MODO VISTA (NORMAL) --- */
            <div className="flex items-start justify-between space-x-2">
              {/* El texto del mensaje */}
              <p className="text-sm" style={{ whiteSpace: 'pre-wrap' }}>
                {longcontent}
              </p>
              
              {/* El botón de editar (solo si es mío) */}
              {isMine && (
                <Button 
                  icon="edit" 
                  design="Transparent" 
                  onClick={onStartEdit} 
                  className="text-white hover:text-gray-300"
                />
              )}
            </div>
            
          )}
        </div>

        {/* --- regtime (sin cambios) --- */}
        <span className={`text-xs text-gray-500 mt-1 px-1 ${timeAlignment}`}>
          {regtime}
        </span>
      </div>
    </div>
  );
}