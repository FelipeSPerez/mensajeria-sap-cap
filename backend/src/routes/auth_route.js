import express from "express";
import { register, login, confirmarCorreo, getMe } from "../controllers/auth_controller.js";
import { authMiddleware } from "../middlewares/auth.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/confirmar-correo/:token", confirmarCorreo);
router.get("/me", authMiddleware, getMe);

export default router;
