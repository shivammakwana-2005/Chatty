import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    msg: {
      type: String,
      required: true,
    },
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    state: {
      type: Number,
      enum: [0, 1], // 0 - pending , 1 - complete
      default: 1,
    },
    time: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

const Chat = mongoose.model("Chat", chatSchema);
export default Chat;
