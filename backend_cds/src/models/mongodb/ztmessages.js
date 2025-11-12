import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema({
  MSGID: String,
  CHANNELID: String,
  REGDATE: String,
  LONGCONTENT: String,
  REGUSER: String,
  REGTIME: String,
}, { collection: "ZTMESSAGES" }); // 👈 asegura que use la colección exacta

export default mongoose.model("Message", MessageSchema);
