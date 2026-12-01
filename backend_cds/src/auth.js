import cds from "@sap/cds";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "./config/dotenvXConfig.js";

// Autenticación de CAP (cds.requires.auth.impl en package.json). Valida el JWT del
// header Authorization y deja el USERID en req.user.id. Sin token, el usuario es
// anónimo y los servicios con @requires: 'authenticated-user' responden 401.
const SECRET = JWT_SECRET;
if (!SECRET) throw new Error("Falta JWT_SECRET en el .env");

export const signToken = (userId) => jwt.sign({ sub: userId }, SECRET, { expiresIn: "8h" });

// Devuelve el USERID del token o null si no es válido
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, SECRET).sub;
  } catch {
    return null;
  }
};

export default function auth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  const userId = scheme === "Bearer" ? verifyToken(token) : null;
  req.user = userId ? new cds.User({ id: userId }) : cds.User.anonymous;
  next();
}
