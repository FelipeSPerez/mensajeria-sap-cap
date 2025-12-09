import cds from "@sap/cds";
import { 
  getAllExternalUsers, 
  getExternalUserById, 
  getExternalUsersByIds,
  updateExternalUser
} from "../services/external_users_service.js";

export default class ExternalUsersClass extends cds.ApplicationService {
  init() {
    
    /**
     * 🌐 Obtener todos los usuarios de la API externa
     */
    this.on("getAllUsers", async (req) => {
      try {
        const loggedUser = req.data.LOGGEDUSER || 'SYSTEM';
        const users = await getAllExternalUsers(loggedUser);
        
        // Mapear a formato simplificado para el frontend
        const simplifiedUsers = users.map(user => ({
          USERID: user.USERID,
          USERNAME: user.USERNAME,
          EMAIL: user.EMAIL,
          PHONENUMBER: user.PHONENUMBER,
          ALIAS: user.ALIAS,
          CEDIID: user.CEDIID,
          COMPANYID: user.COMPANYID,
          roleid: user.ROLES?.[0]?.ROLEID || null, // Extraer ROLEID del primer rol
        }));
        
        return JSON.stringify(simplifiedUsers);
      } catch (error) {
        console.error("❌ Error en getAllUsers:", error);
        req.error(500, error.message);
      }
    });

    /**
     * 🌐 Obtener un usuario específico por ID
     */
    this.on("getUserById", async (req) => {
      try {
        const { USERID } = req.data;
        
        if (!USERID) {
          req.error(400, "Falta el parámetro USERID");
          return;
        }
        
        const user = await getExternalUserById(USERID);
        
        if (!user) {
          req.error(404, `Usuario ${USERID} no encontrado`);
          return;
        }
        
        // Retornar solo campos relevantes
        const simplifiedUser = {
          USERID: user.USERID,
          USERNAME: user.USERNAME,
          EMAIL: user.EMAIL,
          PHONENUMBER: user.PHONENUMBER,
          ALIAS: user.ALIAS,
          CEDIID: user.CEDIID,
          COMPANYID: user.COMPANYID
        };
        
        return JSON.stringify(simplifiedUser);
      } catch (error) {
        console.error("❌ Error en getUserById:", error);
        req.error(500, error.message);
      }
    });

    /**
     * 🌐 Obtener múltiples usuarios por sus IDs (para eficiencia)
     */
    this.on("getUsersByIds", async (req) => {
      try {
        const { USERIDS, LOGGEDUSER } = req.data;
        
        if (!USERIDS || !Array.isArray(USERIDS)) {
          req.error(400, "Se requiere un array de USERIDS");
          return;
        }
        
        const loggedUser = LOGGEDUSER || 'SYSTEM';
        const users = await getExternalUsersByIds(USERIDS, loggedUser);
        
        // Mapear a formato simplificado
        const simplifiedUsers = users.map(user => ({
          USERID: user.USERID,
          USERNAME: user.USERNAME,
          EMAIL: user.EMAIL,
          PHONENUMBER: user.PHONENUMBER,
          ALIAS: user.ALIAS
        }));
        
        return JSON.stringify(simplifiedUsers);
      } catch (error) {
        console.error("❌ Error en getUsersByIds:", error);
        req.error(500, error.message);
      }
    });

    /**
     * 🌐 Actualizar un usuario en la API externa
     */
    this.on("updateUser", async (req) => {
      try {
        const { USERID, ALIAS, PHONENUMBER, USERNAME, LOGGEDUSER } = req.data;
        
        if (!USERID) {
          req.error(400, "Falta el parámetro USERID");
          return;
        }
        
        const loggedUser = LOGGEDUSER || USERID; // El usuario logueado actualiza sus datos
        
        // Construir objeto con solo los campos que se van a actualizar
        const updateData = {};
        if (ALIAS !== undefined) updateData.ALIAS = ALIAS;
        if (PHONENUMBER !== undefined) updateData.PHONENUMBER = PHONENUMBER;
        if (USERNAME !== undefined) updateData.USERNAME = USERNAME;
        
        console.log(`Actualizando usuario ${USERID}`);
        
        const updatedUser = await updateExternalUser(USERID, updateData, loggedUser);
        
        // Retornar usuario actualizado
        const simplifiedUser = {
          USERID: updatedUser.USERID,
          USERNAME: updatedUser.USERNAME,
          EMAIL: updatedUser.EMAIL,
          PHONENUMBER: updatedUser.PHONENUMBER,
          ALIAS: updatedUser.ALIAS,
          CEDIID: updatedUser.CEDIID,
          COMPANYID: updatedUser.COMPANYID
        };
        
        // También actualizar el localStorage del usuario si es el mismo que está logueado
        console.log(`Usuario ${USERID} actualizado exitosamente`);
        
        return JSON.stringify({ success: true, user: simplifiedUser });
      } catch (error) {
        console.error("❌ Error en updateUser:", error);
        req.error(500, error.message);
      }
    });

    return super.init();
  }
}
