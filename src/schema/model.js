import { model } from "mongoose";
import userSchema from "./userSchema.js";
import postSchema from "./post Schema.js";
import commentSchema from "./commentSchema.js";
import conversationSchema from "./conversationSchema.js";
import messageSchema from "./messageSchema.js";

export const User = model("User", userSchema);
export const Post = model("Post", postSchema);
export const Comment = model("Comment", commentSchema);
export const Conversation = model("Conversation", conversationSchema);
export const Message = model("Message", messageSchema);
