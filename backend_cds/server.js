import express from "express";
import cds from "@sap/cds";
import cors from "cors";
import cookieParser from "cookie-parser";
import "./src/config/connectToMongoDB.js";
import { connectToCosmos } from "./src/config/connectToCosmosDB.js";


import { createServer } from "http";
import { initializeSocket, setSocketManager } from "./src/socket/socketManager.js";

export default async (o) => {
  try {
    const app = express();
    app.express = express;

    // Middlewares
    app.use(express.json({ limit: "500kb" }));
    app.use(cookieParser());
    app.use(cors());
    await connectToCosmos();

    // 🚀 Ruta REST directa (puede servir como healthcheck o proxy)
    app.get("/api/v1", (req, res) => {
      res.json({ message: "API REST en ejecución correctamente" });
    });

    // Monta CDS
    o.app = app;
    o.app.httpServer = await cds.server(o);

    /* SOCKETS */
    const server = createServer(app);
    const socketManager = initializeSocket(server);
    setSocketManager(socketManager);
    server.listen(3001);
    console.log("Socket.IO escuchando en el puerto 3001");
    /* FIN SOCKETS */

    return o.app.httpServer;
  } catch (error) {
    console.error("❌ Error al iniciar el servidor:", error);
    process.exit(1);
  }
};
