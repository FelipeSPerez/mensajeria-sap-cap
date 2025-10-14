import Message from "../models/ztmessages.js";
import Channel from "../models/ztchannels.js";

export const getChannelMessages = async (channelId, userId, page = 1, limit = 20) => {
  try {
    // Primero verificar permisos del canal
    const channel = await Channel.findById(channelId);

    if (!channel) {
      throw new Error("Canal no encontrado");
    }

    // Si el canal es privado, verificar que el usuario esté suscrito
    if (channel.isPrivate && userId) {
      const isSubscribed = channel.users.some((user) => user.toString() === userId.toString());
      const isOwner = channel.user.toString() === userId.toString();

      if (!isSubscribed && !isOwner) {
        throw new Error("No tienes permisos para ver los mensajes de este canal");
      }
    }

    // Configurar paginación
    const skip = (page - 1) * limit;

    // Obtener mensajes con paginación y poblar datos
    const messages = await Message.find({ channel: channelId })
      .populate("user", "username email type") // Usuario que envió el mensaje
      .populate({
        path: "reactions.user",
        select: "username email", // Usuario que reaccionó
      })
      .sort({ createdAt: -1 }) // Más recientes primero
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Message.countDocuments({ channel: channelId });
    const totalPages = Math.ceil(total / limit);

    return {
      messages: messages.reverse(), // Ordenar de más antiguo a más reciente
      pagination: {
        currentPage: page,
        totalPages,
        totalMessages: total,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
      channel: {
        id: channel._id,
        name: channel.name,
        isPrivate: channel.isPrivate,
      },
    };
  } catch (error) {
    console.error("Error obteniendo mensajes del canal:", error.message);
    throw error;
  }
};

export const createChannelMessage = async (channelId, messageData, userId) => {
    try {
        // Verificar que el canal existe y el usuario es miembro
        const channel = await Channel.findById(channelId);
        
        if (!channel) {
            throw new Error('Canal no encontrado');
        }

        // Verificar que el usuario está suscrito al canal
        const isSubscribed = channel.users.some(user => 
            user.toString() === userId.toString()
        );
        const isOwner = channel.user.toString() === userId.toString();

        if (!isSubscribed && !isOwner) {
            throw new Error('Debes estar suscrito al canal para enviar mensajes');
        }

        // Crear nuevo mensaje
        const newMessage = new Message({
            title: messageData.title,
            content: messageData.content,
            file: messageData.file, // UUID del archivo
            user: userId,
            channel: channelId,
            reactions: [] // Inicializar array de reacciones vacío
        });

        const savedMessage = await newMessage.save();
        
        // Poblar datos del usuario para la respuesta
        await savedMessage.populate('user', 'username email type');
        
        return savedMessage;
    } catch (error) {
        console.error('Error creando mensaje:', error.message);
        throw error;
    }
};

export const reactToMessage = async (channelId, messageId, reactionData, userId) => {
    try {
        // Verificar que el canal existe y el usuario es miembro
        const channel = await Channel.findById(channelId);
        
        if (!channel) {
            throw new Error('Canal no encontrado');
        }

        // Verificar que el usuario está suscrito al canal
        const isSubscribed = channel.users.some(user => 
            user.toString() === userId.toString()
        );
        const isOwner = channel.user.toString() === userId.toString();

        if (!isSubscribed && !isOwner) {
            throw new Error('Debes estar suscrito al canal para reaccionar a mensajes');
        }

        // Buscar el mensaje
        const message = await Message.findById(messageId);
        
        if (!message) {
            throw new Error('Mensaje no encontrado');
        }

        // Verificar que el mensaje pertenece al canal
        if (message.channel.toString() !== channelId) {
            throw new Error('El mensaje no pertenece a este canal');
        }

        // Buscar si el usuario ya tiene una reacción en este mensaje
        const existingReactionIndex = message.reactions.findIndex(
            reaction => reaction.user.toString() === userId.toString()
        );

        if (existingReactionIndex > -1) {
            // Actualizar reacción existente
            if (reactionData.reaction) {
                message.reactions[existingReactionIndex].reaction = reactionData.reaction;
            } else {
                // Si no se envía reacción, eliminar la reacción existente
                message.reactions.splice(existingReactionIndex, 1);
            }
        } else {
            // Agregar nueva reacción
            if (reactionData.reaction) {
                message.reactions.push({
                    user: userId,
                    reaction: reactionData.reaction
                });
            }
        }

        const updatedMessage = await message.save();
        
        // Poblar datos para la respuesta
        await updatedMessage.populate('user', 'username email');
        await updatedMessage.populate('reactions.user', 'username email');

        return {
            message: 'Reacción actualizada exitosamente',
            message: updatedMessage
        };
    } catch (error) {
        console.error('Error reaccionando al mensaje:', error.message);
        throw error;
    }
};

export const updateMessage = async (channelId, messageId, updateData, userId) => {
    try {
        // Verificar que el canal existe
        const channel = await Channel.findById(channelId);
        
        if (!channel) {
            throw new Error('Canal no encontrado');
        }

        // Buscar el mensaje
        const message = await Message.findById(messageId);
        
        if (!message) {
            throw new Error('Mensaje no encontrado');
        }

        // Verificar que el mensaje pertenece al canal
        if (message.channel.toString() !== channelId) {
            throw new Error('El mensaje no pertenece a este canal');
        }

        // Verificar que el usuario es el propietario del mensaje
        if (message.user.toString() !== userId.toString()) {
            throw new Error('Solo el propietario del mensaje puede editarlo');
        }

        // Verificar que el mensaje no sea demasiado antiguo para editar (opcional)
        const messageAge = Date.now() - message.createdAt.getTime();
        const maxEditTime = 30 * 60 * 1000; // 30 minutos en milisegundos
        
        if (messageAge > maxEditTime) {
            throw new Error('El mensaje no puede ser editado después de 30 minutos');
        }

        // Campos permitidos para actualización
        const allowedUpdates = ['title', 'content', 'file'];
        const updates = {};
        
        Object.keys(updateData).forEach(key => {
            if (allowedUpdates.includes(key)) {
                updates[key] = updateData[key];
            }
        });

        // Agregar marca de tiempo de edición
        updates.updatedAt = Date.now();

        // Actualizar mensaje
        const updatedMessage = await Message.findByIdAndUpdate(
            messageId,
            updates,
            { new: true, runValidators: true }
        ).populate('user', 'username email type')
         .populate({
            path: 'reactions.user',
            select: 'username email'
        });

        return updatedMessage;
    } catch (error) {
        console.error('Error actualizando mensaje:', error.message);
        throw error;
    }
};
