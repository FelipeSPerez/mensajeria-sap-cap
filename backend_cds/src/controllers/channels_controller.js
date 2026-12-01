import cds from "@sap/cds";
import { getDbType } from "../config/dbType.js";
import { handle } from "../errors.js";
import { getUserChannels, getChannelsSummary, createChannel, updateChannel, deleteChannel } from "../services/channels_service.js";

export default class ChannelsService extends cds.ApplicationService {
  init() {
    this.on("getAllChannels", (req) =>
      handle(req, "getAllChannels", async () => {
        return JSON.stringify(await getUserChannels(req.user.id, getDbType(req)));
      })
    );

    this.on("getChannelsSummary", (req) =>
      handle(req, "getChannelsSummary", async () => {
        return JSON.stringify(await getChannelsSummary(req.user.id, getDbType(req)));
      })
    );

    this.on("createChannel", (req) =>
      handle(req, "createChannel", async () => {
        const { ZTCHANNEL } = req.data;
        if (!ZTCHANNEL?.CHANNELNAME) return req.reject(400, "Falta CHANNELNAME");
        return JSON.stringify(await createChannel({ ...ZTCHANNEL, REGUSER: req.user.id }, getDbType(req)));
      })
    );

    this.on("updateChannel", (req) =>
      handle(req, "updateChannel", async () => {
        const { CHANNELID, ZTCHANNEL } = req.data;
        if (!CHANNELID) return req.reject(400, "Falta CHANNELID");
        return JSON.stringify(await updateChannel(CHANNELID, ZTCHANNEL ?? {}, req.user.id, getDbType(req)));
      })
    );

    this.on("deleteChannel", (req) =>
      handle(req, "deleteChannel", async () => {
        const { CHANNELID } = req.data;
        if (!CHANNELID) return req.reject(400, "Falta CHANNELID");
        return JSON.stringify(await deleteChannel(CHANNELID, req.user.id, getDbType(req)));
      })
    );
    return super.init();
  }
}
