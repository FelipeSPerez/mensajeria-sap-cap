import Channel from "../models/mongodb/ztchannels.js";
import ChannelUser from "../models/mongodb/ztchannels_users.js";
import Message from "../models/mongodb/ztmessages.js";
import MessageStatus from "../models/mongodb/ztmessages_status.js";
import { getCosmosDB } from "../config/connectToCosmosDB.js";
import crypto from "crypto";
// Obtener todos los canales

export const getAllChannelsService = async (userID, dbType) => {
  try {
    if (!userID) throw new Error("Falta el parámetro USERID");

    // ---------------- MONGO ----------------
    if (dbType === "mongo") {
      const relations = await ChannelUser.find({
        USERID: userID,
        ACTIVED: true,
        DELETED: false,
      });

      const channelIDs = relations.map((r) => r.CHANNELID);
      if (channelIDs.length === 0) return [];

      return await Channel.find({
        CHANNELID: { $in: channelIDs },
        ACTIVED: true,
        DELETED: false,
      });
    }

    // ---------------- COSMOS ----------------
    if (dbType === "cosmos") {
      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("Cosmos DB no está inicializado.");

      const { database } = cosmos;
      const relationsContainer = database.container("ZTCHANNELS_USERS");
      const channelsContainer = database.container("ZTCHANNELS");

      // 1️⃣ Obtener todas las relaciones activas del usuario
      const { resources: relations } = await relationsContainer.items
        .query({
          query: `
            SELECT c.CHANNELID 
            FROM c 
            WHERE c.USERID = @userID AND c.ACTIVED = true AND c.DELETED = false
          `,
          parameters: [{ name: "@userID", value: userID }],
        })
        .fetchAll();

      if (!relations || relations.length === 0) return [];

      // 2️⃣ Preparar lista de CHANNELID válidos
      const channelIDs = relations.map((r) => r.CHANNELID).filter((id) => id && id.toString().trim() !== "");

      if (channelIDs.length === 0) return [];

      // 3️⃣ Construir query para obtener todos los canales activos
      // ⚠ Cosmos SQL no permite parámetros dentro de IN, se deben concatenar los valores
      const inClause = channelIDs.map((id) => `'${id}'`).join(",");

      const { resources: channels } = await channelsContainer.items
        .query({
          query: `
            SELECT * 
            FROM c 
            WHERE c.CHANNELID IN (${inClause}) 
              AND c.ACTIVED = true 
              AND c.DELETED = false
          `,
        })
        .fetchAll();
      console.log("Relations:", relations);
      console.log("ChannelIDs para IN:", channelIDs);

      return channels || [];
    }

    return [];
  } catch (error) {
    console.error("❌ Error en getAllChannelsService:", error);
    throw new Error(error.message || "Error al obtener los canales del usuario");
  }
};

//Obtener canal por ID

export const getChannelByIdService = async (id) => {
  try {
    const channel = await Channel.findOne({ CHANNELID: id, DELETED: false });
    if (!channel) throw new Error("Canal no encontrado");
    return channel;
  } catch (error) {
    console.error(" Error en getChannelByIdService:", error);
    throw error;
  }
};

// Crear canal

export const createChannelService = async (data, dbType) => {
  try {
    const { CHANNELNAME, DESCRIPTION, REGUSER } = data;

    if (!CHANNELNAME || !REGUSER) {
      throw new Error("Faltan campos obligatorios: CHANNELNAME o REGUSER");
    }

    const now = new Date();
    const REGDATE = now.toISOString().split("T")[0];
    const REGTIME = now.toTimeString().slice(0, 5);

    // ---------------------------------------
    // 🔹 1. MONGO (NO SE MODIFICA)
    // ---------------------------------------
    if (dbType === "mongo") {
      console.log("Creando Canal en Mongo");
      const newChannel = new Channel({
        CHANNELNAME,
        DESCRIPTION,
        REGUSER,
        REGDATE,
        REGTIME,
      });

      const saved = await newChannel.save();
      saved.CHANNELID = saved._id.toString();
      await saved.save();
      return saved;
    }

    // ---------------------------------------
    // 🔹 2. COSMOS DB
    // ---------------------------------------
    if (dbType === "cosmos") {
      console.log("CREANDO CANAL EN COSMOS");
      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("Cosmos DB no está inicializado.");

      const { database } = cosmos;

      const container = database.container("ZTCHANNELS");

      const newDoc = {
        id: crypto.randomUUID(), // requerido por Cosmos
        CHANNELID: crypto.randomUUID(),
        CHANNELNAME,
        DESCRIPTION: DESCRIPTION || "",
        REGUSER,
        REGDATE,
        REGTIME,
        ACTIVED: true,
        DELETED: false,
      };

      const { resource } = await container.items.create(newDoc);

      return resource;
    }

    throw new Error(`Tipo de base de datos no soportado: ${dbType}`);
  } catch (error) {
    console.error("❌ Error en createChannelService:", error);
    throw new Error(error.message);
  }
};

