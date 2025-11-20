import Channel from "../models/mongodb/ztchannels.js";
import ChannelUser from "../models/mongodb/ztchannels_users.js";


 // Obtener todos los canales

export const getAllChannelsService = async (userID) => {
  try {
    console.log('🔍 getAllChannelsService - buscando canales para:', userID);
    
    if (!userID) throw new Error("Falta el parámetro USERID");

    // 🔹 Buscar las relaciones del usuario
    const relations = await ChannelUser.find({
      USERID: userID,
      ACTIVED: true,
      DELETED: false
    });

    console.log(`📋 Relaciones encontradas: ${relations.length}`);

    // 🔹 Extraer IDs de los canales asociados
    const channelIDs = relations.map(r => r.CHANNELID);

    if (channelIDs.length === 0) {
      console.log('⚠️ Usuario no pertenece a ningún canal');
      return [];
    }

    // 🔹 Buscar canales activos a los que pertenece
    const channels = await Channel.find({
      CHANNELID: { $in: channelIDs },
      ACTIVED: true,
      DELETED: false
    });

    console.log(`✅ Canales encontrados: ${channels.length}`);
    return channels;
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
 
export const createChannelService = async (data) => {
  try {
    const { CHANNELNAME, DESCRIPTION, REGUSER } = data;

    if (!CHANNELNAME || !REGUSER) {
      throw new Error("Faltan campos obligatorios: CHANNELNAME o REGUSER");
    }

    const now = new Date();
    const REGDATE = now.toISOString().split("T")[0];
    const REGTIME = now.toTimeString().slice(0, 5);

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
  } catch (error) {
    console.error(" Error en createChannelService:", error);
    throw new Error(error.message);
  }
};


 // Actualizar canal

export const updateChannelService = async (id, data, userId) => {
  try {
    const channel = await Channel.findOne({ CHANNELID: id });
    if (!channel) throw new Error("Canal no encontrado");

    const now = new Date();
    const MODDATE = now.toISOString().split("T")[0];
    const MODTIME = now.toTimeString().slice(0, 5);

    channel.CHANNELNAME = data.CHANNELNAME ?? channel.CHANNELNAME;
    channel.DESCRIPTION = data.DESCRIPTION ?? channel.DESCRIPTION;
    channel.MODUSER = userId;
    channel.MODDATE = MODDATE;
    channel.MODTIME = MODTIME;

    await channel.save();
    return channel;
  } catch (error) {
    console.error(" Error en updateChannelService:", error);
    throw error;
  }
};


 // Eliminar canal 
 
export const deleteChannelService = async (id) => {
  try {
    const channel = await Channel.findOne({ CHANNELID: id });
    if (!channel) throw new Error("Canal no encontrado");

    channel.DELETED = true;
    channel.ACTIVED = false;
    await channel.save();

    return { message: `Canal ${id} eliminado correctamente` };
  } catch (error) {
    console.error("Error en deleteChannelService:", error);
    throw error;
  }
};
