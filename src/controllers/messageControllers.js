import expressAsyncHandler from "express-async-handler";
import { Conversation, Message } from "../schema/model.js";
import HttpError from "../models/errorModels.js";
import { getReceiverSocketId, io } from "../socket/socket.js";

export const createMessageController = expressAsyncHandler(
  async (req, res, next) => {
    const { receiverId } = req.params;
    const { messageBody } = req.body;
    let conversation = await Conversation.findOne({
      participants: { $all: [req.user, receiverId] },
    });
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user, receiverId],
        lastMessage: { text: messageBody, senderId: req.user },
      });
    }
    const newMessage = await Message.create({
      conversationId: conversation._id,
      senderId: req.user,
      text: messageBody,
    });
    await Conversation.findByIdAndUpdate(conversation._id, {
      lastMessage: {
        text: messageBody,
        senderId: req.user,
      },
    });

    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }
    res.status(201).json(newMessage);
  },
);

export const getMessageController = expressAsyncHandler(
  async (req, res, next) => {
    const { receiverId } = req.params;
    const conversation = await Conversation.findOne({
      participants: { $all: [req.user, receiverId] },
    });
    if (!conversation) {
      return next(
        new HttpError("You have no conversation with this user", 404),
      );
    }
    const messages = await Message.find({
      conversationId: conversation._id,
    }).sort({ createdAt: 1 });
    res.json(messages);
  },
);

export const getConversationsController = expressAsyncHandler(
  async (req, res, next) => {
    let conversations = await Conversation.find({ participants: req.user })
      .populate({ path: "participants", select: "fullName profilePhoto" })
      .sort({ createdAt: -1 });
    conversations.forEach((conversation) => {
      conversation.participants = conversation.participants.filter(
        (participants) => participants._id.toString() !== req.user.toString(),
      );
    });
    res.json(conversations);
  },
);
