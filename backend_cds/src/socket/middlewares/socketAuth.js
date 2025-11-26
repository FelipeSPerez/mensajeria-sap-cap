export const socketAuthMiddleware = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token || socket.handshake.query.token;

    if (!token) {
      console.error("No se proporcionó token en socket");
      return next(new Error("Authentication error: No token provided"));
    }

    socket.userid = token.userid;
    socket.user = token;

    next();
  } catch (error) {
    console.error("Socket auth error:", error);
    next(new Error("Authentication error: Invalid token"));
  }
};
