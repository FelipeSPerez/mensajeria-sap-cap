// import express from "express";
// import {
//   getChannels,
//   getChannel,
//   getSubscribers,
//   create,
//   subscribe,
//   unsubscribe,
//   update,
//   remove,
// } from "../controllers/ztchannels_controller.js";
// import { authMiddleware } from "../middlewares/auth.js";

// const router = express.Router();

// // Rutas públicas
// router.get("/", getChannels);

// // Rutas que requieren autenticación
// router.get("/:id", getChannel); // La autenticación se maneja en el servicio
// router.get("/:id/subscribers", authMiddleware, getSubscribers);
// router.post("/", authMiddleware, create);
// router.post("/:id/subscribe", authMiddleware, subscribe);
// router.post("/:id/unsubscribe", authMiddleware, unsubscribe);
// router.patch("/:id", authMiddleware, update);
// router.delete("/:id", authMiddleware, remove);

// export default router;
