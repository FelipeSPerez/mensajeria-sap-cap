import { createContext, useContext, useEffect, useState } from "react";

import io from "socket.io-client";
import { getCurrentUser } from "../services/chatService";

export const SocketContext = createContext({
  socket: null,
});

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useChat debe estar dentro de un provider (SocketProvider)");
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [user, setUser] = useState(null);

  // Get initial user AND listen for changes
  useEffect(() => {
    // Set initial user
    const currentUser = getCurrentUser();
    setUser(currentUser);

    // Listen for storage changes (like login/logout in other tabs)
    const handleStorageChange = (e) => {
      if (e.key === "user") {
        setUser(getCurrentUser());
      }
    };

    // Listen for custom event (like login/logout in current tab)
    const handleUserChange = () => {
      setUser(getCurrentUser());
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("userChanged", handleUserChange); // Custom event

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("userChanged", handleUserChange);
    };
  }, []);

  // Socket effect - reacts to user changes
  useEffect(() => {

    if (user) {
      const socketInstance = io({
        auth: {
          token: user || { userid: "usuario" },
        },
      });

      setSocket(socketInstance);

      return () => {
        socketInstance.disconnect();
      };
    } else {
      // Clean up socket if user becomes null
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [user]); // This will re-run whenever user changes

  return (
    <SocketContext.Provider
      value={{
        socket,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};
