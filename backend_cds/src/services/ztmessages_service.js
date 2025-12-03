import Message from "../models/mongodb/ztmessages.js";
import MessageUser from "../models/mongodb/ztmessages_users.js";
import MessageStatus from "../models/mongodb/ztmessages_status.js";
import ChannelUser from "../models/mongodb/ztchannels_users.js";
import { socketManager } from "../socket/socketManager.js";
import { getCosmosDB } from "../config/connectToCosmosDB.js";
/**
 * 🟢 Obtener todos los mensajes
 */
export const getAllMessagesService = async (dbType = "mongo") => {
  try {
    // ----------------------------
    // 🔹 MongoDB (original)
    // ----------------------------
    if (dbType === "mongo") {
      const messages = await Message.find({});
      return messages;
    }

    // ----------------------------
    // 🔹 Cosmos DB
    // ----------------------------
    if (dbType === "cosmos") {
      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("No se pudo conectar a CosmosDB");

      const container = cosmos.database.container("ZTMESSAGES");

      const { resources: messages } = await container.items
        .query({
          query: `SELECT * FROM c`
        })
        .fetchAll();

      return messages;
    }

    // ----------------------------
    // 🔹 dbType inválido → devolver vacío
    // ----------------------------
    return [];
  } catch (error) {
    console.error("❌ Error en getAllMessagesService:", error);
    throw new Error(error.message || "Error al obtener los mensajes");
  }
};

/**
 * 🟢 Obtener mensajes de un canal específico
 */
export const getMessagesByChannelService = async (channelId, dbType = "mongo") => {
  try {
    if (!channelId) {
      throw new Error("Falta el parámetro CHANNELID");
    }

    // ----------------------------
    // 🔹 MongoDB (original)
    // ----------------------------
    if (dbType === "mongo") {
      const messages = await Message.find({
        CHANNELID: channelId,
        DELETED: false
      }).sort({ REGDATE: 1, REGTIME: 1 }); // Orden cronológico

      return messages;
    }

    // ----------------------------
    // 🔹 Cosmos DB
    // ----------------------------
    if (dbType === "cosmos") {
      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("No se pudo conectar a CosmosDB");

      const container = cosmos.database.container("ZTMESSAGES");

      const { resources: messages } = await container.items
        .query({
          query: `
            SELECT *
            FROM c
            WHERE c.CHANNELID = @channelId
              AND c.DELETED = false
            ORDER BY c.REGDATE ASC, c.REGTIME ASC
          `,
          parameters: [{ name: "@channelId", value: channelId }]
        })
        .fetchAll();

      return messages;
    }

    // ----------------------------
    // 🔹 Si dbType inválido
    // ----------------------------
    return [];
  } catch (error) {
    console.error(`❌ Error en getMessagesByChannelService: ${error.message}`);
    throw new Error(error.message || "Error al obtener mensajes del canal");
  }
};

/**
 * 🟢 Crear mensaje y guardar relación en ZTMESSAGES_USERS + ZTMESSAGES_STATUS para todos los miembros del canal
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

    // 🔹 Obtener todos los miembros activos del canal
    const channelMembers = await ChannelUser.find({
      CHANNELID,
      ACTIVED: true,
      DELETED: false,
    });

    // 🔹 Crear registros en ZTMESSAGES_USERS y ZTMESSAGES_STATUS para cada miembro
    const relationPromises = channelMembers.map((member) => {
      return new MessageUser({
        MSGID: saved._id.toString(),
        USERID: member.USERID,
        ACTIVED: true,
        DELETED: false,
      }).save();
    });

    // 🔹 Crear registros de estado en ZTMESSAGES_STATUS
    const statusPromises = [];

    channelMembers.forEach((member) => {
      // Todos los miembros reciben un registro SENT
      statusPromises.push(
        new MessageStatus({
          MSGID: saved._id.toString(),
          USERID: member.USERID,
          REGUSER: REGUSER,
          STATUSID: "SENT",
          REGDATE: formattedDate,
          REGTIME: formattedTime,
        }).save()
      );

      // Si el usuario es el remitente, también crear un registro READ
      if (member.USERID === REGUSER) {
        statusPromises.push(
          new MessageStatus({
            MSGID: saved._id.toString(),
            USERID: member.USERID,
            REGUSER: REGUSER,
            STATUSID: "READ",
            REGDATE: formattedDate,
            REGTIME: formattedTime,
          }).save()
        );
      }
    });

    await Promise.all([...relationPromises, ...statusPromises]);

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

/**
 * Actualizar un mensaje (Edición)
 */
