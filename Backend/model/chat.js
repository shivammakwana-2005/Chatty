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
    image: {
      type: {
        original_filename: {
          type: String,
          required: true,
        },
        secure_url: {
          type: String,
          required: true,
        },
        url: {
          type: String,
        },
        public_id: {
          type: String,
          required: true,
        },
        bytes: {
          type: Number,
          required: true,
        },
        format: {
          type: String,
          required: true,
        },
        height: {
          type: Number,
        },
        width: {
          type: Number,
        },
      },
    },
  },
  { timestamps: true }
);

const Chat = mongoose.model("Chat", chatSchema);
export default Chat;
