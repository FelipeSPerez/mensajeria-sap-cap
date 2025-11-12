import { createMessageService, getAllMessagesService, updateMessageService, deleteMessageService } from "../services/ztmessages_service.js";
import { markMessagesReadService, getAllMessageStatusService } from "../services/ztmessages_status_service.js";

export default (srv) => {
  /**
   * 🟢 Obtener todos los mensajes
   */
  srv.on("getAllMessages", async (req) => {
    try {
      const messages = await getAllMessagesService();
      return messages?.length ? messages : [];
    } catch (error) {
      console.error("❌ Error en controlador getAllMessages:", error);
      req.error(500, "Error al obtener mensajes desde MongoDB");
    }
  });

  /**
   * 🟢 Crear un nuevo mensaje (USERID por query param)
   * Ejemplo: POST /api/v1/createMessage?USERID=2
   */
  srv.on("createMessage", async (req) => {
    try {
      const { ZTMESSAGE } = req.data;

      // ✅ Intentar leer USERID desde query params de forma segura
      const userid =
        req?.query?.USERID ||
        req?.data?.USERID ||
        req?._queryOptions?.USERID ||
        req?.params?.USERID;

      if (!ZTMESSAGE) {
        req.error(400, "No se envió el objeto ZTMESSAGE en el body");
        return;
      }

      if (!userid) {
        req.error(400, "Falta el parámetro de query 'USERID'");
        return;
      }

      // 🔹 Pasar body + userid al servicio
      const newMessage = await createMessageService(ZTMESSAGE, userid);
      return newMessage;

    } catch (error) {
      console.error("❌ Error en controlador createMessage:", error);
      req.error(500, error.message || "Error al crear mensaje");
    }
  });

  /**
   * 🟢 Actualizar mensaje
   */
  srv.on("updateMessage", async (req) => {
    try {
      const { MSGID, LONGCONTENT, USERID } = req.data;

      if (!MSGID || !LONGCONTENT || !USERID) {
        req.error(400, "Faltan datos: MSGID, LONGCONTENT o USERID");
        return;
      }

      const updatedMessage = await updateMessageService(MSGID, LONGCONTENT, USERID);
      return JSON.stringify(updatedMessage); // Retornamos string o el objeto según prefieras

    } catch (error) {
      console.error("Error en controlador updateMessage:", error);
      req.error(500, error.message);
    }
  });

  srv.on("markMessagesRead", async (req) => {
    try {
      const { READ_RECEIPTS } = req.data;
      if (!READ_RECEIPTS || !Array.isArray(READ_RECEIPTS)) {
        req.error(400, "Se espera un array 'READ_RECEIPTS'");
        return;
      }
      // Llamamos al servicio separado
      const result = await markMessagesReadService(READ_RECEIPTS);
      return JSON.stringify(result);
    } catch (error) {
      req.error(500, error.message);
    }
  });

  srv.on("getAllMessageStatus", async (req) => {
    try {
      // Llamamos al servicio separado
      const statuses = await getAllMessageStatusService();
      return JSON.stringify(statuses);
    } catch (error) {
      req.error(500, error.message);
    }
  });

  //Delete message
  srv.on("deleteMessage", async (req) => {
    try {
      const { msgid } = req._.req.query; // leer query param
      if (!msgid) req.error(400, "Falta el query param msgid");

      const result = await deleteMessageService(msgid);
      return { message: result };
    } catch (error) {
      console.error("❌ Error en controlador deleteMessage:", error);
      req.error(500, error.message || "Error al eliminar mensaje");
    }
  });
};
