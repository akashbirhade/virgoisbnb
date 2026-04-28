import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export { cloudinary };

export interface UploadResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
}

export async function uploadImage(
  file: string, // base64 data URI
  folder: string = "staydesi/listings"
): Promise<UploadResult> {
  const result = await cloudinary.uploader.upload(file, {
    folder,
    transformation: [
      { width: 1920, height: 1080, crop: "limit", quality: "auto:good" },
    ],
    resource_type: "image",
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
  };
}

export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

export function getOptimizedUrl(
  publicId: string,
  width: number = 800,
  height: number = 600
): string {
  return cloudinary.url(publicId, {
    width,
    height,
    crop: "fill",
    gravity: "auto",
    quality: "auto",
    format: "webp",
    secure: true,
  });
}
