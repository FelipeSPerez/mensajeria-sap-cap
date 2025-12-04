import mongoose from "mongoose";

const MessageStatusSchema = new mongoose.Schema({
  MSGID: { type: String, required: true },
  USERID: { type: String, required: true, ref: "ztuser"}, // Quién recibe el mensaje
  REGUSER: { type: String, required: true }, // Quién envió el mensaje
  STATUSID: { type: String, default: "SENT" }, // Estados: SENT, READ
  
  // Auditoría básica
  REGDATE: String,
  REGTIME: String,
  
}, { collection: "ZTMESSAGES_STATUS" });

export default mongoose.model("MessageStatus", MessageStatusSchema);