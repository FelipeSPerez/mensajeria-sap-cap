import cds from "@sap/cds";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "./config/dotenvXConfig.js";

// Autenticación de CAP (cds.requires.auth.impl en package.json). Valida el JWT del
// header Authorization y deja el USERID en req.user.id y el rol en req.user.roles
// (se consulta con req.user.is("jefe") o @requires: 'jefe'). Sin token, el usuario es
// anónimo y los servicios con @requires: 'authenticated-user' responden 401.
const SECRET = JWT_SECRET;
if (!SECRET) throw new Error("Falta JWT_SECRET en el .env");

export const signToken = (userId, role) => jwt.sign({ sub: userId, roles: role ? [role] : [] }, SECRET, { expiresIn: "8h" });

// Devuelve { id, roles } del token o null si no es válido
export const verifyToken = (token) => {
  try {
    const { sub, roles } = jwt.verify(token, SECRET);
    return { id: sub, roles };
  } catch {
    return null;
  }
};

export default function auth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  const session = scheme === "Bearer" ? verifyToken(token) : null;
  req.user = session ? new cds.User(session) : cds.User.anonymous;
  next();
}
