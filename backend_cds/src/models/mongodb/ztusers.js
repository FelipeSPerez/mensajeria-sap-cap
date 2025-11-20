import mongoose from "mongoose";

const ztuserSchema = new mongoose.Schema(
  {
    userid: {
      type: String,
      required: true,
      unique: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    type: {
      type: String,
      required: true,
      default: "user",
    },
    status: { type: String, default: "activo" },
    cediid: {
      type: BigInt,
    },
    blocked_users: [
      {
        type: mongoose.Schema.Types.ObjectID,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("ztuser", ztuserSchema, "ztusers");
