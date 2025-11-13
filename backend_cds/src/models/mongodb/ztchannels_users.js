import mongoose from "mongoose";

const ChannelUserSchema = new mongoose.Schema({
  CHANNELID: String,
  USERID: String,
  REGUSER: String,
  REGDATE: String,
  REGTIME: String,
  MODUSER: { type: String, default: null },
  MODDATE: { type: String, default: null },
  MODTIME: { type: String, default: null },
  ACTIVED: { type: Boolean, default: true },
  DELETED: { type: Boolean, default: false },
}, { collection: "ZTCHANNELS_USERS" });

export default mongoose.model("ChannelUser", ChannelUserSchema);
