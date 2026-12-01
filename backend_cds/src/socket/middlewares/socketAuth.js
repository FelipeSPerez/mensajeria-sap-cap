import { verifyToken } from "../../auth.js";

// Solo se conecta quien trae un JWT válido de la mensajería (el mismo del login)
export const socketAuthMiddleware = (socket, next) => {
  const session = verifyToken(socket.handshake.auth?.token);
  if (!session) return next(new Error("Sesión inválida o expirada"));
  socket.userid = session.id;
  next();
};
