import { Schema } from "mongoose";

let messageSchema = Schema(
  {
    conversationId: {
      type: Schema.ObjectId,
      ref: "Conversation",
      required: true,
    },
    senderId: {
      type: Schema.ObjectId,
      ref: "User",
      required: true,
    },
    text: { type: String, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
      },
    },
  },
);
export default messageSchema;
