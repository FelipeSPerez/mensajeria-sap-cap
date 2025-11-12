import Message from "../models/mongodb/ztmessages.js";
import MessageUser from "../models/mongodb/ztmessages_users.js";

/**
 * 🟢 Obtener todos los mensajes
 */
export const getAllMessagesService = async () => {
  try {
    const messages = await Message.find({});
    return messages.map((m) => ({
      _id: m._id?.toString(),
      MSGID: m.MSGID,
      CHANNELID: m.CHANNELID,
      REGDATE: m.REGDATE,
      LONGCONTENT: m.LONGCONTENT,
      REGUSER: m.REGUSER,
      REGTIME: m.REGTIME,
    }));
  } catch (error) {
    console.error("❌ Error en servicio (getAllMessages):", error);
    throw new Error("Error al obtener los mensajes desde MongoDB");
  }
};

/**
 * 🟢 Crear mensaje y guardar relación en ZTMESSAGES_USERS
 */
export const createMessageService = async (data, userID) => {
  try {
    const { CHANNELID, LONGCONTENT, REGUSER } = data;

    if (!CHANNELID || !LONGCONTENT || !REGUSER) {
      throw new Error("Faltan campos obligatorios: CHANNELID, LONGCONTENT o REGUSER");
    }

    if (!userID) {
      throw new Error("Falta el parámetro USERID para la relación");
    }

    // 🔹 Generar fecha y hora actuales automáticamente
    const now = new Date();
    const formattedDate = now.toISOString().split("T")[0];
    const formattedTime = now.toTimeString().slice(0, 5);

    // 🔹 Crear el mensaje
    const newMessage = new Message({
      CHANNELID,
      LONGCONTENT,
      REGUSER,
      REGDATE: formattedDate,
      REGTIME: formattedTime,
    });

    const saved = await newMessage.save();

    // 🔹 Actualizar MSGID con el _id generado
    saved.MSGID = saved._id.toString();
    await saved.save();

    // 🔹 Crear relación en ZTMESSAGES_USERS
    const relation = new MessageUser({
      MSGID: saved._id.toString(),
      USERID: userID,
    });
    await relation.save();

    console.log(`✅ Relación creada en ZTMESSAGES_USERS → MSGID: ${saved._id}, USERID: ${userID}`);

    // 🔹 Devolver el mensaje creado
    return {
      _id: saved._id.toString(),
      MSGID: saved.MSGID,
      CHANNELID: saved.CHANNELID,
      REGDATE: saved.REGDATE,
      LONGCONTENT: saved.LONGCONTENT,
      REGUSER: saved.REGUSER,
      REGTIME: saved.REGTIME,
    };
  } catch (error) {
    console.error("❌ Error en servicio (createMessage):", error);
    throw new Error(error.message || "Error al crear mensaje en MongoDB");
  }
};
