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
        if (!ZTMESSAGE?.CHANNELID || !ZTMESSAGE?.LONGCONTENT || !ZTMESSAGE?.REGUSER) {
          return req.reject(400, "Faltan CHANNELID, LONGCONTENT o REGUSER");
        }
        return JSON.stringify(await createMessage(ZTMESSAGE, getDbType(req)));
      })
    );

    this.on("updateMessage", (req) =>
      handle(req, "updateMessage", async () => {
        const { MSGID, LONGCONTENT, USERID } = req.data;
        if (!MSGID || !LONGCONTENT || !USERID) return req.reject(400, "Faltan MSGID, LONGCONTENT o USERID");
        return JSON.stringify(await updateMessage(MSGID, LONGCONTENT, USERID, getDbType(req)));
      })
    );

    this.on("deleteMessage", (req) =>
      handle(req, "deleteMessage", async () => {
        const { MSGID, USERID } = req.data;
        if (!MSGID || !USERID) return req.reject(400, "Faltan MSGID o USERID");
        return JSON.stringify(await deleteMessage(MSGID, USERID, getDbType(req)));
      })
    );

    this.on("markMessagesRead", (req) =>
      handle(req, "markMessagesRead", async () => {
        const { READ_RECEIPTS } = req.data;
        if (!READ_RECEIPTS?.length) return JSON.stringify({ count: 0 });
        return JSON.stringify(await markAsRead(READ_RECEIPTS, getDbType(req)));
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
        const { USERID } = req.data;
        if (!USERID) return req.reject(400, "Falta USERID");
        return JSON.stringify(await getSystemNotifications(USERID, getDbType(req)));
      })
    );

    this.on("markMensajesSistemaRead", (req) =>
      handle(req, "markMensajesSistemaRead", async () => {
        const { USERID } = req.data;
        if (!USERID) return req.reject(400, "Falta USERID");
        return JSON.stringify(await markSystemNotificationsRead(USERID, getDbType(req)));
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
  }
}
