import { getExternalUserByEmail } from "./external_users_service.js";
import { signToken } from "../auth.js";
import { AppError } from "../errors.js";

// Las credenciales las valida el microservicio de usuarios: se inicia sesión con el
// correo y el alias. Si son correctas, se emite el JWT de la mensajería.
export const login = async (email, alias) => {
  const user = await getExternalUserByEmail(email);
  // Mismo mensaje para correo inexistente o alias incorrecto, para no revelar qué correos existen
  if (!user || user.ALIAS !== alias) throw new AppError(401, "Correo o alias incorrectos");
  if (!user.ACTIVED || user.DELETED) throw new AppError(403, "El usuario está inactivo");

  // ROLEID tiene la forma "ROL.MODULO" (por ejemplo "jefe.MENSAJERIA"); al token va solo el rol
  const role = user.ROLES?.[0]?.ROLEID?.split(".")[0]?.toLowerCase();

  return {
    token: signToken(user.USERID, role),
    user: {
      userid: user.USERID,
      username: user.USERNAME,
      email: user.EMAIL,
      alias: user.ALIAS,
      phone: user.PHONENUMBER,
      cediid: user.CEDIID,
      actived: user.ACTIVED,
    },
  };
};
