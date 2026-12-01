import { connect } from "mongoose";
import { DB_CONNECTION_STRING, DB_NAME } from "./dotenvXConfig.js";

(async () => {
  try {
    const db = await connect(DB_CONNECTION_STRING, {
      dbName: DB_NAME,
    });
    console.log("MongoDB conectado:", db.connection.name);
  } catch (error) {
    console.error("No se pudo conectar a MongoDB:", error);
    fetch("http://error-hosting.onrender.com/odata/v4/api/error/crud?queryType=add&LoggedUser=RRG&dbServer=mongo", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        data: {
          ERRORMESSAGE: "Error al conectar la base de datos en NOTIFICACIONES",
          ERRORCODE: "DBERR1",
          ERR: "DBERROR",
          ERRORSOURCE: "BACKEND",
          CONTEXT: {
            stack: error.stack,
          },
          SEVERITY: "CRITICAL",
          MODULE: "errores",
          APPLICATION: "MENSAJERIA",
          TYPE_ERROR: "DATABASE",
        },
      }),
    });

    throw error;
  }
})();
