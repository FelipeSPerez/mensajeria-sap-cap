import { createMessageService, getAllMessagesService, updateMessageService } from "../services/ztmessages_service.js";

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
};
