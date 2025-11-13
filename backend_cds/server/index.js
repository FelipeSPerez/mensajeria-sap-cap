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
      chatId: item.chatId
    });
  });
});

server.listen(3001);
console.log("Server on port ", 3001);
