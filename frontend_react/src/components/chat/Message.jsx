import React, { useState, useEffect } from 'react';
import { Button, Input, Avatar } from '@ui5/webcomponents-react';
import { getUserProfilePic } from '../../services/chatService';

// (Asegúrate de tener los Assets de íconos en main.jsx)
// O importa los que necesitas aquí:
import '@ui5/webcomponents-icons/dist/edit.js';
import '@ui5/webcomponents-icons/dist/overflow.js';
/*
 * Props que recibe (¡Actualizado!):
 * - msgId, longcontent, senderName, regtime, isMine, replyTo
 * - isEditing: (boolean) ¿Es este el mensaje que se edita?
 * - onStartEdit: (fn) Para empezar a editar
 * - onCancelEdit: (fn) Para cancelar
 * - onSaveEdit: (fn) Para guardar
 */
export function Message({ 
  msg, // Objeto de mensaje completo
  isEditing,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onOpenMenu // Nueva función
}) {

  const { 
    MSGID,
    REGUSER,
    LONGCONTENT, 
    REGTIME,
    REGDATE, 
    senderName, 
    modifierName,
    isMine, 
    replyTo 
  } = msg;
  const [editText, setEditText] = useState(LONGCONTENT);
  const [profilePicUrl, setProfilePicUrl] = useState(null);

  // Cargar foto de perfil del remitente
  useEffect(() => {
    if (REGUSER) {
      getUserProfilePic(REGUSER).then(url => {
        setProfilePicUrl(url);
      });
    }
  }, [REGUSER]);

  // Asegura que si el usuario empieza a editar,
  // el input tenga el texto más reciente (evita bugs)
  useEffect(() => {
    setEditText(LONGCONTENT);
  }, [isEditing, LONGCONTENT]);

  // --- Lógica de Estilos (sin cambios) ---
  const containerAlignment = isMine ? 'justify-end' : 'justify-start';
  const bubbleColor = isMine ? 'bg-blue-600' : 'bg-gray-700';
  const timeAlignment = isMine ? 'text-right' : 'text-left';
  const bubbleRadius = replyTo ? 'rounded-b-xl' : 'rounded-xl';

  //Varaibles de estado para borrado 
  const isDeleted = msg.DELETED === true;
  const deletedBubbleColor = 'bg-gray-800 opacity-60';
  const deletedTextStyle = 'italic text-gray-400';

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
    <div className={`group flex w-full my-2 px-4 gap-2 ${containerAlignment}`}>
      
      {/* Avatar del remitente (solo para mensajes de otros) */}
      {!isMine && (
        <div className="shrink-0">
          <Avatar 
            size="XS" 
            icon={profilePicUrl ? undefined : "person-placeholder"}
          >
            {profilePicUrl && (
              <img src={profilePicUrl} alt={senderName} />
            )}
          </Avatar>
        </div>
      )}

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
        <div className={`p-3 text-white ${isDeleted ? deletedBubbleColor : bubbleColor} ${bubbleRadius}`}>
          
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
                {LONGCONTENT}
              </p>
            </div>
            
          )}
        </div>

        {/* --- regtime (sin cambios) --- */}
        <span className={`text-xs text-gray-500 mt-1 px-1 ${timeAlignment}`}>
          {REGDATE} | {REGTIME}
        </span>
      </div>
      {/* --- 3. NUEVO BOTÓN DE 3 PUNTOS --- */}
      {/* Se muestra en 'hover', y solo si NO estamos editando */}
      {!isEditing && (
        <Button 
          icon="overflow" 
          design="Transparent"
          // Pasa el 'event.target' (el botón) y el 'msg' al orquestador
          onClick={(e) => onOpenMenu(e.currentTarget, msg)} 
          className="text-white invisible group-hover:visible m-2"
        />
      )}
    </div>
  );
}