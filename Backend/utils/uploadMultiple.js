import pLimit from "p-limit";
import { uploadOnCloudinary } from "./cloudinary.js";
const limit = pLimit(10); // Set the concurrency limit

const imgUrls = [];

const uploadMultipleFiles = async (files) => {
  if (!files || files.length == 0) return null;

  const uploadPromises = files.map((file) => {
    return limit(() => {
      return uploadOnCloudinary(file.path).catch((err) => {
        console.log(
          "err occured while uploading file ",
          file.original_filename
        );
        console.log(err);
      });
    });
  });

  // boht are same but here we are not using curly braces use implict return of arrow function 
  //   const uploadPromises = files.map(file =>
  //   limit(() =>
  //     uploadOnCloudinary(file.path).catch(err => {
  //       console.log("error uploading", file.original_filename, err);
  //     })
  //   )
  // );

  const response = await Promise.all(uploadPromises);
  
  if (!response || response.length == 0) return null;
  return response;
};

export { uploadMultipleFiles };
