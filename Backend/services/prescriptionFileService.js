
const cloudinary = require("../config/cloudinary");

const uploadPrescriptionFile = (file) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "medireach/prescriptions",
        resource_type: "auto",
        type: "authenticated",
        access_mode: "authenticated",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          publicId: result.public_id,
          resourceType: result.resource_type,
          format: result.format,
          originalName: file.originalname,
        });
      }
    );

    stream.end(file.buffer);
  });
};

const getPrescriptionSignedUrl = (file) => {
  return cloudinary.utils.private_download_url(
    file.publicId,
    file.format,
    {
      resource_type: file.resourceType,
      type: "authenticated",
      expires_at: Math.floor(Date.now() / 1000) + 300,
    }
  );
};

module.exports = {
  uploadPrescriptionFile,
  getPrescriptionSignedUrl,
};
