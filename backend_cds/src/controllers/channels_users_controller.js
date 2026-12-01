import cds from "@sap/cds";
import { getDbType } from "../config/dbType.js";
import { handle } from "../errors.js";
import { getChannelMembers, addMember, removeMember } from "../services/channels_service.js";

export default class ChannelMembersService extends cds.ApplicationService {
  init() {
    this.on("getChannelMembers", (req) =>
      handle(req, "getChannelMembers", async () => {
        const { CHANNELID } = req.data;
        if (!CHANNELID) return req.reject(400, "Falta CHANNELID");
        return JSON.stringify(await getChannelMembers(CHANNELID, getDbType(req)));
      })
    );

    this.on("addUserToChannel", (req) =>
      handle(req, "addUserToChannel", async () => {
        const { CHANNELID, USERID, REGUSER } = req.data;
        if (!CHANNELID || !USERID || !REGUSER) return req.reject(400, "Faltan CHANNELID, USERID o REGUSER");
        return JSON.stringify(await addMember(CHANNELID, USERID, REGUSER, getDbType(req)));
      })
    );

    this.on("removeUserFromChannel", (req) =>
      handle(req, "removeUserFromChannel", async () => {
        const { CHANNELID, USERID, MODUSER } = req.data;
        if (!CHANNELID || !USERID || !MODUSER) return req.reject(400, "Faltan CHANNELID, USERID o MODUSER");
        return JSON.stringify(await removeMember(CHANNELID, USERID, MODUSER, getDbType(req)));
      })
    );
  }
}
