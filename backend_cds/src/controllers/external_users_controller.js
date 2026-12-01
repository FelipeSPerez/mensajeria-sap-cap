import cds from "@sap/cds";
import { handle } from "../errors.js";
import {
  getAllExternalUsers,
  getExternalUserById,
  getExternalUsersByIds,
  updateExternalUser,
} from "../services/external_users_service.js";

const summary = (user) => ({
  USERID: user.USERID,
  USERNAME: user.USERNAME,
  EMAIL: user.EMAIL,
  PHONENUMBER: user.PHONENUMBER,
  ALIAS: user.ALIAS,
  CEDIID: user.CEDIID,
  COMPANYID: user.COMPANYID,
});

export default class ExternalUsersService extends cds.ApplicationService {
  init() {
    this.on("getAllUsers", (req) =>
      handle(req, "getAllUsers", async () => {
        const users = await getAllExternalUsers(req.user.id);
        return JSON.stringify(users.map((user) => ({ ...summary(user), roleid: user.ROLES?.[0]?.ROLEID || null })));
      })
    );

    this.on("getUserById", (req) =>
      handle(req, "getUserById", async () => {
        const { USERID } = req.data;
        if (!USERID) return req.reject(400, "Falta USERID");
        const user = await getExternalUserById(USERID, req.user.id);
        if (!user) return req.reject(404, "Usuario no encontrado");
        return JSON.stringify(summary(user));
      })
    );

    this.on("getUsersByIds", (req) =>
      handle(req, "getUsersByIds", async () => {
        const { USERIDS } = req.data;
        if (!USERIDS?.length) return req.reject(400, "Falta USERIDS");
        return JSON.stringify((await getExternalUsersByIds(USERIDS, req.user.id)).map(summary));
      })
    );

    // Cada usuario solo puede editar su propio perfil
    this.on("updateUser", (req) =>
      handle(req, "updateUser", async () => {
        const { ALIAS, PHONENUMBER, USERNAME } = req.data;
        const changes = Object.fromEntries(
          Object.entries({ ALIAS, PHONENUMBER, USERNAME }).filter(([, value]) => value !== undefined)
        );
        const user = await updateExternalUser(req.user.id, changes, req.user.id);
        return JSON.stringify({ success: true, user: summary(user) });
      })
    );
    return super.init();
  }
}
