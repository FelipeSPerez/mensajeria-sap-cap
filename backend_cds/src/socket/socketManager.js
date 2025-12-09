// socket/socketManager.js
import { Server as SocketServer } from "socket.io";
import { socketAuthMiddleware } from "./middlewares/socketAuth.js";

// Store connected users
const connectedUsers = new Map(); // userid -> socketId[]
// Store unsent messages for offline users
const pendingMessages = new Map(); // userid -> {event, data, timestamp}[]

export const initializeSocket = (server) => {
  const io = new SocketServer(
    server
    // {
    //   cors: {
    //     origin: process.env.FRONTEND_URL || "http://localhost:5173", // Your frontend URL
    //     credentials: true, // Important if using cookies/auth
    //   },
    // }
  );

  // Socket authentication middleware
  io.use(socketAuthMiddleware);

  io.on("connection", (socket) => {
    console.log(`User ${socket.userid} connected with socket ${socket.id}`);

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
      console.log(`User ${socket.userid} disconnected`);

      if (connectedUsers.has(socket.userid)) {
        connectedUsers.get(socket.userid).delete(socket.id);
        if (connectedUsers.get(socket.userid).size === 0) {
          connectedUsers.delete(socket.userid);
        }
      }
    });

    socket.on("message", (item) => {
      socket.broadcast.emit("message", {
        longcontent: item.longcontent,
        chatId: item.chatId,
        userId: item.userId,
        msgId: item.msgId,
        time: item.time,
        date: item.date,
      });
    });

    socket.on("editmessage", (item) => {
      socket.broadcast.emit("editmessage", {
        longcontent: item.longcontent,
        messageId: item.messageId,
        chatId: item.chatId,
        userId: item.userId,
      });
    });

    // Example: Handle private messages
    // socket.on("private_message", (data) => {
    //   const { toUserId, message } = data;
    //   // Send to specific user
    //   sendToUser(toUserId, "private_message", {
    //     from: socket.userid,
    //     message: message,
    //     timestamp: new Date()
    //   });
    // });
  });

  // Function to deliver pending messages to a user when they connect
  const deliverPendingMessages = (userid) => {
    if (pendingMessages.has(userid)) {
      const messages = pendingMessages.get(userid);
      console.log(`Delivering ${messages.length} pending messages to user ${userid}`);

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

      console.log(`Message queued for offline user ${userid}. Pending messages: ${pendingMessages.get(userid).length}`);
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
