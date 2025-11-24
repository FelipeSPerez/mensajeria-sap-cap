// src/services/ztmessages_status_service.js
import MessageStatus from "../models/mongodb/ztmessages_status.js";
import Message from "../models/mongodb/ztmessages.js";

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
        upsert: false // Cambiado a false porque los registros ya deben existir desde createMessage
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

/**
 * 🟢 Contar mensajes no leídos por canal para un usuario específico
 */
export const getUnreadCountByChannelService = async (userId, channelId) => {
  try {
    if (!userId || !channelId) {
      throw new Error("Faltan parámetros: userId y channelId son requeridos");
    }

    // Obtener todos los mensajes del canal
    const channelMessages = await Message.find({
      CHANNELID: channelId,
      DELETED: false
    }).lean();

    const messageIds = channelMessages.map(m => m.MSGID || m._id.toString());

    // Contar cuántos de esos mensajes tienen status SENT (no leídos) para este usuario
    const unreadCount = await MessageStatus.countDocuments({
      MSGID: { $in: messageIds },
      USERID: userId,
      STATUSID: "SENT" // Solo los no leídos
    });

    return unreadCount;
  } catch (error) {
    console.error("❌ Error en getUnreadCountByChannelService:", error);
    throw error;
  }
};