// Actualizar canal

export const updateChannelService = async (id, data, userId, dbType) => {
  try {
    const now = new Date();
    const MODDATE = now.toISOString().split("T")[0];
    const MODTIME = now.toTimeString().slice(0, 5);

    /* ------------------------------------------------------------------
     * 🔹 MONGO DB
     * ------------------------------------------------------------------
     */
    if (dbType === "mongo") {
      const channel = await Channel.findOne({ CHANNELID: id });
      if (!channel) throw new Error("Canal no encontrado");

      channel.CHANNELNAME = data.CHANNELNAME ?? channel.CHANNELNAME;
      channel.DESCRIPTION = data.DESCRIPTION ?? channel.DESCRIPTION;
      channel.MODUSER = userId;
      channel.MODDATE = MODDATE;
      channel.MODTIME = MODTIME;

      await channel.save();
      return { message: "Canal actualizado correctamente", channel };
    }

    /* ------------------------------------------------------------------
     * 🔹 COSMOS DB
     * ------------------------------------------------------------------
     */
    if (dbType === "cosmos") {
      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("CosmosDB no está inicializado");

      const container = cosmos.database.container("ZTCHANNELS");

      // Buscar canal
      const { resources: channels } = await container.items
        .query({
          query: "SELECT * FROM c WHERE c.CHANNELID=@id",
          parameters: [{ name: "@id", value: id }],
        })
        .fetchAll();

      if (!channels || channels.length === 0) throw new Error("Canal no encontrado");

      const channel = channels[0];

      // Actualizar valores
      channel.CHANNELNAME = data.CHANNELNAME ?? channel.CHANNELNAME;
      channel.DESCRIPTION = data.DESCRIPTION ?? channel.DESCRIPTION;
      channel.MODUSER = userId;
      channel.MODDATE = MODDATE;
      channel.MODTIME = MODTIME;

      // Guardar cambios en Cosmos
      await container.items.upsert(channel);

      return { message: "Canal actualizado correctamente (Cosmos)", channel };
    }

    /* ------------------------------------------------------------------
     * ❓ DBTYPE desconocido
     * ------------------------------------------------------------------
     */
    return { message: "DBTYPE no reconocido" };
  } catch (error) {
    console.error("Error en updateChannelService:", error);
    throw error;
  }
};

// Eliminar canal

export const deleteChannelService = async (id, userId, dbType) => {
  try {
    if (dbType === "mongo") {
      // 🔹 MongoDB (original)
      const channel = await Channel.findOne({ CHANNELID: id });
      if (!channel) throw new Error("Canal no encontrado");

      if (channel.REGUSER !== userId) {
        throw new Error("⛔ Permiso denegado: Solo el administrador del canal puede eliminarlo.");
      }

      channel.DELETED = true;
      channel.ACTIVED = false;
      channel.MODUSER = userId;
      const now = new Date();
      channel.MODDATE = now.toISOString().split("T")[0];
      channel.MODTIME = now.toTimeString().slice(0, 5);

      await channel.save();
      return { message: `Canal ${id} eliminado correctamente` };
    }

    if (dbType === "cosmos") {
      // 🔹 Cosmos DB
      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("CosmosDB no está inicializado");

      const container = cosmos.database.container("ZTCHANNELS");

      // Buscar canal
      const { resources: channels } = await container.items
        .query({
          query: "SELECT * FROM c WHERE c.CHANNELID=@id",
          parameters: [{ name: "@id", value: id }],
        })
        .fetchAll();

      if (!channels || channels.length === 0) throw new Error("Canal no encontrado");

      const channel = channels[0];

      if (channel.REGUSER !== userId) {
        throw new Error("⛔ Permiso denegado: Solo el administrador del canal puede eliminarlo.");
      }

      // Borrado lógico
      channel.DELETED = true;
      channel.ACTIVED = false;
      channel.MODUSER = userId;
      const now = new Date();
      channel.MODDATE = now.toISOString().split("T")[0];
      channel.MODTIME = now.toTimeString().slice(0, 5);

      // Actualizar en Cosmos
      await container.items.upsert(channel);

      return { message: `Canal ${id} eliminado correctamente (Cosmos)` };
    }

    return { message: "DBTYPE no reconocido" };
  } catch (error) {
    console.error("Error en deleteChannelService:", error);
    throw error;
  }
};

