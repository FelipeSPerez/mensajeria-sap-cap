import express from "express";
import cds from "@sap/cds";
import cors from "cors";
import cookieParser from "cookie-parser";
import { Router } from "express";
import "./src/config/connectToMongoDB.js";

export default async (o) => {
  try {
    let app = express();
    app.express = express;
    app.use(express.json({ limit: "500kb" }));
    app.use(cors());
    app.use(cookieParser());
    //app.use("/api", Router);
    // app.get("/", (req, res) => {
    //   res.end(`SAP CDS está en ejecución...${req.url}`);
    // });
    o.app = app;
    o.app.httpServer = await cds.server(o);
    return o.app.httpServer;
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
};
