import {
  getPublicChannels,
  getChannelById,
  getChannelSubscribers,
  createChannel,
  subscribeToChannel,
  unsubscribeFromChannel,
  updateChannel,
  deleteChannel,
} from "../services/ztchannels_service.js";

export const getChannels = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;
    const result = await getPublicChannels(parseInt(page), parseInt(limit), search);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getChannel = async (req, res) => {
  try {
    const userId = req.user?.userId || null;
    const channel = await getChannelById(req.params.id, userId);
    res.json({ success: true, data: channel });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

export const getSubscribers = async (req, res) => {
  try {
    const result = await getChannelSubscribers(req.params.id, req.user.userId, req.user.type);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(403).json({ success: false, message: error.message });
  }
};

export const create = async (req, res) => {
  try {
    const channel = await createChannel(req.body, req.user.userId);
    res.status(201).json({ success: true, data: channel });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const subscribe = async (req, res) => {
  try {
    const result = await subscribeToChannel(req.params.id, req.user.userId);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const unsubscribe = async (req, res) => {
  try {
    const result = await unsubscribeFromChannel(req.params.id, req.user.userId);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const update = async (req, res) => {
  try {
    const channel = await updateChannel(req.params.id, req.body, req.user.userId, req.user.type);
    res.json({ success: true, data: channel });
  } catch (error) {
    res.status(403).json({ success: false, message: error.message });
  }
};

export const remove = async (req, res) => {
  try {
    const result = await deleteChannel(req.params.id, req.user.userId, req.user.type);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(403).json({ success: false, message: error.message });
  }
};
