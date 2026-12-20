const cloudinary = require("../config/cloudinaryConfig");

const uploadImageToCloudinary = async (filePath,foldername) => {
    try {
        const result = await cloudinary.uploader.upload(filePath, {
            folder: `vishalathacart/${foldername}`,
        });
        return result.secure_url;
    } catch (error) {
        throw new Error("Image upload failed");
    }
};

module.exports = uploadImageToCloudinary;