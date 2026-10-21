import expressAsyncHandler from "express-async-handler";
import HttpError from "../models/errorModels.js";
import { User } from "../schema/model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { secretKey } from "../config.js";
import { v4 as uuid } from "uuid";
import cloudinary from "../../utils/cloudinary.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const registerUserController = expressAsyncHandler(
  async (req, res, next) => {
    const { fullName, email, password, confirmPassword } = req.body;
    if (!fullName || !email || !password || !confirmPassword) {
      return next(new HttpError("Fill in all fields", 422));
    }
    const lowerCasedEmail = email.toLowerCase();
    const emailExists = await User.findOne({ email: lowerCasedEmail });
    if (emailExists) {
      return next(new HttpError("Email already exists", 422));
    }
    if (password != confirmPassword) {
      return next(new HttpError("Passwords do not match", 422));
    }
    if (password.length < 6) {
      return next(
        new HttpError("Password Should be at least 6 characters", 422),
      );
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      fullName,
      email: lowerCasedEmail,
      password: hashedPassword,
    });
    res.json(newUser).status(201);
  },
);

export const loginUserController = expressAsyncHandler(
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return next(new HttpError("Fill in all fields", 422));
      }
      const lowerCasedEmail = email.toLowerCase();
      const user = await User.findOne({ email: lowerCasedEmail });
      if (!user) {
        return next(new HttpError("Invalid Crediential", 422));
      }
      // const userInfo = user.toJSON();
      // const { uPassword, ...userInfo } = user;
      const comparedPass = await bcrypt.compare(password, user?.password);
      if (!comparedPass) {
        return next(new HttpError("Invalid Crediential", 422));
      }
      const token = await jwt.sign({ id: user?._id }, secretKey, {
        expiresIn: "1h",
      });
      res
        .json({ token, id: user?._id, profilePhoto: user.profilePhoto })
        .status(200);
    } catch (error) {
      return next(new HttpError(error));
    }
  },
);

export const getSpecificUserController = expressAsyncHandler(
  async (req, res, next) => {
    const { id } = req.params;
    const user = await User.findById(id).select("-password");
    if (!user) {
      return next(new HttpError("User not found", 404));
    }
    res.status(200).json(user);
  },
);

export const getAllUserController = expressAsyncHandler(
  async (req, res, next) => {
    const users = await User.find().limit(10).sort({ createdAt: -1 });
    res.status(200).json(users);
  },
);

export const updateUserController = expressAsyncHandler(
  async (req, res, next) => {
    const { fullName, bio } = req.body;

    const editedUser = await User.findByIdAndUpdate(
      req.user,
      {
        fullName,
        bio,
      },
      { new: true },
    );
    res.json(editedUser).status(200);
  },
);

export const followUnfollowUserController = expressAsyncHandler(
  async (req, res, next) => {
    const userToFollowId = req.params.id;

    if (req.user === userToFollowId) {
      return next(new HttpError("You can't follow/unfollow yourself", 422));
    }
    const currentUser = await User.findById(req.user);

    const isFollowing = currentUser?.following?.includes(userToFollowId);
    if (!isFollowing) {
      const updatedUser = await User.findByIdAndUpdate(
        userToFollowId,
        { $push: { followers: req.user } },
        { new: true },
      );
      await User.findByIdAndUpdate(
        req.user,
        {
          $push: { following: userToFollowId },
        },
        { new: true },
      );
      res.json(updatedUser);
    } else {
      const updatedUser = await User.findByIdAndUpdate(
        userToFollowId,
        { $pull: { followers: req.user } },
        { new: true },
      );
      await User.findByIdAndUpdate(
        req.user,
        {
          $pull: { following: userToFollowId },
        },
        { new: true },
      );
      res.json(updatedUser);
    }
  },
);

export const changeUserAvatarUserController = expressAsyncHandler(
  async (req, res, next) => {
    if (!req.files.avatar) {
      return next(new HttpError("Please choose an image", 422));
    }
    const { avatar } = req.files;

    if (avatar.size > 500000) {
      return next(
        new HttpError("Profile picture too big. Should be less than 500kb"),
      );
    }
    let fileName = avatar.name;
    let splittedFilename = fileName.split(".");
    let newFilename =
      splittedFilename[0] +
      uuid() +
      "." +
      splittedFilename[splittedFilename.length - 1];
    avatar.mv(
      path.join(__dirname, "..", "uploads", newFilename),
      async (err) => {
        if (err) {
          return next(new HttpError(err));
        }
        const result = await cloudinary.uploader.upload(
          path.join(__dirname, "..", "uploads", newFilename),
          { resource_type: "image" },
        );
        if (!result.secure_url) {
          return next(
            new HttpError("Couldn't upload image to cloudinary", 422),
          );
        }
        const updatedUser = await User.findByIdAndUpdate(
          req.user,
          { profilePhoto: result?.secure_url },
          { new: true },
        );
        res.status(200).json(updatedUser);
      },
    );
  },
);
