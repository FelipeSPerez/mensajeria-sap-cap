import mongoose from "mongoose";

const ChannelSchema = new mongoose.Schema({
  CHANNELID: String,
  CHANNELNAME: String,
  DESCRIPTION: String,

  // Auditoría de creación
  REGUSER: String,
  REGDATE: String, // YYYY-MM-DD
  REGTIME: String, // HH:MM

  // Auditoría de modificación
  MODUSER: { type: String, default: null },
  MODDATE: { type: String, default: null },
  MODTIME: { type: String, default: null },

  // Flags
  ACTIVED: { type: Boolean, default: true },
  DELETED: { type: Boolean, default: false }

}, { collection: "ZTCHANNELS" });

export default mongoose.model("Channel", ChannelSchema);
