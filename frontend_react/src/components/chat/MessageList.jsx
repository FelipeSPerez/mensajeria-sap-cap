import React, { useRef, useLayoutEffect, useState } from "react"; // 1. Importa useState
import { Message } from "./Message";
import { useChat } from "../../context/ChatContext";
import { MessageDetailsModal } from "./MessageDetailsModal";
import { MessageOptionsMenu } from "./MessageOptionsMenu";
import { getCurrentUser } from "../../services/chatService";
import { useSocket } from "../../context/SocketContext";

export function MessageList({ selectedChannelId }) {
  const { socket } = useSocket();
  // 2. Obtén la función 'updateMessage' del contexto
  const { messagesForSelectedChannel, updateMessage, deleteMessage } = useChat();

  const listContainerRef = useRef(null);

  // 3. Añade estado para controlar qué mensaje se está editando
  const [editingMsgId, setEditingMsgId] = useState(null);

  const [menuState, setMenuState] = useState({
    isOpen: false,
    message: null, // El 'msg' seleccionado
    anchorEl: null, // El botón de 3 puntos
  });

  const [detailsMsg, setDetailsMsg] = useState(null);

  // (Tu lógica de auto-scroll - sin cambios)
  useLayoutEffect(() => {
    if (listContainerRef.current) {
      listContainerRef.current.scrollTop = listContainerRef.current.scrollHeight;
    }
  }, [messagesForSelectedChannel]);

  const handleOpenMenu = (anchorElement, message) => {
    setMenuState({ isOpen: true, message: message, anchorEl: anchorElement });
  };

  const handleCloseMenu = () => {
    setMenuState((prevState) => ({
      ...prevState,
      isOpen: false,
    }));
  };

  const handleSelectDetails = () => {
    setDetailsMsg(menuState.message); // Abre el modal con el mensaje guardado
  };
  const handleSelectEdit = () => {
    setEditingMsgId(menuState.message.MSGID);
  };

  const handleSelectDelete = () => {
    const id = menuState.message.MSGID;

    if (confirm("¿Seguro que quieres eliminar este mensaje?")) {
      deleteMessage(id);
    }
  };

  const [openLink, setOpenLink] = useState();

  return (
    <>
      {" "}
      {/* 4. Envuelve todo en un Fragmento */}
      {/* --- EL MODAL (Dialog) --- */}
      {/* Se renderiza aquí pero solo se muestra si 'detailsMsg' tiene datos */}
      <MessageDetailsModal message={detailsMsg} onClose={() => setDetailsMsg(null)} />
      {/* --- EL MENÚ (Popover) --- */}
      {/* Se renderiza aquí pero solo se muestra si 'menuState.isOpen' es true */}
      <MessageOptionsMenu
        isOpen={menuState.isOpen}
        anchorElement={menuState.anchorEl}
        isMine={menuState.message?.isMine || false}
        onClose={handleCloseMenu}
        onSelectDetails={handleSelectDetails}
        onSelectEdit={handleSelectEdit}
        onSelectDelete={handleSelectDelete}
        openLink={openLink}
      />
      {/* Tu lista de mensajes (con una prop nueva) */}
      <div ref={listContainerRef} className="flex-1 p-4 space-y-4 overflow-y-auto">
        {messagesForSelectedChannel.map((msg) => (
          <Message
            key={msg.MSGID}
            // Pasamos el objeto 'msg' completo para el modal
            msg={msg}
            // --- 5. LÓGICA DE EDICIÓN (sin cambios) ---
            isEditing={editingMsgId === msg.MSGID}
            onStartEdit={() => setEditingMsgId(msg.MSGID)}
            onCancelEdit={() => setEditingMsgId(null)}
            onSaveEdit={(newText) => {
              updateMessage(msg.MSGID, newText);
              socket.emit("editmessage", {
                longcontent: newText,
                messageId: msg.MSGID,
                chatId: selectedChannelId,
                userId: getCurrentUser().userid,
              });
              setEditingMsgId(null);
            }}
            // --- 6. NUEVA PROP para el menú ---
            onOpenMenu={handleOpenMenu}
            setOpenLink={setOpenLink}
          />
        ))}
      </div>
    </>
  );
}
