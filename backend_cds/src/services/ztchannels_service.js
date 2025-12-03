import Channel from "../models/mongodb/ztchannels.js";
import ChannelUser from "../models/mongodb/ztchannels_users.js";
import Message from "../models/mongodb/ztmessages.js";
import MessageStatus from "../models/mongodb/ztmessages_status.js";


 // Obtener todos los canales

export const getAllChannelsService = async (userID) => {
  try {
    if (!userID) throw new Error("Falta el parámetro USERID");

    // 🔹 Buscar las relaciones del usuario
    const relations = await ChannelUser.find({
      USERID: userID,
      ACTIVED: true,
      DELETED: false
    });

    // 🔹 Extraer IDs de los canales asociados
    const channelIDs = relations.map(r => r.CHANNELID);

    if (channelIDs.length === 0) {
      return [];
    }

    // 🔹 Buscar canales activos a los que pertenece
    const channels = await Channel.find({
      CHANNELID: { $in: channelIDs },
      ACTIVED: true,
      DELETED: false
    });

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
 
export const deleteChannelService = async (id, userId) => { // <-- Recibe userId
  try {
    const channel = await Channel.findOne({ CHANNELID: id });
    if (!channel) throw new Error("Canal no encontrado");

    // 🔒 VALIDACIÓN DE SEGURIDAD 🔒
    // Si el usuario actual NO es el creador (REGUSER), lanzar error
    if (channel.REGUSER !== userId) {
        throw new Error("⛔ Permiso denegado: Solo el administrador del canal puede eliminarlo.");
    }

    // Si pasa la validación, borrado lógico
    channel.DELETED = true;
    channel.ACTIVED = false;
    
    // Auditoría
    channel.MODUSER = userId;
    const now = new Date();
    channel.MODDATE = now.toISOString().split("T")[0];
    channel.MODTIME = now.toTimeString().slice(0, 5);
    
    await channel.save();

    return { message: `Canal ${id} eliminado correctamente` };
  } catch (error) {
    console.error("Error en deleteChannelService:", error);
    throw error;
  }
};

/**
 * 🚀 OPTIMIZADO: Obtener canales con resumen (último mensaje + conteo no leídos)
 * Evita cargar todos los mensajes en el cliente
 */
export const getChannelsSummaryService = async (userID) => {
  try {
    if (!userID) throw new Error("Falta el parámetro USERID");

    // 1. Obtener canales del usuario
    const relations = await ChannelUser.find({
      USERID: userID,
      ACTIVED: true,
      DELETED: false
    });

    const channelIDs = relations.map(r => r.CHANNELID);
    
    if (channelIDs.length === 0) {
      return [];
    }

    // 2. 🚀 CONSULTAS EN PARALELO (batch) - Mucho más rápido
    const [channels, allMessages, allMemberCounts] = await Promise.all([
      Channel.find({
        CHANNELID: { $in: channelIDs },
        ACTIVED: true,
        DELETED: false
      }).lean(),
      
      Message.find({
        CHANNELID: { $in: channelIDs },
        DELETED: false
      }).select('MSGID CHANNELID LONGCONTENT REGDATE REGTIME REGUSER').lean(),
      
      ChannelUser.aggregate([
        {
          $match: {
            CHANNELID: { $in: channelIDs },
            ACTIVED: true,
            DELETED: false
          }
        },
        {
          $group: {
            _id: '$CHANNELID',
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    // 3. Obtener todos los MSGID para consultar estados READ de una sola vez
    const allMsgIds = allMessages.map(m => m.MSGID || m._id.toString());
    
    const readMsgIds = allMsgIds.length > 0 
      ? await MessageStatus.find({
          MSGID: { $in: allMsgIds },
          USERID: userID,
          STATUSID: "READ"
        }).distinct('MSGID')
      : [];

    // 4. Crear mapas para acceso rápido O(1)
    const messagesByChannel = {};
    const memberCountMap = {};

    allMessages.forEach(msg => {
      if (!messagesByChannel[msg.CHANNELID]) {
        messagesByChannel[msg.CHANNELID] = [];
      }
      messagesByChannel[msg.CHANNELID].push(msg);
    });

    allMemberCounts.forEach(item => {
      memberCountMap[item._id] = item.count;
    });

    // 5. Construir resumen de cada canal
    const summaries = channels.map(channel => {
      const channelId = channel.CHANNELID;
      const messagesInChannel = messagesByChannel[channelId] || [];

      // Último mensaje (ordenar en memoria)
      const lastMessage = messagesInChannel.sort((a, b) => {
        const dateA = new Date(`${a.REGDATE}T${a.REGTIME}`);
        const dateB = new Date(`${b.REGDATE}T${b.REGTIME}`);
        return dateB - dateA;
      })[0];

      // Contar no leídos
      const channelMsgIds = messagesInChannel.map(m => m.MSGID || m._id.toString());
      const unreadCount = channelMsgIds.filter(msgId => !readMsgIds.includes(msgId)).length;

      return {
        ...channel,
        lastMessage: lastMessage ? {
          LONGCONTENT: lastMessage.LONGCONTENT,
          REGTIME: lastMessage.REGTIME,
          REGDATE: lastMessage.REGDATE,
          REGUSER: lastMessage.REGUSER
        } : null,
        unreadCount,
        memberCount: memberCountMap[channelId] || 0
      };
    });

    return summaries;
  } catch (error) {
    console.error("❌ Error en getChannelsSummaryService:", error);
    throw new Error(error.message || "Error al obtener resumen de canales");
  }
};

