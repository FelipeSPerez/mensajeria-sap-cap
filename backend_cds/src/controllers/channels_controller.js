import cds from "@sap/cds";
import { getDbType } from "../config/dbType.js";
import { handle } from "../errors.js";
import { getUserChannels, getChannelsSummary, createChannel, updateChannel, deleteChannel } from "../services/channels_service.js";

export default class ChannelsService extends cds.ApplicationService {
  init() {
    this.on("getAllChannels", (req) =>
      handle(req, "getAllChannels", async () => {
        const { USERID } = req.data;
        if (!USERID) return req.reject(400, "Falta USERID");
        return JSON.stringify(await getUserChannels(USERID, getDbType(req)));
      })
    );

    this.on("getChannelsSummary", (req) =>
      handle(req, "getChannelsSummary", async () => {
        const { USERID } = req.data;
        if (!USERID) return req.reject(400, "Falta USERID");
        return JSON.stringify(await getChannelsSummary(USERID, getDbType(req)));
      })
    );

    this.on("createChannel", (req) =>
      handle(req, "createChannel", async () => {
        const { ZTCHANNEL } = req.data;
        if (!ZTCHANNEL?.CHANNELNAME || !ZTCHANNEL?.REGUSER) return req.reject(400, "Faltan CHANNELNAME o REGUSER");
        return JSON.stringify(await createChannel(ZTCHANNEL, getDbType(req)));
      })
    );

    this.on("updateChannel", (req) =>
      handle(req, "updateChannel", async () => {
        const { CHANNELID, ZTCHANNEL, USERID } = req.data;
        if (!CHANNELID || !USERID) return req.reject(400, "Faltan CHANNELID o USERID");
        return JSON.stringify(await updateChannel(CHANNELID, ZTCHANNEL ?? {}, USERID, getDbType(req)));
      })
    );

    this.on("deleteChannel", (req) =>
      handle(req, "deleteChannel", async () => {
        const { CHANNELID, USERID } = req.data;
        if (!CHANNELID || !USERID) return req.reject(400, "Faltan CHANNELID o USERID");
        return JSON.stringify(await deleteChannel(CHANNELID, USERID, getDbType(req)));
      })
    );
  }
}
