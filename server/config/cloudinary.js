const cloudinary = require('cloudinary').v2;
const env = require('./environment');

const isCloudinaryConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
}

/**
 * Uploads a local file path to Cloudinary if configured, or returns a local static URL fallback.
 */
const uploadImage = async (filePath, folder = 'agritech') => {
  if (!filePath) return null;

  if (isCloudinaryConfigured) {
    const result = await cloudinary.uploader.upload(filePath, {
      folder,
      resource_type: 'image',
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
      provider: 'cloudinary',
    };
  }

  const filename = filePath.replace(/\\/g, '/').split('/').pop();
  return {
    url: `/uploads/${filename}`,
    publicId: filename,
    provider: 'local',
  };
};

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadImage,
};
