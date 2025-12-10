import Message from "../models/mongodb/ztmessages.js";
import MessageUser from "../models/mongodb/ztmessages_users.js";
import MessageStatus from "../models/mongodb/ztmessages_status.js";
import ChannelUser from "../models/mongodb/ztchannels_users.js";
import { socketManager } from "../socket/socketManager.js";
import { getCosmosDB } from "../config/connectToCosmosDB.js";
import crypto from "crypto";

/**
 * 🟢 Obtener todos los mensajes
 */
export const getAllMessagesService = async (dbType) => {
  try {
    // ----------------------------
    // 🔹 MongoDB (original)
    // ----------------------------
    if (dbType == "mongo") {
      console.log(dbType);
      const messages = await Message.find({});
      return messages;
    }

    // ----------------------------
    // 🔹 Cosmos DB
    // ----------------------------
    if (dbType == "cosmos") {
      console.log(dbType);
      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("No se pudo conectar a CosmosDB");

      const container = cosmos.database.container("ZTMESSAGES");

      const { resources: messages } = await container.items
        .query({
          query: `SELECT * FROM c`,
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
          `,
          parameters: [{ name: "@channelId", value: channelId }],
        })
        .fetchAll();
      messages.sort((a, b) => {
        const A = `${a.REGDATE} ${a.REGTIME}`;
        const B = `${b.REGDATE} ${b.REGTIME}`;
        return A.localeCompare(B);
      });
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
export const createMessageService = async (data, userID, dbType) => {
  try {
    const { CHANNELID, LONGCONTENT, REGUSER } = data;

    if (!CHANNELID || !LONGCONTENT || !REGUSER) {
      throw new Error("Faltan campos obligatorios: CHANNELID, LONGCONTENT o REGUSER");
    }

    if (!userID) {
      throw new Error("Falta el parámetro USERID para la relación");
    }

    const now = new Date();
    const formattedDate = now.toISOString().split("T")[0];
    const formattedTime = now.toTimeString().slice(0, 5);

    // ------------------------
    // 🔹 MONGO (NO SE TOCA)
    // ------------------------
    if (dbType === "mongo") {
      const newMessage = new Message({
        CHANNELID,
        LONGCONTENT,
        REGUSER,
        REGDATE: formattedDate,
        REGTIME: formattedTime,
      });

      const saved = await newMessage.save();
      saved.MSGID = saved._id.toString();
      await saved.save();

      const channelMembers = await ChannelUser.find({ CHANNELID });

      const relationPromises = channelMembers.map((member) =>
        new MessageUser({
          MSGID: saved._id.toString(),
          USERID: member.USERID,
        }).save()
      );

      const statusPromises = [];
      channelMembers.forEach((member) => {
        statusPromises.push(
          new MessageStatus({
            MSGID: saved._id.toString(),
            USERID: member.USERID,
            REGUSER,
            STATUSID: "SENT",
            REGDATE: formattedDate,
            REGTIME: formattedTime,
          })
        );

        if (member.USERID === REGUSER) {
          statusPromises.push(
            new MessageStatus({
              MSGID: saved._id.toString(),
              USERID: member.USERID,
              REGUSER,
              STATUSID: "READ",
              REGDATE: formattedDate,
              REGTIME: formattedTime,
            })
          );
        }
      });

      await Promise.all([...relationPromises, ...statusPromises.map((p) => p.save())]);

      return {
        _id: saved._id.toString(),
        MSGID: saved.MSGID,
        CHANNELID: saved.CHANNELID,
        REGDATE: saved.REGDATE,
        LONGCONTENT: saved.LONGCONTENT,
        REGUSER: saved.REGUSER,
        REGTIME: saved.REGTIME,
      };
    }

    // ------------------------
    // 🔹 COSMOS
    // ------------------------
    if (dbType === "cosmos") {
      console.log("=== COSMOS DB: Creando mensaje ===");

      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("CosmosDB no está inicializado");

      const { database } = cosmos;
      const messageContainer = database.container("ZTMESSAGES");
      const messageUserContainer = database.container("ZTMESSAGES_USERS");
      const statusContainer = database.container("ZTMESSAGES_STATUS");

      const msgId = crypto.randomUUID();

      // 1️⃣ Crear mensaje
      const newMsg = {
        id: msgId,
        MSGID: msgId,
        CHANNELID,
        LONGCONTENT,
        REGUSER,
        REGDATE: formattedDate,
        REGTIME: formattedTime,
        ACTIVED: true,
        DELETED: false,
      };

      const { resource: savedMsg } = await messageContainer.items.create(newMsg);

      // 2️⃣ Obtener miembros del canal
      const { resources: channelMembers } = await database
        .container("ZTCHANNELS_USERS")
        .items.query({
          query: `SELECT c.USERID FROM c WHERE c.CHANNELID=@channelID`,
          parameters: [{ name: "@channelID", value: CHANNELID }],
        })
        .fetchAll();

      // 3️⃣ Crear registros en ZTMESSAGES_USERS y ZTMESSAGES_STATUS
      const relationPromises = channelMembers.map((member) =>
        messageUserContainer.items.create({
          id: crypto.randomUUID(),
          MSGID: msgId,
          USERID: member.USERID,
        })
      );

      const statusPromises = channelMembers.flatMap((member) => {
        const arr = [];
        // SENT
        arr.push(
          statusContainer.items.create({
            id: crypto.randomUUID(),
            MSGID: msgId,
            USERID: member.USERID,
            REGUSER,
            STATUSID: "SENT",
            REGDATE: formattedDate,
            REGTIME: formattedTime,
          })
        );
        // READ si es el remitente
        if (member.USERID === REGUSER) {
          arr.push(
            statusContainer.items.create({
              id: crypto.randomUUID(),
              MSGID: msgId,
              USERID: member.USERID,
              REGUSER,
              STATUSID: "READ",
              REGDATE: formattedDate,
              REGTIME: formattedTime,
            })
          );
        }
        return arr;
      });

      await Promise.all([...relationPromises, ...statusPromises]);

      return savedMsg;
    }

    throw new Error(`Tipo de DB no soportado: ${dbType}`);
  } catch (error) {
    console.error("❌ Error en createMessageService:", error);
    throw new Error(error.message || "Error al crear mensaje");
  }
};
/**
 * Actualizar un mensaje (Edición)
 */
export const updateMessageService = async (MSGID, LONGCONTENT, USERID, dbType) => {
  try {
    if (!MSGID) throw new Error("MSGID es obligatorio");
    if (!LONGCONTENT) throw new Error("LONGCONTENT es obligatorio");
    if (!USERID) throw new Error("USERID es obligatorio");

    const now = new Date();
    const formattedDate = now.toISOString().split("T")[0];
    const formattedTime = now.toTimeString().slice(0, 5);

    // ------------------------
    // 🔹 MONGO
    // ------------------------
    if (dbType === "mongo") {
      const message = await Message.findOne({ MSGID });
      if (!message) throw new Error("Mensaje no encontrado");

      if (message.REGUSER !== USERID) {
        throw new Error("⛔ Permiso denegado: Solo el autor del mensaje puede editarlo.");
      }

      message.LONGCONTENT = LONGCONTENT;
      message.MODUSER = USERID;
      message.MODDATE = formattedDate;
      message.MODTIME = formattedTime;

      await message.save();

      return `Mensaje ${MSGID} actualizado correctamente`;
    }

    // ------------------------
    // 🔹 COSMOS
    // ------------------------
    if (dbType === "cosmos") {
      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("CosmosDB no está inicializado");

      const container = cosmos.database.container("ZTMESSAGES");

      const { resources: messages } = await container.items
        .query({
          query: "SELECT * FROM c WHERE c.MSGID=@id",
          parameters: [{ name: "@id", value: MSGID }],
        })
        .fetchAll();

      if (!messages || messages.length === 0) throw new Error("Mensaje no encontrado");

      const message = messages[0];

      if (message.REGUSER !== USERID) {
        throw new Error("⛔ Permiso denegado: Solo el autor del mensaje puede editarlo.");
      }

      message.LONGCONTENT = LONGCONTENT;
      message.MODUSER = USERID;
      message.MODDATE = formattedDate;
      message.MODTIME = formattedTime;

      await container.items.upsert(message);

      return `Mensaje ${MSGID} actualizado correctamente (Cosmos)`;
    }

    throw new Error(`DBTYPE no soportado: ${dbType}`);
  } catch (error) {
    console.error("❌ Error en updateMessageService:", error);
    throw error;
  }
};

// services/deleteMessageService.js

export const deleteMessageService = async (MSGID, USERID, dbType) => {
  try {
    if (!MSGID) throw new Error("MSGID es obligatorio");
    if (!USERID) throw new Error("USERID es obligatorio");

    const now = new Date();
    const formattedDate = now.toISOString().split("T")[0];
    const formattedTime = now.toTimeString().slice(0, 5);

    // ------------------------
    // 🔹 MONGO
    // ------------------------
    if (dbType === "mongo") {
      const message = await Message.findOne({ MSGID });
      if (!message) throw new Error("Mensaje no encontrado");

      if (message.REGUSER !== USERID) {
        throw new Error("⛔ Permiso denegado: Solo el autor del mensaje puede eliminarlo.");
      }

      message.DELETED = true;
      message.MODUSER = USERID;
      message.MODDATE = formattedDate;
      message.MODTIME = formattedTime;

      await message.save();

      return `Mensaje ${MSGID} eliminado correctamente`;
    }

    // ------------------------
    // 🔹 COSMOS
    // ------------------------
    if (dbType === "cosmos") {
      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("CosmosDB no está inicializado");

      const container = cosmos.database.container("ZTMESSAGES");

      const { resources: messages } = await container.items
        .query({
          query: "SELECT * FROM c WHERE c.MSGID=@id",
          parameters: [{ name: "@id", value: MSGID }],
        })
        .fetchAll();

      if (!messages || messages.length === 0) throw new Error("Mensaje no encontrado");

      const message = messages[0];

      if (message.REGUSER !== USERID) {
        throw new Error("⛔ Permiso denegado: Solo el autor del mensaje puede eliminarlo.");
      }

      message.DELETED = true;
      message.MODUSER = USERID;
      message.MODDATE = formattedDate;
      message.MODTIME = formattedTime;

      await container.items.upsert(message);

      return `Mensaje ${MSGID} eliminado correctamente (Cosmos)`;
    }

    throw new Error(`DBTYPE no soportado: ${dbType}`);
  } catch (error) {
    console.error("❌ Error en deleteMessageService:", error);
    throw error;
  }
};

export const getMensajesSistema = async (USERID) => {
  try {
    // 🔹 Consultas paralelas: mensajes del usuario en SISTEMA y sus IDs en ZTMESSAGES_USERS
    const [allSistemaMessages, userMessageIds] = await Promise.all([
      Message.find({ CHANNELID: "SISTEMA" }).sort({ REGDATE: 1, REGTIME: 1 }),
      MessageUser.find({ USERID, ACTIVED: true, DELETED: false }).distinct("MSGID"),
    ]);

    // 🔹 Filtrar en memoria los mensajes que pertenecen al usuario
    const notificaciones = allSistemaMessages.filter((msg) => userMessageIds.includes(msg.MSGID));

    if (notificaciones.length > 0) {
      const mensajes_ids = notificaciones.map((m) => m.MSGID);

      const notificacionesSinLeer = await MessageStatus.find({
        MSGID: { $in: mensajes_ids },
        STATUSID: "SENT",
      });
      // 🔹 Tercera consulta: obtener mensajes con estado READ
      const mensajesLeidos = await MessageStatus.find({
        MSGID: { $in: mensajes_ids },
        USERID,
        STATUSID: "READ",
      }).distinct("MSGID");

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

//====================================================================================

/**
 * Marca los mensajes del canal SISTEMA como leídos para un usuario.
 * Compatible con MongoDB y Cosmos DB.
 */
export const markMensajesSistemaRead = async (USERID, dbType = "mongo") => {
  try {
    if (!USERID) throw new Error("Falta USERID");

    const now = new Date();
    const formattedDate = now.toISOString().split("T")[0];
    const formattedTime = now.toTimeString().slice(0, 5);

    // =============================
    // 🔹 MONGO (ORIGINAL)
    // =============================
    if (dbType === "mongo") {
      const userMessageIds = await MessageUser.find({
        USERID,
        ACTIVED: true,
        DELETED: false,
      }).distinct("MSGID");

      if (!userMessageIds.length) return { success: true, dbType };

      const sistemaMessages = await Message.find({
        MSGID: { $in: userMessageIds },
        CHANNELID: "SISTEMA",
      }).distinct("MSGID");

      if (!sistemaMessages.length) return { success: true, dbType };

      const mensajesYaLeidos = await MessageStatus.find({
        MSGID: { $in: sistemaMessages },
        USERID,
        STATUSID: "READ",
      }).distinct("MSGID");

      const mensajesPorMarcar = sistemaMessages.filter((msgId) => !mensajesYaLeidos.includes(msgId));

      if (mensajesPorMarcar.length > 0) {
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

      return { success: true, dbType };
    }

    // =============================
    // 🔹 COSMOS DB
    // =============================
    if (dbType === "cosmos") {
      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("No se pudo conectar a CosmosDB");

      const db = cosmos.database;
      const msgContainer = db.container("ZTMESSAGES");
      const statusContainer = db.container("ZTMESSAGES_STATUS");
      const userMsgContainer = db.container("ZTMESSAGES_USERS");

      // 1️⃣ Obtener mensajes del usuario activos
      const { resources: userMessages } = await userMsgContainer.items
        .query({
          query: `
            SELECT c.MSGID FROM c
            WHERE c.USERID = @userId
              AND c.ACTIVED = true
              AND c.DELETED = false
          `,
          parameters: [{ name: "@userId", value: USERID }],
        })
        .fetchAll();

      if (!userMessages.length) return { success: true, dbType };

      const userMsgIds = userMessages.map((m) => m.MSGID);

      // 2️⃣ Filtrar los del canal SISTEMA
      const { resources: sistemaMessages } = await msgContainer.items
        .query({
          query: `
            SELECT c.MSGID FROM c
            WHERE c.CHANNELID = "SISTEMA"
              AND ARRAY_CONTAINS(@ids, c.MSGID)
          `,
          parameters: [{ name: "@ids", value: userMsgIds }],
        })
        .fetchAll();

      if (!sistemaMessages.length) return { success: true, dbType };

      const sistemaMsgIds = sistemaMessages.map((m) => m.MSGID);

      // 3️⃣ Verificar cuáles ya tienen STATUS READ
      const { resources: leidos } = await statusContainer.items
        .query({
          query: `
            SELECT c.MSGID FROM c
            WHERE c.USERID = @userId
              AND c.STATUSID = "READ"
              AND ARRAY_CONTAINS(@ids, c.MSGID)
          `,
          parameters: [
            { name: "@userId", value: USERID },
            { name: "@ids", value: sistemaMsgIds },
          ],
        })
        .fetchAll();

      const leidosIds = leidos.map((m) => m.MSGID);
      const porMarcar = sistemaMsgIds.filter((id) => !leidosIds.includes(id));

      // 4️⃣ Crear nuevos estados READ
      if (porMarcar.length > 0) {
        const promises = porMarcar.map((msgId) =>
          statusContainer.items.create({
            id: crypto.randomUUID(),
            MSGID: msgId,
            USERID,
            REGUSER: USERID,
            STATUSID: "READ",
            REGDATE: formattedDate,
            REGTIME: formattedTime,
          })
        );
        await Promise.all(promises);
      }

      return { success: true, dbType };
    }

    throw new Error(`Tipo de base de datos no soportado: ${dbType}`);
  } catch (error) {
    console.error("❌ Error en markMensajesSistemaRead:", error);
    throw new Error(error.message);
  }
};

//===============================================================================

export const sendNotificacionSistema = async (RECEIPTS, CHANNELS, CONTENT, LINK) => {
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
        LINK: LINK,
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
        LINK: LINK,
      });
    }

    // Process channel messages
    if (CHANNELS?.length > 0) {
      await Promise.all(
        CHANNELS.map(async (CHANNELID) => {
          const savedMessageSis = await createMessage("SISTEMA");
          const userIdsSis = await createUserRelations(savedMessageSis._id.toString(), RECEIPTS);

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
              LINK: LINK,
            },
            "message"
          );

          sendSocketNotifications(userIdsSis, {
            longcontent: CONTENT,
            chatId: "SISTEMA",
            userId: "SISTEMA",
            msgId: savedMessageSis._id,
            time: formattedTime,
            date: formattedDate,
            LINK: LINK,
          });
        })
      );
    }

    return { success: true };
  } catch (error) {
    console.error("❌ Error en sendNotificacionSistema:", error);
    throw new Error(error.message);
  }
};
