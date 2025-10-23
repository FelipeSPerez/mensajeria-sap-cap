import User from "../models/ztusers.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { createToken, validateToken } from "../libs/jwt.js";
import SENDMAIL from "../mail/mailer.js";
import HTML_TEMPLATE from "../mail/template.js";
import ztusers from "../models/ztusers.js";
import dotenv from "dotenv";
dotenv.config();

const enviarCorreo = async (message, link, subject, to) => {
  const options = {
    from: "Administracion Nutrishare",
    to: to,
    subject: subject,
    text: message,
    html: HTML_TEMPLATE(message, link),
  };

  SENDMAIL(options, (info) => {
    console.log("Email sent successfully");
    console.log("MESSAGE ID: ", info.messageId);
  });
};

export const registerUser = async (userData) => {
  try {
    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({
      $or: [{ email: userData.email }, { username: userData.username }],
    });

    if (existingUser) {
      throw new Error("Ya existe un usuario con este email o nombre de usuario");
    }

    // Hashear la contraseña
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

    // Crear nuevo usuario
    const newUser = new User({
      ...userData,
      password: hashedPassword,
    });

    const savedUser = await newUser.save();

    // Eliminar password del objeto retornado
    const userObject = savedUser.toObject();
    delete userObject.password;

    //Enviar correo de confirmacion
    const token = await createToken({ _id: savedUser._id, email: userData.email });

    const message = "Para verificar tu correo ingresa al link en este correo. " + "\nOJO: El link caduca en 10 minutos";

    const link = process.env.FRONTEND_URL + "/confirmar-correo/" + token;

    console.log(link);
    enviarCorreo(message, link, "Verifica tu correo", userData.email);

    return userObject;
  } catch (error) {
    console.error("Error en registro:", error.message);
    throw error;
  }
};

export const loginUser = async (credentials) => {
  try {
    // Buscar usuario por username o email
    const user = await User.findOne({
      $or: [{ email: credentials.login }, { username: credentials.login }],
    });

    if (!user) {
      throw new Error("Credenciales inválidas");
    }

    // Verificar contraseña
    const isMatch = await bcrypt.compare(credentials.password, user.password);
    if (!isMatch) {
      throw new Error("Credenciales inválidas");
    }

    // Verificar que el usuario esté activo
    if (user.status !== "activo") {
      throw new Error("Usuario inactivo");
    }

    // Generar token JWT
    const token = jwt.sign(
      {
        userId: user._id,
        username: user.username,
        type: user.type,
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    // Eliminar password del objeto usuario
    const userObject = user.toObject();
    delete userObject.password;

    return { token, user: userObject };
  } catch (error) {
    console.error("Error en login:", error.message);
    throw error;
  }
};

export const getCurrentUser = async (userId) => {
  try {
    const user = await User.findById(userId)
      .select("-password -__v") // Excluir campos sensibles
      .populate("blocked_users", "username email"); // Poblar usuarios bloqueados

    if (!user) {
      throw new Error("Usuario no encontrado");
    }

    return user;
  } catch (error) {
    console.error("Error obteniendo usuario actual:", error.message);
    throw error;
  }
};

export const confirmarCorreoService = async (token) => {
  try {
    const decoded = await validateToken(token);

    const found = await ztusers.findById(decoded._id, { status: true });
    if (found.status === "activo") {
      return true;
    }

    const user = await ztusers.findByIdAndUpdate(
      decoded._id,
      {
        $set: { status: "activo" },
      },
      { new: true }
    );

    return user;
  } catch (error) {
    console.error("Error en confirmar correo:", error.message);
    throw error;
  }
};
