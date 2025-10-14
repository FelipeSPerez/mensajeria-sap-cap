import {
  getChannelMessages,
  createChannelMessage,
  reactToMessage,
  updateMessage,
} from "../services/ztmessages_service.js";

export const getMessages = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const userId = req.user?.userId || null;

    const result = await getChannelMessages(req.params.id, userId, parseInt(page), parseInt(limit));
    res.json({ success: true, data: result });
  } catch (error) {
    const statusCode = error.message.includes("No tienes permisos") ? 403 : 500;
    res.status(statusCode).json({ success: false, message: error.message });
  }
};

export const createMessage = async (req, res) => {
  try {
    const message = await createChannelMessage(req.params.id, req.body, req.user.userId);
    res.status(201).json({ success: true, data: message });
  } catch (error) {
    const statusCode = error.message.includes("suscrito") ? 403 : 400;
    res.status(statusCode).json({ success: false, message: error.message });
  }
};

export const reactMessage = async (req, res) => {
  try {
    const result = await reactToMessage(req.params.id, req.params.id_message, req.body, req.user.userId);
    res.json({ success: true, data: result });
  } catch (error) {
    const statusCode = error.message.includes("suscrito") ? 403 : 400;
    res.status(statusCode).json({ success: false, message: error.message });
  }
};

export const updateMessageController = async (req, res) => {
  try {
    const message = await updateMessage(req.params.id, req.params.id_message, req.body, req.user.userId);
    res.json({ success: true, data: message });
  } catch (error) {
    const statusCode = error.message.includes("propietario") ? 403 : 400;
    res.status(statusCode).json({ success: false, message: error.message });
  }
};
