import mongoose from "mongoose";

// Esquema para la colección ZTMESSAGES_USERS
const MessageUserSchema = new mongoose.Schema(
  {
    MSGID: {
      type: String,
      required: true,
    },
    USERID: {
      type: String,
      required: true,
    },
    ACTIVED: {
      type: Boolean,
      default: true,
    },
    DELETED: {
      type: Boolean,
      default: false,
    }
  },
  {
    collection: "ZTMESSAGES_USERS", // 👈 nombre exacto en tu base de datos
  }
);

// Exportar el modelo
export default mongoose.model("MessageUser", MessageUserSchema);
