import { verifyToken } from "../../auth.js";

// Solo se conecta quien trae un JWT válido de la mensajería (el mismo del login)
export const socketAuthMiddleware = (socket, next) => {
  const userId = verifyToken(socket.handshake.auth?.token);
  if (!userId) return next(new Error("Sesión inválida o expirada"));
  socket.userid = userId;
  next();
};
