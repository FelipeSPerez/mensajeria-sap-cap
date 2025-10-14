import mongoose from "mongoose";

const ztchannelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    user: {
      type: mongoose.Schema.Types.ObjectID,
    },
    users: [
      {
        type: mongoose.Schema.Types.ObjectID,
      },
    ],
    isPrivate: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("ztchannel", ztchannelSchema, "ztchannels");
