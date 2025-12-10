import cds from "@sap/cds";
import {
  createMessageService,
  getAllMessagesService,
  updateMessageService,
  deleteMessageService,
  getMessagesByChannelService,
  getMensajesSistema,
  markMensajesSistemaRead,
  sendNotificacionSistema,
} from "../services/ztmessages_service.js";
import {
  markMessagesReadService,
  getAllMessageStatusService,
  getUnreadCountByChannelService,
  getAllViewService,
} from "../services/ztmessages_status_service.js";
import { extractUserIdFromToken } from "../middlewares/auth_middleware.js";

export default class MessagesClass extends cds.ApplicationService {
  init() {
    /**
     * 🟢 Obtener todos los mensajes
     */
    this.on("getAllMessages", async (req) => {
      try {
        const dbType = (
          req.query?.DBTYPE || // MAYÚSCULAS
          req.query?.dbType || // minúsculas
          req._?.req?.query?.DBTYPE ||
          req._?.req?.query?.dbType ||
          req.data?.DBTYPE || // body
          "mongo"
        ).toLowerCase();

        const messages = await getAllMessagesService(dbType);
        return messages?.length ? messages : [];
      } catch (error) {
        console.error("❌ Error en controlador getAllMessages:", error);
        req.error(500, "Error al obtener los mensajes");
      }
    });

    /**
     * 🟢 Crear un nuevo mensaje
     * Extrae USERID del token JWT o de ZTMESSAGE.REGUSER
     */
    this.on("createMessage", async (req) => {
      try {
        const { ZTMESSAGE } = req.data;

        if (!ZTMESSAGE) {
          req.error(400, "No se envió el objeto ZTMESSAGE en el body");
          return;
        }

        let userid = extractUserIdFromToken(req);
        if (!userid && ZTMESSAGE.REGUSER) userid = ZTMESSAGE.REGUSER;
        if (!userid) {
          req.error(401, "No autenticado. Incluye el token JWT en el header Authorization");
          return;
        }

        // ✅ Obtener dbType desde query params (default mongo)
        const dbType = (req.query?.dbType || req._?.req?.query?.dbType || "mongo").toLowerCase();

        const newMessage = await createMessageService(ZTMESSAGE, userid, dbType);
        return newMessage;
      } catch (error) {
        console.error("❌ Error en controlador createMessage:", error);
        req.error(500, error.message || "Error al crear mensaje");
      }
    });

    /**
     * 🟢 Actualizar mensaje  const dbType = (req.query?.dbType || req._?.req?.query?.dbType || "mongo").toLowerCase();

     */
    this.on("updateMessage", async (req) => {
      try {
        const { MSGID, LONGCONTENT, USERID } = req.data;

        // Detectar base de datos desde query (Mongo o Cosmos)
        const dbType = (req.query?.dbType || req._?.req?.query?.dbType || "mongo").toLowerCase();

        // Validación de parámetros
        if (!MSGID || !LONGCONTENT || !USERID) {
          req.error(400, "Faltan datos: MSGID, LONGCONTENT o USERID");
          return;
        }

        // Llamar al servicio
        const updatedMessage = await updateMessageService(MSGID, LONGCONTENT, USERID, dbType);

        // Responder
        return JSON.stringify(updatedMessage);
      } catch (error) {
        console.error("❌ Error en controlador updateMessage:", error);
        req.error(500, error.message || "Error al actualizar mensaje");
      }
    });

    this.on("markMessagesRead", async (req) => {
      try {
        const { READ_RECEIPTS } = req.data;
        if (!READ_RECEIPTS || !Array.isArray(READ_RECEIPTS)) {
          req.error(400, "Se espera un array 'READ_RECEIPTS'");
          return;
        }

        const result = await markMessagesReadService(READ_RECEIPTS);
        return JSON.stringify(result);
      } catch (error) {
        console.error("❌ Error en controlador markMessagesRead:", error);
        req.error(500, error.message || "Error al marcar mensajes como leídos");
      }
    });

    this.on("getAllMessageStatus", async (req) => {
      try {
        // Leer dbType desde query params
        const DBTYPE = req.query?.DBTYPE || "mongo";

        const statuses = await getAllMessageStatusService(DBTYPE);
        return JSON.stringify(statuses);
      } catch (error) {
        console.error("❌ Error en getAllMessageStatus:", error);
        req.error(500, error.message);
      }
    });

    this.on("getAllView", async (req) => {
      try {
        // Leer dbType desde query params
        const DBTYPE = req.req.query?.DBTYPE || "mongo";
        const MSGID = req.req.query?.MSGID;

        console.log(MSGID);

        const statuses = await getAllViewService(DBTYPE, MSGID);
        return JSON.stringify(statuses);
      } catch (error) {
        console.error("❌ Error en getAllMessageStatus:", error);
        req.error(500, error.message);
      }
    });

    //Delete message
    this.on("deleteMessage", async (req) => {
      try {
        const { MSGID, USERID } = req.data;
        const dbType = (req.query?.dbType || req._?.req?.query?.dbType || "mongo").toLowerCase();

        // Validar que haya usuario
        if (!USERID) {
          req.error(400, "Falta el parámetro USERID para validar permisos");
          return;
        }

        // Llamar al servicio que elimina el mensaje
        const result = await deleteMessageService(MSGID, USERID, dbType);
        return result;
      } catch (error) {
        console.error("Error en controlador deleteMessage:", error);
        req.error(500, error.message);
      }
    });

    /**
     * 🟢 Obtener mensajes de un canal específico
     */
    this.on("getMessagesByChannel", async (req) => {
      try {
        const { CHANNELID, DBTYPE } = req.data; // dbType se pasa por body

        if (!CHANNELID) {
          req.error(400, "Falta el parámetro CHANNELID");
          return;
        }

        const messages = await getMessagesByChannelService(CHANNELID, DBTYPE);
        return JSON.stringify(messages);
      } catch (error) {
        console.error("❌ Error en getMessagesByChannel:", error);
        req.error(500, error.message);
      }
    });

    /**
     * 🟢 Obtener conteo de mensajes no leídos por canal
     */
    this.on("getUnreadCountByChannel", async (req) => {
      try {
        const { USERID, CHANNELID } = req.data;

        if (!USERID || !CHANNELID) {
          req.error(400, "Faltan parámetros: USERID y CHANNELID son requeridos");
          return;
        }

        const unreadCount = await getUnreadCountByChannelService(USERID, CHANNELID);
        return JSON.stringify({ unreadCount });
      } catch (error) {
        console.error("❌ Error en getUnreadCountByChannel:", error);
        req.error(500, error.message);
      }
    });

    this.on("getMensajesSistema", async (req) => {
      try {
        const { USERID } = req.data;

        if (!USERID) {
          req.error(400, "Faltan parámetros: USERID (requerido)");
          return;
        }

        const notificaciones = await getMensajesSistema(USERID);
        return JSON.stringify(notificaciones);
      } catch (error) {
        console.error("❌ Error en getUnreadCountByChannel:", error);
        req.error(500, error.message);
      }
    });

    this.on("markMensajesSistemaRead", async (req) => {
      try {
        const { USERID } = req.data;

        const resultado = await markMensajesSistemaRead(USERID);
        return JSON.stringify(resultado);
      } catch (error) {
        console.error("❌ Error en getUnreadCountByChannel:", error);
        req.error(500, error.message);
      }
    });

    this.on("sendNotificacionSistema", async (req) => {
      const { RECEIPTS, CHANNELS, CONTENT, LINK } = req.data;

      console.log("RECEIPTS", RECEIPTS, "CHANNELS", CHANNELS, "CONTENT", CONTENT, "LINK", LINK);

      if (!CONTENT) {
        req.error(400, "Faltan parámetros: CONTENT (requerido)");
        return;
      }

      if (!RECEIPTS && !CHANNELS) {
        req.error(400, "Faltan parámetros: RECEIPTS o CHANNELS (requerido)");
        return;
      }

      if (!LINK) {
        req.error(400, "Faltan parámetros: LINK (requerido)");
        return;
      }

      const resultado = await sendNotificacionSistema(RECEIPTS, CHANNELS, CONTENT, LINK);
      return JSON.stringify({ resultado });
    });

    return super.init();
  }
}
