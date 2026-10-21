import { config } from "dotenv";

config();
export const url = process.env.URL || 3000;
export const port = process.env.PORT;
export const mongo_url = process.env.MONGO_URL;
export const appName = process.env.appName;
export const secretKey = process.env.SECRETKEY;
export const cloudinary_cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
export const cloudinary_api_key = process.env.CLOUDINARY_API_KEY;
export const cloudinary_api_secret = process.env.CLOUDINARY_API_SECRET;
