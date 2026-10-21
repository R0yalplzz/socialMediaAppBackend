import { Schema } from "mongoose";

let conversationSchema = Schema(
  {
    participants: [
      {
        type: Schema.ObjectId,
        ref: "User",
      },
    ],
    lastMessage: {
      text: {
        type: String,
        required: true,
      },
      senderId: {
        type: Schema.ObjectId,
        ref: "User",
      },
    },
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

export default conversationSchema;
