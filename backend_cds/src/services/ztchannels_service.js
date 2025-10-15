import Channel from "../models/mongodb/ztchannels.js";
import Message from "../models/mongodb/ztmessages.js";

export const getPublicChannels = async (page = 1, limit = 10, search = "") => {
  try {
    const skip = (page - 1) * limit;

    // Construir filtro para canales públicos
    const filter = {
      isPrivate: { $ne: true }, // Canales no privados
    };

    // Agregar búsqueda por nombre si se proporciona
    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    const channels = await Channel.find(filter)
      .select("name description createdAt userCount isPrivate")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Channel.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    return {
      channels,
      pagination: {
        currentPage: page,
        totalPages,
        totalChannels: total,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  } catch (error) {
    console.error("Error obteniendo canales públicos:", error.message);
    throw error;
  }
};

export const getChannelById = async (channelId, userId = null) => {
  try {
    const channel = await Channel.findById(channelId)
      .populate("user", "username email type") // Propietario del canal
      .populate("users", "username email type status"); // Usuarios suscritos

    if (!channel) {
      throw new Error("Canal no encontrado");
    }

    // Si el canal es privado, verificar permisos
    if (channel.isPrivate) {
      if (!userId) {
        throw new Error("Acceso denegado: canal privado");
      }

      // Verificar si el usuario está suscrito o es el propietario
      const isSubscribed = channel.users.some((user) => user._id.toString() === userId.toString());
      const isOwner = channel.user._id.toString() === userId.toString();

      if (!isSubscribed && !isOwner) {
        throw new Error("Acceso denegado: no estás suscrito a este canal");
      }
    }

    return channel;
  } catch (error) {
    console.error("Error obteniendo canal por ID:", error.message);
    throw error;
  }
};

export const getChannelSubscribers = async (channelId, userId, userType) => {
  try {
    const channel = await Channel.findById(channelId).populate("users", "username email type status createdAt");

    if (!channel) {
      throw new Error("Canal no encontrado");
    }

    // Verificar permisos para canales privados
    if (channel.isPrivate) {
      const isSubscribed = channel.users.some((user) => user._id.toString() === userId.toString());
      const isOwner = channel.user.toString() === userId.toString();

      if (!isSubscribed && !isOwner && userType !== "admin") {
        throw new Error("No autorizado para ver los suscriptores de este canal");
      }
    }

    return {
      subscribers: channel.users,
      total: channel.users.length,
      channelName: channel.name,
    };
  } catch (error) {
    console.error("Error obteniendo suscriptores:", error.message);
    throw error;
  }
};

export const createChannel = async (channelData, userId) => {
  try {
    // Verificar si ya existe un canal con el mismo nombre
    const existingChannel = await Channel.findOne({
      name: channelData.name,
    });

    if (existingChannel) {
      throw new Error("Ya existe un canal con este nombre");
    }

    // Crear nuevo canal
    const newChannel = new Channel({
      ...channelData,
      user: userId, // Propietario del canal
      users: [userId], // El propietario se suscribe automáticamente
    });

    const savedChannel = await newChannel.save();

    // Poblar los datos del usuario para la respuesta
    await savedChannel.populate("user", "username email");
    await savedChannel.populate("users", "username email");

    return savedChannel;
  } catch (error) {
    console.error("Error creando canal:", error.message);
    throw error;
  }
};

export const subscribeToChannel = async (channelId, userId) => {
  try {
    const channel = await Channel.findById(channelId);

    if (!channel) {
      throw new Error("Canal no encontrado");
    }

    // Verificar si el usuario ya está suscrito
    const isAlreadySubscribed = channel.users.some((user) => user.toString() === userId.toString());

    if (isAlreadySubscribed) {
      throw new Error("Ya estás suscrito a este canal");
    }

    // Verificar si es canal privado (requiere aprobación)
    if (channel.isPrivate) {
      // Aquí podrías implementar lógica de solicitud de unión
      throw new Error("Este canal es privado. Contacta al propietario para unirte.");
    }

    // Agregar usuario al canal
    channel.users.push(userId);
    await channel.save();

    // Poblar datos actualizados
    await channel.populate("users", "username email");

    return {
      message: "Te has suscrito al canal exitosamente",
      channel: channel,
    };
  } catch (error) {
    console.error("Error suscribiendo al canal:", error.message);
    throw error;
  }
};

export const unsubscribeFromChannel = async (channelId, userId) => {
  try {
    const channel = await Channel.findById(channelId);

    if (!channel) {
      throw new Error("Canal no encontrado");
    }

    // Verificar si el usuario está suscrito
    const isSubscribed = channel.users.some((user) => user.toString() === userId.toString());

    if (!isSubscribed) {
      throw new Error("No estás suscrito a este canal");
    }

    // El propietario no puede abandonar su propio canal
    if (channel.user.toString() === userId.toString()) {
      throw new Error("El propietario no puede abandonar el canal. Transfiere la propiedad primero.");
    }

    // Remover usuario del canal
    channel.users = channel.users.filter((user) => user.toString() !== userId.toString());

    await channel.save();

    return {
      message: "Has cancelado tu suscripción al canal",
      channel: channel.name,
    };
  } catch (error) {
    console.error("Error cancelando suscripción:", error.message);
    throw error;
  }
};

export const updateChannel = async (channelId, updateData, userId, userType) => {
  try {
    const channel = await Channel.findById(channelId);

    if (!channel) {
      throw new Error("Canal no encontrado");
    }

    // Verificar permisos: solo propietario o admin puede actualizar
    const isOwner = channel.user.toString() === userId.toString();
    const isAdmin = userType === "admin";

    if (!isOwner && !isAdmin) {
      throw new Error("No autorizado: solo el propietario o administrador puede actualizar el canal");
    }

    // Campos que no pueden ser modificados
    const restrictedFields = ["user", "_id", "createdAt", "updatedAt"];
    restrictedFields.forEach((field) => {
      delete updateData[field];
    });

    // Si se cambia el nombre, verificar que no exista otro canal con el mismo nombre
    if (updateData.name && updateData.name !== channel.name) {
      const existingChannel = await Channel.findOne({
        name: updateData.name,
        _id: { $ne: channelId },
      });

      if (existingChannel) {
        throw new Error("Ya existe un canal con este nombre");
      }
    }

    // Actualizar canal
    Object.assign(channel, updateData);
    const updatedChannel = await channel.save();

    await updatedChannel.populate("user", "username email");
    await updatedChannel.populate("users", "username email");

    return updatedChannel;
  } catch (error) {
    console.error("Error actualizando canal:", error.message);
    throw error;
  }
};

export const deleteChannel = async (channelId, userId, userType) => {
  try {
    const channel = await Channel.findById(channelId);

    if (!channel) {
      throw new Error("Canal no encontrado");
    }

    // Verificar permisos: solo propietario o admin puede eliminar
    const isOwner = channel.user.toString() === userId.toString();
    const isAdmin = userType === "admin";

    if (!isOwner && !isAdmin) {
      throw new Error("No autorizado: solo el propietario o administrador puede eliminar el canal");
    }

    // Eliminar todos los mensajes del canal
    await Message.deleteMany({ channel: channelId });

    // Eliminar el canal
    await Channel.findByIdAndDelete(channelId);

    return {
      message: "Canal y todos sus mensajes han sido eliminados exitosamente",
      channelName: channel.name,
    };
  } catch (error) {
    console.error("Error eliminando canal:", error.message);
    throw error;
  }
};
