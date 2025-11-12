// src/services/ztmessages_status_service.js
import MessageStatus from "../models/mongodb/ztmessages_status.js";

/**
 * 🟢 Marcar mensajes como leídos (Bulk)
 */
export const markMessagesReadService = async (readReceipts) => {
  try {
    if (!readReceipts || readReceipts.length === 0) return;

    const now = new Date();
    const formattedDate = now.toISOString().split("T")[0];
    const formattedTime = now.toTimeString().slice(0, 5);

    const operations = readReceipts.map((receipt) => ({
      updateOne: {
        filter: { MSGID: receipt.MSGID, USERID: receipt.USERID },
        update: {
          $set: {
            STATUSID: "READ",
            REGDATE: formattedDate,
            REGTIME: formattedTime
          }
        },
        upsert: true 
      }
    }));

    await MessageStatus.bulkWrite(operations);
    return { success: true, count: readReceipts.length };

  } catch (error) {
    console.error("❌ Error en markMessagesReadService:", error);
    throw error;
  }
};

/**
 * 🟢 Obtener todos los status
 */
export const getAllMessageStatusService = async () => {
  try {
    const statuses = await MessageStatus.find({}).lean();
    return statuses.map(s => ({
        MSGID: s.MSGID,
        USERID: s.USERID,
        STATUSID: s.STATUSID
    }));
  } catch (error) {
    console.error("❌ Error en getAllMessageStatusService:", error);
    throw error;
  }
};