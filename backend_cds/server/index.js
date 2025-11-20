import express from "express";
import http from "http";
import { Server as SocketServer } from "socket.io";

const app = express();
const server = http.createServer(app);
const io = new SocketServer(server);

io.on("connection", (socket) => {
  console.log("Cliente conectado");

  socket.on("message", (item) => {
    socket.broadcast.emit("message", {
      longcontent: item.longcontent,
      chatId: item.chatId,
      userId: item.userId,
      msgId: item.msgId,
    });
  });

  socket.on("editmessage", (item) => {
    socket.broadcast.emit("editmessage", {
      longcontent: item.longcontent,
      messageId: item.messageId,
      chatId: item.chatId,
      userId: item.userId
    });
  });
});

server.listen(3001);
console.log("Server on port ", 3001);
