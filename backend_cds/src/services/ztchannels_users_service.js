import ChannelUser from "../models/mongodb/ztchannels_users.js";
import Channel from "../models/mongodb/ztchannels.js";
import { getCosmosDB } from "../config/connectToCosmosDB.js";
/**
 * 🟢 Obtener miembros de un canal
 */
export const getChannelMembersService = async (channelID, dbType ) => {
  try {
    if (!channelID) {
      throw new Error("Falta el parámetro CHANNELID");
    }

    // ----------------------------
    // 🔹 MongoDB (original)
    // ----------------------------
    if (dbType === "mongo") {
      const members = await ChannelUser.find({
        CHANNELID: channelID,
        ACTIVED: true,
        DELETED: false
      });

      return members.map(m => ({
        CHANNELID: m.CHANNELID,
        USERID: m.USERID,
        REGDATE: m.REGDATE,
        REGTIME: m.REGTIME
      }));
    }

    // ----------------------------
    // 🔹 Cosmos DB
    // ----------------------------
    if (dbType === "cosmos") {
      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("No se pudo conectar a CosmosDB");

      const container = cosmos.database.container("ZTCHANNELS_USERS");

      // Ejecutamos la query directamente filtrando por CHANNELID, ACTIVED y DELETED
      const { resources: members } = await container.items
        .query({
          query: `
            SELECT c.CHANNELID, c.USERID, c.REGDATE, c.REGTIME
            FROM c
            WHERE c.CHANNELID = @channelID
              AND c.ACTIVED = true
              AND c.DELETED = false
          `,
          parameters: [{ name: "@channelID", value: channelID }]
        })
        .fetchAll();

      // Retornamos tal cual como en Mongo
      return members.map(m => ({
        CHANNELID: m.CHANNELID,
        USERID: m.USERID,
        REGDATE: m.REGDATE,
        REGTIME: m.REGTIME
      }));
    }

    // ----------------------------
    // 🔹 Si dbType inválido
    // ----------------------------
    return [];
  } catch (error) {
    console.error("❌ Error en getChannelMembersService:", error);
    throw new Error(error.message || "Error al obtener miembros del canal");
  }
};

/**
 * Agregar usuario a canal
 */
export const addUserToChannelService = async (channelID, userID, regUser, dbType = "mongo") => {
  try {
    if (!channelID || !userID || !regUser) {
      throw new Error("Faltan campos obligatorios: CHANNELID, USERID o REGUSER");
    }

    const now = new Date();
    const REGDATE = now.toISOString().split("T")[0];
    const REGTIME = now.toTimeString().slice(0, 5);

    // -----------------------
    // 🔹 MONGO (NO TOCAR)
    // -----------------------
    if (dbType === "mongo") {
      // Verificar si ya existe relación
      const exists = await ChannelUser.findOne({ CHANNELID: channelID, USERID: userID });
      if (exists && !exists.DELETED) {
        throw new Error("El usuario ya pertenece a este canal");
      }

      if (exists && exists.DELETED) {
        // Reactivar relación
        exists.DELETED = false;
        exists.ACTIVED = true;
        exists.MODUSER = regUser;
        exists.MODDATE = REGDATE;
        exists.MODTIME = REGTIME;
        await exists.save();
        return { message: "Usuario reactivado en el canal" };
      }

      // Crear nueva relación
      const newRelation = new ChannelUser({
        CHANNELID: channelID,
        USERID: userID,
        REGUSER: regUser,
        REGDATE,
        REGTIME
      });

      await newRelation.save();
      return { message: "Usuario agregado correctamente al canal" };
    }

    // -----------------------
    // 🔹 COSMOS DB
    // -----------------------
    if (dbType === "cosmos") {
      const cosmos = getCosmosDB();
      if (!cosmos) throw new Error("Cosmos DB no está inicializado.");

      const container = cosmos.database.container("ZTCHANNELS_USERS");

      // Verificar si ya existe
      const { resources: existingRelations } = await container.items
        .query({
          query: `SELECT * FROM c WHERE c.CHANNELID=@channelID AND c.USERID=@userID`,
          parameters: [
            { name: "@channelID", value: channelID },
            { name: "@userID", value: userID }
          ]
        })
        .fetchAll();

      const exists = existingRelations[0];

      if (exists && !exists.DELETED) {
        throw new Error("El usuario ya pertenece a este canal");
      }

      if (exists && exists.DELETED) {
        // Reactivar relación
        exists.DELETED = false;
        exists.ACTIVED = true;
        exists.MODUSER = regUser;
        exists.MODDATE = REGDATE;
        exists.MODTIME = REGTIME;

        const { resource } = await container.item(exists.id, exists.id).replace(exists);
        return { message: "Usuario reactivado en el canal" };
      }

      // Crear nueva relación
      const newRelation = {
        id: crypto.randomUUID(), // requerido por Cosmos
        CHANNELID: channelID,
        USERID: userID,
        REGUSER: regUser,
        REGDATE,
        REGTIME,
        ACTIVED: true,
        DELETED: false
      };

      const { resource } = await container.items.create(newRelation);
      return { message: "Usuario agregado correctamente al canal" };
    }

    throw new Error(`Tipo de base de datos no soportado: ${dbType}`);

  } catch (error) {
    console.error("❌ Error en addUserToChannelService:", error);
    throw new Error(error.message);
  }
};

  //Eliminar usuario del canal 
 
export const removeUserFromChannelService = async (channelID, userID, modUser) => {
  try {
    if (!channelID || !userID || !modUser) {
      throw new Error("Faltan campos obligatorios: CHANNELID, USERID o MODUSER");
    }

    // 🔒 VALIDACIÓN DE PERMISOS 🔒
    
    // 1. Buscar el canal para saber quién es el dueño (REGUSER)
    const channel = await Channel.findOne({ CHANNELID: channelID });
    if (!channel) throw new Error("Canal no encontrado");

    // 2. Definir reglas:
    // - Caso A: El usuario se sale él mismo (modUser === userID) -> PERMITIDO
    // - Caso B: El dueño del canal expulsa a alguien (modUser === channel.REGUSER) -> PERMITIDO
    const isSelfLeaving = modUser === userID;
    const isAdminKicking = modUser === channel.REGUSER;

    if (!isSelfLeaving && !isAdminKicking) {
        // Si intenta borrar a otro y NO es el dueño, error.
        throw new Error("⛔ No tienes permisos para eliminar a este usuario.");
    }

    // --- Proceder con la eliminación (Lógica existente) ---
    const relation = await ChannelUser.findOne({ CHANNELID: channelID, USERID: userID });

    if (!relation) {
      throw new Error("Relación usuario-canal no encontrada");
    }

    const now = new Date();
    relation.ACTIVED = false;
    relation.DELETED = true;
    relation.MODUSER = modUser;
    relation.MODDATE = now.toISOString().split("T")[0];
    relation.MODTIME = now.toTimeString().slice(0, 5);
    await relation.save();

    return { message: "Usuario eliminado del canal correctamente" };
  } catch (error) {
    console.error(" Error en removeUserFromChannelService:", error);
    throw new Error(error.message);
  }
};
