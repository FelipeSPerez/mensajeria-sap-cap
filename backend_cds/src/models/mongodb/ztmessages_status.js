import mongoose from "mongoose";

const MessageStatusSchema = new mongoose.Schema({
  MSGID: { type: String, required: true },
  USERID: { type: String, required: true }, // Quién lo leyó
  STATUSID: { type: String, default: "READ" }, // Estado (READ, DELIVERED, etc.)
  
  // Auditoría básica
  REGDATE: String,
  REGTIME: String,
  
}, { collection: "ZTMESSAGES_STATUS" });

export default mongoose.model("MessageStatus", MessageStatusSchema);