import { Schema } from "mongoose";

let commentSchema = Schema(
  {
    creator: {
      type: {
        creatorId: {
          type: Schema.ObjectId,
          ref: "User",
        },
        creatorName: {
          type: String,
          required: true,
        },
        creatorPhoto: { type: String, required: true },
      },
    },
    postId: {
      type: Schema.ObjectId,
      ref: "Post",
    },
    comment: {
      type: String,
      required: true,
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
export default commentSchema;