export const updateMessageService = async (msgId, newContent, userId) => {
  try {
    const message = await Message.findOne({ MSGID: msgId });

    if (!message) {
      throw new Error("Mensaje no encontrado");
    }

    // Validar que solo el dueño pueda editar
    if (message.REGUSER !== userId) {
      throw new Error("No tienes permiso para editar este mensaje");
    }

    // Generar fecha/hora actual
    const now = new Date();
    const formattedDate = now.toISOString().split("T")[0];
    const formattedTime = now.toTimeString().slice(0, 5);

    // Actualizar campos
    message.LONGCONTENT = newContent;
    message.MODUSER = userId;
    message.MODDATE = formattedDate;
    message.MODTIME = formattedTime;

    await message.save();

    return message;
  } catch (error) {
    console.error("Error en updateMessageService:", error);
    throw error;
  }
};

export const deleteMessageService = async (msgid) => {
  try {
    const message = await Message.findOne({ MSGID: msgid });

    if (!message) {
      throw new Error("Mensaje no encontrado");
    }

    // Fecha/hora actual
    const now = new Date();
    const formattedDate = now.toISOString().split("T")[0];
    const formattedTime = now.toTimeString().slice(0, 5);

    // Actualizar contenido del mensaje
    message.LONGCONTENT = "Este mensaje fue eliminado";
    message.DELETED = false; // modificar luego porque si pongo true no aparece en la consulta principal
    message.MODDATE = formattedDate;
    message.MODTIME = formattedTime;

    await message.save();

    // Actualizar relaciones también (borrado lógico)
    await MessageUser.updateMany({ MSGID: msgid }, { $set: { DELETED: true } });

    return {
      success: true,
      msgid,
      message: "Mensaje marcado como eliminado",
    };
  } catch (error) {
    console.error("❌ Error en deleteMessageService:", error);
    throw new Error(error.message);
  }
};

export const getMensajesSistema = async (USERID) => {
  try {
    // 🔹 Consultas paralelas: mensajes del usuario en SISTEMA y sus IDs en ZTMESSAGES_USERS
    const [allSistemaMessages, userMessageIds] = await Promise.all([
      Message.find({ CHANNELID: "SISTEMA" }).sort({ REGDATE: 1, REGTIME: 1 }),
      MessageUser.find({ USERID, ACTIVED: true, DELETED: false }).distinct('MSGID')
    ]);

    // 🔹 Filtrar en memoria los mensajes que pertenecen al usuario
    const notificaciones = allSistemaMessages.filter(msg => 
      userMessageIds.includes(msg.MSGID)
    );

    if (notificaciones.length > 0) {
      const mensajes_ids = notificaciones.map((m) => m.MSGID);

      const notificacionesSinLeer = await MessageStatus.find({
        MSGID: { $in: mensajes_ids },
        STATUSID: "SENT"
      });
      // 🔹 Tercera consulta: obtener mensajes con estado READ
      const mensajesLeidos = await MessageStatus.find({ 
        MSGID: { $in: mensajes_ids }, 
        USERID,
        STATUSID: "READ" 
      }).distinct('MSGID');

      // 🔹 Calcular sin leer: total - leídos
      const sinLeer = mensajes_ids.length - mensajesLeidos.length;

      return {
        success: true,
        notificaciones,
        sinLeer,
        ultimoMensaje: notificaciones.at(-1),
      };
    } else {
      return {
        success: true,
        notificaciones: [],
        sinLeer: 0,
        ultimoMensaje: null,
      };
    }
  } catch (error) {
    console.error("❌ Error en getMensajesSistema:", error);
    throw new Error(error.message);
  }
};

