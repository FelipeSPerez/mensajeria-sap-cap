import { createContext, useContext, useEffect, useState } from "react";
import io from "socket.io-client";
import { getToken } from "../services/chatService";

// Conexión de Socket.IO de la sesión. Se autentica con el mismo JWT del login;
// la app solo se monta con sesión iniciada (ver main.jsx).
export const SocketContext = createContext({ socket: null });

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const socketInstance = io({ auth: { token: getToken() } });
    setSocket(socketInstance);
    return () => socketInstance.disconnect();
  }, []);

  return <SocketContext.Provider value={{ socket }}>{children}</SocketContext.Provider>;
};