/**
 * 🚀 OPTIMIZADO: Obtener canales con resumen (último mensaje + conteo no leídos)
 * Evita cargar todos los mensajes en el cliente
 */
export const getChannelsSummaryService = async (userID, DBTYPE) => {
  try {
    console.log("=== getChannelsSummaryService ===");
    console.log("DBTYPE:", DBTYPE, "USERID:", userID);

    if (!userID) throw new Error("Falta el parámetro USERID");

    // ------------------------
    // 🔹 MONGO
    // ------------------------
    if (DBTYPE === "mongo") {
      const relations = await ChannelUser.find({
        USERID: userID,
        ACTIVED: true,
        DELETED: false,
      });

      const channelIDs = relations.map((r) => r.CHANNELID);
      if (channelIDs.length === 0) return [];

      const [channels, allMessages, allMemberCounts] = await Promise.all([
        Channel.find({
          CHANNELID: { $in: channelIDs },
          ACTIVED: true,
          DELETED: false,
        }).lean(),

        Message.find({
          CHANNELID: { $in: channelIDs },
          DELETED: false,
        })
          .select("MSGID CHANNELID LONGCONTENT REGDATE REGTIME REGUSER")
          .lean(),

        ChannelUser.aggregate([
          { $match: { CHANNELID: { $in: channelIDs }, ACTIVED: true, DELETED: false } },
          { $group: { _id: "$CHANNELID", count: { $sum: 1 } } },
        ]),
      ]);

      const allMsgIds = allMessages.map((m) => m.MSGID || m._id.toString());

      const readMsgIds =
        allMsgIds.length > 0
          ? await MessageStatus.find({
              MSGID: { $in: allMsgIds },
              USERID: userID,
              STATUSID: "READ",
            }).distinct("MSGID")
          : [];

      const messagesByChannel = {};
      const memberCountMap = {};

      allMessages.forEach((msg) => {
        if (!messagesByChannel[msg.CHANNELID]) messagesByChannel[msg.CHANNELID] = [];
        messagesByChannel[msg.CHANNELID].push(msg);
      });

      allMemberCounts.forEach((item) => {
        memberCountMap[item._id] = item.count;
      });

      const summaries = channels.map((channel) => {
        const channelId = channel.CHANNELID;
        const messagesInChannel = messagesByChannel[channelId] || [];

        const lastMessage = messagesInChannel.sort(
          (a, b) => new Date(`${b.REGDATE}T${b.REGTIME}`) - new Date(`${a.REGDATE}T${a.REGTIME}`)
        )[0];

        const channelMsgIds = messagesInChannel.map((m) => m.MSGID || m._id.toString());
        const unreadCount = channelMsgIds.filter((msgId) => !readMsgIds.includes(msgId)).length;

        return {
          ...channel,
          lastMessage: lastMessage
            ? {
                LONGCONTENT: lastMessage.LONGCONTENT,
                REGDATE: lastMessage.REGDATE,
                REGTIME: lastMessage.REGTIME,
                REGUSER: lastMessage.REGUSER,
              }
            : null,
          unreadCount,
          memberCount: memberCountMap[channelId] || 0,
        };
      });

      return summaries;
    }

    // ------------------------
    // 🔹 COSMOS
    // ------------------------
    if (DBTYPE === "cosmos") {
      console.log("=== COSMOS DB ===");
      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("CosmosDB no está conectado");

      const { database } = cosmos;
      const channelUserContainer = database.container("ZTCHANNELS_USERS");
      const channelContainer = database.container("ZTCHANNELS");
      const messageContainer = database.container("ZTMESSAGES");
      const messageStatusContainer = database.container("ZTMESSAGES_STATUS");

      // 1️⃣ Obtener los CHANNELID del usuario
      const { resources: relations } = await channelUserContainer.items
        .query({
          query: `SELECT c.CHANNELID FROM c WHERE c.USERID=@userID AND c.ACTIVED=true AND c.DELETED=false`,
          parameters: [{ name: "@userID", value: userID }],
        })
        .fetchAll();

      if (relations.length === 0) return [];
      const channelIDs = relations.map((r) => r.CHANNELID);

      // 2️⃣ Obtener todos los canales
      const inClause = channelIDs.map((id) => `'${id}'`).join(",");
      const { resources: channels } = await channelContainer.items
        .query({
          query: `
            SELECT *
            FROM c
            WHERE c.CHANNELID IN (${inClause})
              AND c.ACTIVED = true
              AND c.DELETED = false
          `,
        })
        .fetchAll();

      if (channels.length === 0) return [];

      // 3️⃣ Obtener todos los mensajes de esos canales
      const { resources: allMessages } = await messageContainer.items
        .query({
          query: `
            SELECT c.MSGID, c.CHANNELID, c.LONGCONTENT, c.REGDATE, c.REGTIME, c.REGUSER
            FROM c
            WHERE c.CHANNELID IN (${inClause}) AND c.DELETED=false
          `,
        })
        .fetchAll();

      // 4️⃣ Obtener mensajes leídos por el usuario
      const allMsgIds = allMessages.map((m) => m.MSGID);
      const readMsgIds =
        allMsgIds.length > 0
          ? (
              await messageStatusContainer.items
                .query({
                  query: `
                SELECT c.MSGID
                FROM c
                WHERE c.MSGID IN (${allMsgIds.map((id) => `'${id}'`).join(",")})
                  AND c.USERID=@userID
                  AND c.STATUSID='READ'
              `,
                  parameters: [{ name: "@userID", value: userID }],
                })
                .fetchAll()
            ).resources.map((r) => r.MSGID)
          : [];

      // 5️⃣ Obtener conteo de miembros por canal
      const { resources: memberCounts } = await channelUserContainer.items
        .query({
          query: `
            SELECT c.CHANNELID, COUNT(1) AS count
            FROM c
            WHERE c.CHANNELID IN (${inClause}) AND c.ACTIVED=true AND c.DELETED=false
            GROUP BY c.CHANNELID
          `,
        })
        .fetchAll();

      const memberCountMap = {};
      memberCounts.forEach((item) => {
        memberCountMap[item.CHANNELID] = item.count;
      });

      // 6️⃣ Crear mapas de mensajes
      const messagesByChannel = {};
      allMessages.forEach((msg) => {
        if (!messagesByChannel[msg.CHANNELID]) messagesByChannel[msg.CHANNELID] = [];
        messagesByChannel[msg.CHANNELID].push(msg);
      });

      // 7️⃣ Construir resumen final
      const summaries = channels.map((channel) => {
        const channelId = channel.CHANNELID;
        const messagesInChannel = messagesByChannel[channelId] || [];

        const lastMessage = messagesInChannel.sort(
          (a, b) => new Date(`${b.REGDATE}T${b.REGTIME}`) - new Date(`${a.REGDATE}T${a.REGTIME}`)
        )[0];

        const channelMsgIds = messagesInChannel.map((m) => m.MSGID);
        const unreadCount = channelMsgIds.filter((msgId) => !readMsgIds.includes(msgId)).length;

        return {
          ...channel,
          lastMessage: lastMessage
            ? {
                LONGCONTENT: lastMessage.LONGCONTENT,
                REGDATE: lastMessage.REGDATE,
                REGTIME: lastMessage.REGTIME,
                REGUSER: lastMessage.REGUSER,
              }
            : null,
          unreadCount,
          memberCount: memberCountMap[channelId] || 0,
        };
      });

      return summaries;
    }

    return [];
  } catch (error) {
    console.error("Error en getChannelsSummaryService:", error);
    throw new Error(error.message || "Error al obtener canales");
  }
};
