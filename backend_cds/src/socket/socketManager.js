import { Server as SocketServer } from "socket.io";
import { socketAuthMiddleware } from "./middlewares/socketAuth.js";

// Store connected users
const connectedUsers = new Map(); // userid -> socketId[]
// Store unsent messages for offline users
const pendingMessages = new Map(); // userid -> {event, data, timestamp}[]

export const initializeSocket = (server) => {
  const io = new SocketServer(server);

  // Socket authentication middleware
  io.use(socketAuthMiddleware);

  io.on("connection", (socket) => {

    // Store user connection
    if (!connectedUsers.has(socket.userid)) {
      connectedUsers.set(socket.userid, new Set());
    }
    connectedUsers.get(socket.userid).add(socket.id);

    // Join user to their personal room
    socket.join(`user_${socket.userid}`);

    // Check for pending messages when user connects
    deliverPendingMessages(socket.userid);

    // Handle disconnection
    socket.on("disconnect", () => {

      if (connectedUsers.has(socket.userid)) {
        connectedUsers.get(socket.userid).delete(socket.id);
        if (connectedUsers.get(socket.userid).size === 0) {
          connectedUsers.delete(socket.userid);
        }
      }
    });


  });

  // Function to deliver pending messages to a user when they connect
  const deliverPendingMessages = (userid) => {
    if (pendingMessages.has(userid)) {
      const messages = pendingMessages.get(userid);

      messages.forEach(({ event, data, timestamp }) => {
        try {
          io.to(`user_${userid}`).emit(event, {
            ...data,
            _pending: true, // Flag to indicate this was a pending message
            _originalTimestamp: timestamp,
            _deliveredAt: new Date().toISOString(),
          });
        } catch (error) {
          console.error(`Error delivering pending message to user ${userid}:`, error);
        }
      });

      // Clear pending messages after delivery
      pendingMessages.delete(userid);
    }
  };

  // Function to send message to specific user
  const sendToUser = (userid, event, data) => {
    // Check if user is connected
    if (isUserConnected(userid)) {
      // User is online, send immediately
      io.to(`user_${userid}`).emit(event, data);
    } else {
      // User is offline, store message
      if (!pendingMessages.has(userid)) {
        pendingMessages.set(userid, []);
      }

      pendingMessages.get(userid).push({
        event,
        data,
        timestamp: new Date().toISOString(),
      });

    }
  };

  // Function to check if user is connected
  const isUserConnected = (userid) => {
    return connectedUsers.has(userid) && connectedUsers.get(userid).size > 0;
  };

  // Function to get all connected users
  const getConnectedUsers = () => {
    return Array.from(connectedUsers.keys());
  };

  return {
    io,
    sendToUser,
    isUserConnected,
    getConnectedUsers,
  };
};

// Export for use in other files
export let socketManager;

export const setSocketManager = (manager) => {
  socketManager = manager;
};
