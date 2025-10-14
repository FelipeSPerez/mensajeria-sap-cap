import mongoose from "mongoose";

const ztreactions = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectID,
    required: true,
  },
  reaction: {
    type: String,
  },
});

const ztmessageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
    },
    content: {
      type: String,
    },
    file: {
      type: mongoose.Schema.Types.ObjectID,
    },
    user: {
      type: mongoose.Schema.Types.ObjectID,
    },
    channel: {
      type: mongoose.Schema.Types.ObjectId,
    },
    reactions: [ztreactions],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("ztmessage", ztmessageSchema, "ztmessages");