export const markMensajesSistemaRead = async (USERID) => {
  try {
    // 🔹 Obtener IDs de mensajes del usuario en canal SISTEMA
    const userMessageIds = await MessageUser.find({ 
      USERID, 
      ACTIVED: true, 
      DELETED: false 
    }).distinct('MSGID');

    if (userMessageIds.length > 0) {
      // 🔹 Filtrar solo mensajes del canal SISTEMA
      const sistemaMessages = await Message.find({
        MSGID: { $in: userMessageIds },
        CHANNELID: "SISTEMA"
      }).distinct('MSGID');

      if (sistemaMessages.length > 0) {
        // 🔹 Verificar cuáles ya tienen estado READ
        const mensajesYaLeidos = await MessageStatus.find({
          MSGID: { $in: sistemaMessages },
          USERID,
          STATUSID: "READ"
        }).distinct('MSGID');

        // 🔹 Crear registros READ solo para los que aún no tienen
        const mensajesPorMarcar = sistemaMessages.filter(
          msgId => !mensajesYaLeidos.includes(msgId)
        );

        if (mensajesPorMarcar.length > 0) {
          const now = new Date();
          const formattedDate = now.toISOString().split("T")[0];
          const formattedTime = now.toTimeString().slice(0, 5);

          const statusPromises = mensajesPorMarcar.map((msgId) =>
            new MessageStatus({
              MSGID: msgId,
              USERID,
              REGUSER: USERID,
              STATUSID: "READ",
              REGDATE: formattedDate,
              REGTIME: formattedTime,
            }).save()
          );

          await Promise.all(statusPromises);
        }
      }
    }

    return {
      success: true,
    };
  } catch (error) {
    console.error("❌ Error en markMensajesSistemaRead:", error);
    throw new Error(error.message);
  }
};

export const sendNotificacionSistema = async (RECEIPTS, CHANNELS, CONTENT) => {
  try {
    const now = new Date();
    const formattedDate = now.toISOString().split("T")[0];
    const formattedTime = now.toTimeString().slice(0, 5);

    // Helper function to create and save a message
    const createMessage = async (targetId, type = "USER") => {
      const newMessage = new Message({
        CHANNELID: type === "USER" ? "SISTEMA" : targetId,
        LONGCONTENT: CONTENT,
        REGUSER: "SISTEMA",
        REGDATE: formattedDate,
        REGTIME: formattedTime,
      });

      const saved = await newMessage.save();
      saved.MSGID = saved._id.toString();
      await saved.save();
      return saved;
    };

    // Helper function to create user relations and status
    const createUserRelations = async (messageId, userIds) => {
      const relationPromises = userIds.map((userId) =>
        new MessageUser({
          MSGID: messageId,
          USERID: userId,
          ACTIVED: true,
          DELETED: false,
        }).save()
      );

      const statusPromises = userIds.map((userId) =>
        new MessageStatus({
          MSGID: messageId,
          USERID: userId,
          REGUSER: "SISTEMA",
          STATUSID: "SENT",
          REGDATE: formattedDate,
          REGTIME: formattedTime,
        }).save()
      );

      await Promise.all([...relationPromises, ...statusPromises]);
      return userIds;
    };

    // Helper function to send socket notifications
    const sendSocketNotifications = (userIds, messageData, eventType = "nueva_notificacion_sistema") => {
      userIds.forEach((userId) => {
        socketManager.sendToUser(userId, eventType, messageData);
      });
    };

    // Process direct receipts
    if (RECEIPTS?.length > 0) {
      const savedMessage = await createMessage("SISTEMA");
      const userIds = await createUserRelations(savedMessage._id.toString(), RECEIPTS);

      sendSocketNotifications(userIds, {
        longcontent: CONTENT,
        chatId: "SISTEMA",
        userId: "SISTEMA",
        msgId: savedMessage._id,
        time: formattedTime,
        date: formattedDate,
      });
    }

    // Process channel messages
    if (CHANNELS?.length > 0) {
      await Promise.all(
        CHANNELS.map(async (CHANNELID) => {
          const savedMessage = await createMessage(CHANNELID, "CHANNEL");
          const channelMembers = await ChannelUser.find({
            CHANNELID,
            ACTIVED: true,
            DELETED: false,
          });

          const userIds = channelMembers.map((member) => member.USERID);
          await createUserRelations(savedMessage._id.toString(), userIds);

          sendSocketNotifications(
            userIds,
            {
              longcontent: CONTENT,
              chatId: CHANNELID,
              userId: "SISTEMA",
              msgId: savedMessage._id,
              time: formattedTime,
              date: formattedDate,
            },
            "message"
          );
        })
      );
    }

    return { success: true };
  } catch (error) {
    console.error("❌ Error en sendNotificacionSistema:", error);
    throw new Error(error.message);
  }
};
