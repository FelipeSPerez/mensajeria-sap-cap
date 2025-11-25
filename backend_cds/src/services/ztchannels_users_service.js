import ChannelUser from "../models/mongodb/ztchannels_users.js";
import Channel from "../models/mongodb/ztchannels.js";
/**
 * 🟢 Obtener miembros de un canal
 */
export const getChannelMembersService = async (channelID) => {
  try {
    if (!channelID) {
      throw new Error("Falta el parámetro CHANNELID");
    }

    const members = await ChannelUser.find({
      CHANNELID: channelID,
      ACTIVED: true,
      DELETED: false
    });

    // Retornar CHANNELID, USERID, REGDATE, REGTIME
    return members.map(m => ({
      CHANNELID: m.CHANNELID,
      USERID: m.USERID,
      REGDATE: m.REGDATE,
      REGTIME: m.REGTIME
    }));
  } catch (error) {
    console.error("❌ Error en getChannelMembersService:", error);
    throw new Error(error.message);
  }
};

/**
 * Agregar usuario a canal
 */
export const addUserToChannelService = async (channelID, userID, regUser) => {
  try {
    if (!channelID || !userID || !regUser) {
      throw new Error("Faltan campos obligatorios: CHANNELID, USERID o REGUSER");
    }

    // Verificar si ya existe relación
    const exists = await ChannelUser.findOne({ CHANNELID: channelID, USERID: userID });
    if (exists && !exists.DELETED) {
      throw new Error("El usuario ya pertenece a este canal");
    }

    const now = new Date();
    const REGDATE = now.toISOString().split("T")[0];
    const REGTIME = now.toTimeString().slice(0, 5);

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
  } catch (error) {
    console.error("Error en addUserToChannelService:", error);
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
