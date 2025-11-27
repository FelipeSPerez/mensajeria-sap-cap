import React, { useState } from "react";
import { Button, Input } from "@ui5/webcomponents-react";
import { useChat } from "../../context/ChatContext";
// Importamos los íconos que usaremos
import "@ui5/webcomponents-icons/dist/paper-plane.js"; // Alternativa
import "@ui5/webcomponents-icons/dist/add.js";
import "@ui5/webcomponents-icons/dist/decline.js";
import { getCurrentUser } from "../../services/chatService";
import { useSocket } from "../../context/SocketContext";

export function MessageInput({ selectedChannelId }) {
  const { socket } = useSocket();
  // Estado local para controlar el texto del input
  const [longcontent, setLongContent] = useState("");

  const { sendMessage } = useChat();

  // Estado local para simular que estamos respondiendo a un mensaje
  const [replyingTo, setReplyingTo] = useState({
    sender: "Random",
    longcontent: "La reunión será a las 3pm",
  });

  const handleSend = async () => {
    if (!longcontent.trim()) return; // No enviar si está vacío

    // ---> 3. LLAMA A LA FUNCIÓN DEL CONTEXTO
    const msg = await sendMessage(longcontent);

    const currentUser = getCurrentUser();

    console.log("mensaje: ")
    console.log(msg)

    socket.emit("message", {
      longcontent: longcontent,
      chatId: selectedChannelId,
      userId: currentUser.userid,
      msgId: msg.MSGID,
      time: msg.REGTIME,
      date: msg.REGDATE,
    });

    // ---> 4. LIMPIA EL INPUT
    setLongContent("");
    setReplyingTo(null);
  };

  return (
    // Contenedor principal con fondo oscuro
    <div className="w-full bg-gray-800 border-t border-gray-700">
      {/* 2. Área de Input */}
      <div className="flex items-center p-2 space-x-2">
        <Input
          placeholder="Escribe un mensaje..."
          value={longcontent}
          onInput={(e) => setLongContent(e.target.value)}
          style={{ width: "100%" }}
          onKeyPress={(e) => {
            // Permite enviar con 'Enter' (sin Shift)
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault(); // Evita el salto de línea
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
