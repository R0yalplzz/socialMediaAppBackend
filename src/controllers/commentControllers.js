import expressAsyncHandler from "express-async-handler";
import HttpError from "../models/errorModels.js";
import { Comment, Post, User } from "../schema/model.js";

export const createCommentController = expressAsyncHandler(
  async (req, res, next) => {
    const { postId } = req.params;
    const { comment } = req.body;
    if (!comment) {
      return next(new HttpError("Please write a comment", 422));
    }
    const commentCreator = await User.findById(req.user);
    const newComment = await Comment.create({
      creator: {
        creatorId: req.user,
        creatorName: commentCreator?.fullName,
        creatorPhoto: commentCreator?.profilePhoto,
      },
      comment,
      postId,
    });
    await Post.findByIdAndUpdate(
      postId,
      { $push: { comment: newComment?._id } },
      { new: true },
    );
    res.json(newComment);
  },
);

export const getPostCommentController = expressAsyncHandler(
  async (req, res, next) => {
    const { postId } = req.params;
    const comments = await Post.findById(postId).populate({
      path: "comment",
      options: { sort: { createdAt: -1 } },
    });
    res.json(comments);
  },
);
export const deleteCommentController = expressAsyncHandler(
  async (req, res, next) => {
    const { commentId } = req.params;
    const comment = await Comment.findById(commentId);
    const commentCreator = await User.findById(comment?.creator?.creatorId);
    if (commentCreator?._id != req.user) {
      return next(new HttpError("Unauthorized actions.", 403));
    }
    await Post.findByIdAndUpdate(comment?.postId, {
      $pull: { comment: commentId },
    });
    const deletedComment = await Comment.findByIdAndDelete(commentId);
    res.json(deletedComment);
  },
);
