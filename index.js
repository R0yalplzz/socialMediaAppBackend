import cors from "cors";
import express from "express";
import upload from "express-fileupload";
import { connect } from "mongoose";
import { mongo_url, port, url } from "./src/config.js";
import { errorHandler, notFound } from "./src/middleware/errorMiddleware.js";
import userRoutes from "./src/routes/userRoutes.js";
import postRoutes from "./src/routes/postRoutes.js";
import commentRoutes from "./src/routes/commentRoutes.js";
import messageRoutes from "./src/routes/messageRoutes.js";
import conversationRoutes from "./src/routes/conversationRoutes.js";
import { server, app } from "./src/socket/socket.js";

app.use(express.urlencoded({ extended: true }));
app.use(express.json({ extended: true }));
app.use(cors({ credentials: true, origin: [url] }));
app.use(upload());

app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comment", commentRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/conversation", conversationRoutes);

app.use(notFound);
app.use(errorHandler);

connect(mongo_url)
  .then(
    server.listen(port, () => console.log(`Server started on port ${port}`)),
  )
  .catch((err) => console.log(err));
