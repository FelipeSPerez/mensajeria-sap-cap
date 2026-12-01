import cds from "@sap/cds";
import { getDbType } from "../config/dbType.js";
import { handle } from "../errors.js";
import {
  getAllMessages,
  getChannelMessages,
  createMessage,
  updateMessage,
  deleteMessage,
  markAsRead,
  getReadReceipts,
  getSystemNotifications,
  markSystemNotificationsRead,
  sendSystemNotification,
} from "../services/messages_service.js";

export default class MessagesService extends cds.ApplicationService {
  init() {
    this.on("getAllMessages", (req) =>
      handle(req, "getAllMessages", async () => JSON.stringify(await getAllMessages(getDbType(req))))
    );

    this.on("getMessagesByChannel", (req) =>
      handle(req, "getMessagesByChannel", async () => {
        const { CHANNELID } = req.data;
        if (!CHANNELID) return req.reject(400, "Falta CHANNELID");
        return JSON.stringify(await getChannelMessages(CHANNELID, getDbType(req)));
      })
    );

    this.on("createMessage", (req) =>
      handle(req, "createMessage", async () => {
        const { ZTMESSAGE } = req.data;
        if (!ZTMESSAGE?.CHANNELID || !ZTMESSAGE?.LONGCONTENT) return req.reject(400, "Faltan CHANNELID o LONGCONTENT");
        return JSON.stringify(await createMessage({ ...ZTMESSAGE, REGUSER: req.user.id }, getDbType(req)));
      })
    );

    this.on("updateMessage", (req) =>
      handle(req, "updateMessage", async () => {
        const { MSGID, LONGCONTENT } = req.data;
        if (!MSGID || !LONGCONTENT) return req.reject(400, "Faltan MSGID o LONGCONTENT");
        return JSON.stringify(await updateMessage(MSGID, LONGCONTENT, req.user.id, getDbType(req)));
      })
    );

    this.on("deleteMessage", (req) =>
      handle(req, "deleteMessage", async () => {
        const { MSGID } = req.data;
        if (!MSGID) return req.reject(400, "Falta MSGID");
        return JSON.stringify(await deleteMessage(MSGID, req.user.id, getDbType(req)));
      })
    );

    this.on("markMessagesRead", (req) =>
      handle(req, "markMessagesRead", async () => {
        const { MSGIDS } = req.data;
        if (!MSGIDS?.length) return JSON.stringify({ count: 0 });
        return JSON.stringify(await markAsRead(MSGIDS, req.user.id, getDbType(req)));
      })
    );

    this.on("getAllView", (req) =>
      handle(req, "getAllView", async () => {
        const { MSGID } = req.data;
        if (!MSGID) return req.reject(400, "Falta MSGID");
        return JSON.stringify(await getReadReceipts(MSGID, getDbType(req)));
      })
    );

    this.on("getMensajesSistema", (req) =>
      handle(req, "getMensajesSistema", async () => {
        return JSON.stringify(await getSystemNotifications(req.user.id, getDbType(req)));
      })
    );

    this.on("markMensajesSistemaRead", (req) =>
      handle(req, "markMensajesSistemaRead", async () => {
        return JSON.stringify(await markSystemNotificationsRead(req.user.id, getDbType(req)));
      })
    );

    this.on("sendNotificacionSistema", (req) =>
      handle(req, "sendNotificacionSistema", async () => {
        const { RECEIPTS, CHANNELS, CONTENT, LINK } = req.data;
        if (!CONTENT || !LINK) return req.reject(400, "Faltan CONTENT o LINK");
        if (!RECEIPTS?.length && !CHANNELS?.length) return req.reject(400, "Faltan RECEIPTS o CHANNELS");
        return JSON.stringify(await sendSystemNotification(req.data, getDbType(req)));
      })
    );
    return super.init();
  }
}
