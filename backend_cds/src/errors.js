// Error esperado de negocio: su mensaje es seguro para mostrarse al usuario.
export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Ejecuta el handler de una acción CAP. Los AppError responden con su status y mensaje;
// cualquier otro error se registra en el servidor y el cliente recibe un mensaje genérico.
export const handle = async (req, action, fn) => {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof AppError) return req.reject(error.status, error.message);
    console.error(`${action}:`, error);
    return req.reject(500, "Ocurrió un error inesperado, intenta de nuevo");
  }
};
