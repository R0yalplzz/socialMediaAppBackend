import { Schema } from "mongoose";

let userSchema = Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    profilePhoto: {
      type: String,
      default:
        "https://res.cloudinary.com/wzylfgyz/image/upload/v1788933423/nnvp7a9pmpoln12egznb.png",
    },
    bio: {
      type: String,
      default: "No bio yet",
    },
    followers: [
      {
        type: Schema.ObjectId,
        ref: "User",
      },
    ],
    following: [
      {
        type: Schema.ObjectId,
        ref: "User",
      },
    ],
    bookmarks: [
      {
        type: Schema.ObjectId,
        ref: "Post",
      },
    ],
    posts: [
      {
        type: Schema.ObjectId,
        ref: "Post",
      },
    ],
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
export default userSchema;
