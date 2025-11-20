import cds from "@sap/cds";

import {
  addUserToChannelService,
  removeUserFromChannelService,
  getChannelMembersService
} from "../services/ztchannels_users_service.js";

export default class ChannelsUsersClass extends cds.ApplicationService {
  init() {
    /** 🟢 Obtener miembros de un canal */
    this.on("getChannelMembers", async (req) => {
      try {
        const { CHANNELID } = req.data;
        
        if (!CHANNELID) {
          req.error(400, "Falta el parámetro CHANNELID");
          return;
        }
        
        const members = await getChannelMembersService(CHANNELID);
        return JSON.stringify(members);
      } catch (error) {
        console.error("❌ Error en getChannelMembers:", error);
        req.error(500, error.message);
      }
    });

    /** 🟢 Agregar usuario a canal */
    this.on("addUserToChannel", async (req) => {
      try {
        const { CHANNELID, USERID, REGUSER } = req.data;
        const result = await addUserToChannelService(CHANNELID, USERID, REGUSER);
        return result;
      } catch (error) {
        console.error("❌ Error en addUserToChannel:", error);
        req.error(500, error.message);
      }
    });

    /** 🔴 Eliminar usuario de canal */
    this.on("removeUserFromChannel", async (req) => {
      try {
        const { CHANNELID, USERID, MODUSER } = req.data;
        const result = await removeUserFromChannelService(CHANNELID, USERID, MODUSER);
        return result;
      } catch (error) {
        console.error("❌ Error en removeUserFromChannel:", error);
        req.error(500, error.message);
      }
    });
  }
};
