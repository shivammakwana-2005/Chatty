import redisClient from "./redis.js";
import { upload } from "./localUpload.js";
import { uploadOnCloudinary, deleteFromCloudinary } from "./cloudinary.js";
import { uploadMultipleFiles } from "./uploadMultiple.js";

export {
  redisClient,
  upload,
  uploadMultipleFiles,
  uploadOnCloudinary,
  deleteFromCloudinary,
};
