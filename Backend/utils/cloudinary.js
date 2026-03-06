import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

// Configuration
cloudinary.config({
  cloud_name: "dhczmcyts",
  api_key: "397181189625359",
  api_secret: "GauSp8-8Pn0_tiVKqIBzK2GTPZ4", // Click 'View API Keys' above to copy your API secret
});

const uploadOnCloudinary = async (filePath) => {
  try {
    if (!filePath) {
      throw new Error("File path is required");
    }

    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: "auto",
      folder: "chat",
      use_filename: true,
      unique_filename: true,
    });

    console.log("File uploaded successfully:", result);

    if (result.secure_url) {
      fs.unlinkSync(filePath);
    }
    return result;
  } catch (error) {
    console.error("Upload failed: ",error);
    fs.unlinkSync(filePath);
    return null;
  }
};

const deleteFromCloudinary = async (files) => {
  try {
    if (!files || files.length == 0) {
      throw new Error("Pleas Provide path to delelte");
    }
    const result = await cloudinary.api.delete_resources(files);
    if(result) return result;
    return null;
  } catch (error) {
    console.error("Deletion Failed: ",error);
    return null;
  }
};

export { uploadOnCloudinary,deleteFromCloudinary };
