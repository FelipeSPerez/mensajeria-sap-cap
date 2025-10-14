// import express from "express";
// import {
//   getMessages,
//   createMessage,
//   reactMessage,
//   updateMessageController,
// } from "../controllers/ztmessages_controller.js";
// import { authMiddleware } from "../middlewares/auth.js";

// const router = express.Router();

// // GET /channels/:id/messages - Puede ser pública para canales públicos
// router.get("/:id/messages", getMessages);

// // Las siguientes rutas requieren autenticación
// router.post("/:id/messages", authMiddleware, createMessage);
// router.post("/:id/messages/:id_message", authMiddleware, reactMessage);
// router.patch("/:id/messages/:id_message", authMiddleware, updateMessageController);

// export default router;
