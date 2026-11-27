import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";
import { config } from "../config";

const isCloudinaryConfigured = Boolean(
  config.cloudinary.cloudName &&
    config.cloudinary.apiKey &&
    config.cloudinary.apiSecret
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
  });
}

const LOCAL_UPLOADS_DIR = path.resolve(process.cwd(), "uploads");

export interface UploadResult {
  url: string;
  publicId?: string;
  provider: "cloudinary" | "local";
}

export const cloudinaryService = {
  isConfigured: () => isCloudinaryConfigured,

  async uploadFile(
    file: Express.Multer.File,
    folder: string,
    resourceType: "image" | "raw" | "auto" = "auto"
  ): Promise<UploadResult> {
    if (isCloudinaryConfigured) {
      return new Promise<UploadResult>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: `professor_portal/${folder}`,
            resource_type: resourceType,
            use_filename: true,
            unique_filename: true,
          },
          (error, result) => {
            if (error || !result) {
              return reject(error || new Error("Cloudinary upload failed"));
            }
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
              provider: "cloudinary",
            });
          }
        );
        uploadStream.end(file.buffer);
      });
    }

    // Local fallback if Cloudinary credentials are not set yet
    const targetDir = path.join(LOCAL_UPLOADS_DIR, folder);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const fullPath = path.join(targetDir, safeName);
    fs.writeFileSync(fullPath, file.buffer);

    return {
      url: `http://localhost:${config.port}/uploads/${folder}/${safeName}`,
      provider: "local",
    };
  },

  async deleteFile(publicId?: string, resourceType: "image" | "raw" = "image"): Promise<void> {
    if (!publicId || !isCloudinaryConfigured) return;
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    } catch (err) {
      console.error("Failed to delete asset from Cloudinary:", err);
    }
  },
};
