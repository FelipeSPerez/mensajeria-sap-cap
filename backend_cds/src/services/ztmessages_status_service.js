// src/services/ztmessages_status_service.js
import MessageStatus from "../models/mongodb/ztmessages_status.js";
import Message from "../models/mongodb/ztmessages.js";
import ztusers from "../models/mongodb/ztusers.js";
import { getCosmosDB } from "../config/connectToCosmosDB.js";

/**
 * 🟢 Marcar mensajes como leídos (Bulk)
 * ✨ NUEVO: Crea un nuevo registro con estado READ en lugar de actualizar el existente
 * ✅ Verifica que no exista ya un registro READ antes de crear uno nuevo
 */
export const markMessagesReadService = async (readReceipts) => {
  try {
    if (!readReceipts || readReceipts.length === 0) return;

    const now = new Date();
    const formattedDate = now.toISOString().split("T")[0];
    const formattedTime = now.toTimeString().slice(0, 5);

    // 🔹 Para cada mensaje, obtener el REGUSER original
    const messageIds = readReceipts.map(r => r.MSGID);
    const messages = await Message.find({
      $or: [
        { MSGID: { $in: messageIds } },
        { _id: { $in: messageIds } }
      ]
    }).lean();

    // Crear un mapa MSGID -> REGUSER para facilitar el acceso
    const msgIdToRegUser = {};
    messages.forEach(msg => {
      const id = msg.MSGID || msg._id.toString();
      msgIdToRegUser[id] = msg.REGUSER;
    });

    // 🔹 Verificar qué mensajes ya tienen un registro READ para evitar duplicados
    const existingReadStatuses = await MessageStatus.find({
      $or: readReceipts.map(r => ({
        MSGID: r.MSGID,
        USERID: r.USERID,
        STATUSID: "READ"
      }))
    }).lean();

    // Crear un Set con las combinaciones que ya existen
    const existingReadKeys = new Set(
      existingReadStatuses.map(s => `${s.MSGID}-${s.USERID}`)
    );

    // 🔹 Filtrar solo los mensajes que NO tienen registro READ
    const receiptsToProcess = readReceipts.filter(receipt =>
      !existingReadKeys.has(`${receipt.MSGID}-${receipt.USERID}`)
    );

    if (receiptsToProcess.length === 0) {
      return { success: true, count: 0, message: "Todos los mensajes ya estaban marcados como leídos" };
    }

    // 🔹 Crear nuevos registros con estado READ solo para los que no existen
    const newStatusRecords = receiptsToProcess.map((receipt) => {
      const regUser = msgIdToRegUser[receipt.MSGID];

      return new MessageStatus({
        MSGID: receipt.MSGID,
        USERID: receipt.USERID,
        REGUSER: regUser || 'SYSTEM', // Fallback por seguridad
        STATUSID: "READ",
        REGDATE: formattedDate,
        REGTIME: formattedTime
      });
    });

    // 🔹 Guardar todos los nuevos registros en paralelo
    await Promise.all(newStatusRecords.map(record => record.save()));

    return { success: true, count: receiptsToProcess.length };

  } catch (error) {
    console.error("❌ Error en markMessagesReadService:", error);
    throw error;
  }
};

/**
 * 🟢 Obtener todos los status
 */
export const getAllMessageStatusService = async (DBTYPE = "mongo") => {
  try {
    // ===========================================================
    // 🔥 MONGO ORIGINAL - NO TOCAR
    // ===========================================================
    if (DBTYPE === "mongo") {
      const statuses = await MessageStatus.find({}).lean();
      return statuses.map(s => ({
        MSGID: s.MSGID,
        USERID: s.USERID,
        STATUSID: s.STATUSID
      }));
    }

    // ===========================================================
    // 🔥 COSMOS DB
    // ===========================================================
    if (DBTYPE === "cosmos") {
      console.log("📦 Ejecutando getAllMessageStatusService en CosmosDB…");

      const cosmos = getCosmosDB();
      const statusContainer = cosmos.container("ZTMESSAGES_STATUS");

      // Traer todos los registros
      const { resources: statuses } = await statusContainer.items
        .query({
          query: `SELECT c.MSGID, c.USERID, c.STATUSID FROM c`
        })
        .fetchAll();

      return statuses;
    }

    // ===========================================================
    // 🔥 Cualquier otro tipo → devolver vacío
    // ===========================================================
    return [];

  } catch (error) {
    console.error("❌ Error en getAllMessageStatusService:", error);
    throw error;
  }
};

export const getAllViewService = async (DBTYPE = "mongo", MSGID) => {
  try {
    // ===========================================================
    // 🔥 MONGO ORIGINAL - NO TOCAR
    // ===========================================================
    if (DBTYPE === "mongo") {
      const statuses = await MessageStatus.find({
        MSGID: MSGID,
        STATUSID: "READ"
      }).populate({
        path: "USERID",
        foreignField: "userid",
        localField: "USERID",
      }).lean();
      return statuses;
    }

    // ===========================================================
    // 🔥 COSMOS DB
    // ===========================================================
    if (DBTYPE === "cosmos") {
      console.log("📦 Ejecutando getAllMessageStatusService en CosmosDB…");

      return [];

      const cosmos = getCosmosDB();
      const statusContainer = cosmos.container("ZTMESSAGES_STATUS");

      // Traer todos los registros
      const { resources: statuses } = await statusContainer.items
        .query({
          query: `SELECT c.MSGID, c.USERID, c.STATUSID FROM c`
        })
        .fetchAll();

      return statuses;
    }

    // ===========================================================
    // 🔥 Cualquier otro tipo → devolver vacío
    // ===========================================================
    return [];

  } catch (error) {
    console.error("❌ Error en getAllView:", error);
    throw error;
  }
};

/**
 * 🟢 Contar mensajes no leídos por canal para un usuario específico
 * ✨ OPTIMIZADO: Excluye mensajes que tienen READ, contando solo los no leídos
 */
export const getUnreadCountByChannelService = async (userId, channelId) => {
  try {
    if (!userId || !channelId) {
      throw new Error("Faltan parámetros: userId y channelId son requeridos");
    }

    // 1. Obtener todos los mensajes del canal
    const channelMessages = await Message.find({
      CHANNELID: channelId,
      DELETED: false
    }).lean();

    const allMessageIds = channelMessages.map(m => m.MSGID || m._id.toString());

    if (allMessageIds.length === 0) {
      return 0;
    }

    // 2. Buscar los MSGID que tienen estado READ para este usuario
    const readStatuses = await MessageStatus.find({
      MSGID: { $in: allMessageIds },
      USERID: userId,
      STATUSID: "READ"
    }).distinct('MSGID');

    // 3. Contar mensajes que NO están en la lista de leídos
    const unreadCount = allMessageIds.filter(msgId => !readStatuses.includes(msgId)).length;

    return unreadCount;
  } catch (error) {
    console.error("❌ Error en getUnreadCountByChannelService:", error);
    throw error;
  }
};