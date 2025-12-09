import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema(
  {
    MSGID: String,
    CHANNELID: String,
    TITLE: String, // <-- Faltaba
    CONTENT: String, // <-- Faltaba (para preview)
    LONGCONTENT: String,
    LINK: String,

    // Auditoría de Creación
    REGUSER: String,
    REGDATE: String, // YYYY-MM-DD
    REGTIME: String, // HH:MM

    // Auditoría de Modificación (Faltaban)
    MODUSER: { type: String, default: null },
    MODDATE: { type: String, default: null },
    MODTIME: { type: String, default: null },

    // Flags lógicos (Faltaban)
    ACTIVED: { type: Boolean, default: true },
    DELETED: { type: Boolean, default: false },
  },
  { collection: "ZTMESSAGES" }
);

export default mongoose.model("Message", MessageSchema);
