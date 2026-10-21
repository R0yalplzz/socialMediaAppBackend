import expressAsyncHandler from "express-async-handler";
import HttpError from "../models/errorModels.js";
import path from "path";
import { v4 as uuid } from "uuid";
import cloudinary from "../../utils/cloudinary.js";
import { Post, User } from "../schema/model.js";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const createPostController = expressAsyncHandler(
  async (req, res, next) => {
    const { body } = req.body;
    if (!body) {
      return next(
        new HttpError("Fill in the text field and choose image", 422),
      );
    }
    if (!req.files.image) {
      return next(new HttpError("Please choose an image", 422));
    } else {
      const { image } = req.files;
      if (image.size > 1000000) {
        return next(
          new HttpError(
            "Profile picture too big. Should be less than 500kb",
            422,
          ),
        );
      }
      let fileName = image.name;
      fileName = fileName.split(".");
      fileName = fileName[0] + uuid() + "." + fileName[fileName.length - 1];
      await image.mv(
        path.join(__dirname, "..", "uploads", fileName),
        async (err) => {
          if (err) {
            return next(new HttpError(err));
          }
          const result = await cloudinary.uploader.upload(
            path.join(__dirname, "..", "uploads", fileName),
            { resource_type: "image" },
          );
          if (!result.secure_url) {
            return next(
              new HttpError("Couldn't upload image to cloudinary", 422),
            );
          }
          const newPost = await Post.create({
            creator: req.user,
            body,
            image: result.secure_url,
          });
          await User.findByIdAndUpdate(newPost?.creator, {
            $push: { posts: newPost?._id },
          });
          res.json(newPost);
        },
      );
    }
  },
);
export const getspecificPostController = expressAsyncHandler(
  async (req, res, next) => {
    const { id } = req.params;
    const post = await Post.findById(id)
      .populate("creator")
      .populate({ path: "comment", options: { sort: { createdAt: -1 } } });
    res.status(200).json(post);
  },
);
export const getAllPostController = expressAsyncHandler(
  async (req, res, next) => {
    const post = await Post.find().sort({ createdAt: -1 });
    res.status(200).json(post);
  },
);

export const updatePostController = expressAsyncHandler(
  async (req, res, next) => {
    const postId = req.params.id;
    const { body } = req.body;
    const post = await Post.findById(postId);
    if (post?.creator != req.user) {
      return next(
        new HttpError(
          "You can't update this post since you are not the creator",
          403,
        ),
      );
    }
    const updatedPost = await Post.findByIdAndUpdate(
      postId,
      { body },
      { new: true },
    );
    res.status(201).json(updatedPost);
  },
);
export const deletePostController = expressAsyncHandler(
  async (req, res, next) => {
    const postId = req.params.id;
    const post = await Post.findById(postId);
    if (post?.creator != req.user) {
      return next(
        new HttpError(
          "You can't update this post since you are not the creator",
          403,
        ),
      );
    }
    const deletedPost = await Post.findByIdAndDelete(postId);
    await User.findByIdAndUpdate(post?.creator, {
      $pull: post?._id,
    });
    res.status(200).json({
      success: true,
      message: "Deleted Sucsessfully",
      result: deletedPost,
    });
  },
);
export const getFollowingPostController = expressAsyncHandler(
  async (req, res, next) => {
    const user = await User.findById(req.user);
    const posts = await Post.find({ creator: { $in: user?.following } });
    res.json(posts);
  },
);
export const likeDislikePostController = expressAsyncHandler(
  async (req, res, next) => {
    const { id } = req.params;
    const post = await Post.findById(id);
    let updatedPost;
    if (post?.likes.includes(req.user)) {
      updatedPost = await Post.findByIdAndUpdate(
        id,
        { $pull: { likes: req.user } },
        { new: true },
      );
    } else {
      updatedPost = await Post.findByIdAndUpdate(
        id,
        { $push: { likes: req.user } },
        { new: true },
      );
    }
    res.json(updatedPost);
  },
);

export const getUserPostController = expressAsyncHandler(
  async (req, res, next) => {
    const userId = req.params.id;
    const posts = await User.findById(userId).populate({
      path: "posts",
      options: { sort: { createdAt: -1 } },
    });
    res.json(posts);
  },
);

export const createBookmarkPostController = expressAsyncHandler(
  async (req, res, next) => {
    const { id } = req.params;
    const user = await User.findById(req.user);
    const postIsBookmarked = user?.bookmarks?.includes(id);
    if (postIsBookmarked) {
      const userBookmarks = await User.findByIdAndUpdate(
        req.user,
        {
          $pull: { bookmarks: id },
        },
        { new: true },
      );
      res.json(userBookmarks);
    } else {
      const userBookmarks = await User.findByIdAndUpdate(
        req.user,
        {
          $push: { bookmarks: id },
        },
        { new: true },
      );
      res.json(userBookmarks);
    }
  },
);
export const getUserBookmarkPostController = expressAsyncHandler(
  async (req, res, next) => {
    const userBookmarks = await User.findById(req.user).populate({
      path: "bookmarks",
      options: { sort: { createdAt: -1 } },
    });
    res.json(userBookmarks);
  },
);
