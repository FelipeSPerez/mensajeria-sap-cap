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
import crypto from "crypto";

export const markMessagesReadService = async (readReceipts, dbType = "mongo") => {
  try {
    if (!readReceipts || readReceipts.length === 0)
      return { success: true, count: 0, message: "Sin mensajes a procesar" };

    const now = new Date();
    const formattedDate = now.toISOString().split("T")[0];
    const formattedTime = now.toTimeString().slice(0, 5);

    // ==================================================
    // 🔍 Detección automática del tipo de DB
    // ==================================================
    const firstMsgId = readReceipts[0]?.MSGID;
    if (dbType === "mongo" && typeof firstMsgId === "string" && firstMsgId.includes("-")) {
      dbType = "cosmos";
    }

    // ==================================================
    // 🔹 MONGODB
    // ==================================================
    if (dbType === "mongo") {
      const messageIds = readReceipts.map((r) => r.MSGID);

      // Buscar mensajes en Mongo (usa MSGID o _id)
      const messages = await Message.find({
        $or: [{ MSGID: { $in: messageIds } }, { _id: { $in: messageIds } }],
      }).lean();

      // Crear mapa MSGID -> REGUSER
      const msgIdToRegUser = {};
      messages.forEach((msg) => {
        const id = msg.MSGID || msg._id.toString();
        msgIdToRegUser[id] = msg.REGUSER;
      });

      // Buscar los READ existentes
      const existingStatuses = await MessageStatus.find({
        $or: readReceipts.map((r) => ({
          MSGID: r.MSGID,
          USERID: r.USERID,
          STATUSID: "READ",
        })),
      }).lean();

      const existingKeys = new Set(existingStatuses.map((s) => `${s.MSGID}-${s.USERID}`));

      // Filtrar solo los nuevos
      const toInsert = readReceipts.filter((r) => !existingKeys.has(`${r.MSGID}-${r.USERID}`));

      if (toInsert.length === 0) {
        return {
          success: true,
          count: 0,
          message: "Todos los mensajes ya estaban marcados como leídos",
          dbType,
        };
      }

      // Insertar nuevos registros
      const newStatusRecords = toInsert.map((r) => {
        const regUser = msgIdToRegUser[r.MSGID];
        return new MessageStatus({
          MSGID: r.MSGID,
          USERID: r.USERID,
          REGUSER: regUser || "SYSTEM",
          STATUSID: "READ",
          REGDATE: formattedDate,
          REGTIME: formattedTime,
        });
      });

      await Promise.all(newStatusRecords.map((r) => r.save()));

      return { success: true, count: newStatusRecords.length, dbType };
    }

    // ==================================================
    // 🔹 COSMOS DB
    // ==================================================
    if (dbType === "cosmos") {
      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("No se pudo conectar a CosmosDB");

      const db = cosmos.database;
      const msgContainer = db.container("ZTMESSAGES");
      const statusContainer = db.container("ZTMESSAGES_STATUS");

      // Obtener los REGUSER de los mensajes
      const messageIds = readReceipts.map((r) => r.MSGID);
      const { resources: messages } = await msgContainer.items
        .query({
          query: `
            SELECT c.MSGID, c.REGUSER
            FROM c
            WHERE ARRAY_CONTAINS(@ids, c.MSGID)
          `,
          parameters: [{ name: "@ids", value: messageIds }],
        })
        .fetchAll();

      const msgIdToRegUser = {};
      messages.forEach((m) => {
        msgIdToRegUser[m.MSGID] = m.REGUSER;
      });

      // Obtener los que ya están READ
      const { resources: existingStatuses } = await statusContainer.items
        .query({
          query: `
            SELECT c.MSGID, c.USERID
            FROM c
            WHERE c.STATUSID = "READ"
              AND ARRAY_CONTAINS(@ids, c.MSGID)
          `,
          parameters: [{ name: "@ids", value: messageIds }],
        })
        .fetchAll();

      const existingKeys = new Set(existingStatuses.map((s) => `${s.MSGID}-${s.USERID}`));

      // Filtrar los nuevos
      const toInsert = readReceipts.filter((r) => !existingKeys.has(`${r.MSGID}-${r.USERID}`));

      if (toInsert.length === 0) {
        return {
          success: true,
          count: 0,
          message: "Todos los mensajes ya estaban marcados como leídos",
          dbType,
        };
      }

      // Crear en Cosmos
      const inserts = toInsert.map((r) =>
        statusContainer.items.create({
          id: crypto.randomUUID(),
          MSGID: r.MSGID,
          USERID: r.USERID,
          REGUSER: msgIdToRegUser[r.MSGID] || "SYSTEM",
          STATUSID: "READ",
          REGDATE: formattedDate,
          REGTIME: formattedTime,
        })
      );

      await Promise.all(inserts);

      return { success: true, count: inserts.length, dbType };
    }

    throw new Error(`Tipo de base de datos no soportado: ${dbType}`);
  } catch (error) {
    console.error("❌ Error en markMessagesReadService:", error);
    throw new Error(error.message);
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
      return statuses.map((s) => ({
        MSGID: s.MSGID,
        USERID: s.USERID,
        STATUSID: s.STATUSID,
      }));
    }

    // ===========================================================
    // 🔥 COSMOS DB
    // ===========================================================
    if (DBTYPE === "cosmos") {
      console.log("📦 Ejecutando getAllMessageStatusService en CosmosDB…");

      const cosmos = getCosmosDB();
      const db = cosmos.database;
      const statusContainer = db.container("ZTMESSAGES_STATUS");

      // Traer todos los registros
      const { resources: statuses } = await statusContainer.items
        .query({
          query: `SELECT c.MSGID, c.USERID, c.STATUSID FROM c`,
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
        STATUSID: "READ",
      })
        // .populate({
        //   path: "USERID",
        //   foreignField: "userid",
        //   localField: "USERID",
        // })
        .lean();
      return statuses;
    }

    // ===========================================================
    // 🔥 COSMOS DB
    // ===========================================================
    if (DBTYPE === "cosmos") {
      console.log("📦 Ejecutando getAllMessageStatusService en CosmosDB…");

      const cosmos = getCosmosDB();
      const db = cosmos.database;
      const statusContainer = db.container("ZTMESSAGES_STATUS");

      // Traer todos los registros
      const { resources: statuses } = await statusContainer.items
        .query({
          query: `SELECT c.MSGID, c.USERID, c.STATUSID FROM c WHERE c.STATUSID = "READ AND c.MSGID = @ID"`,
          parameters: [{ name: "@ID", value: MSGID }],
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
      DELETED: false,
    }).lean();

    const allMessageIds = channelMessages.map((m) => m.MSGID || m._id.toString());

    if (allMessageIds.length === 0) {
      return 0;
    }

    // 2. Buscar los MSGID que tienen estado READ para este usuario
    const readStatuses = await MessageStatus.find({
      MSGID: { $in: allMessageIds },
      USERID: userId,
      STATUSID: "READ",
    }).distinct("MSGID");

    // 3. Contar mensajes que NO están en la lista de leídos
    const unreadCount = allMessageIds.filter((msgId) => !readStatuses.includes(msgId)).length;

    return unreadCount;
  } catch (error) {
    console.error("❌ Error en getUnreadCountByChannelService:", error);
    throw error;
  }
};
