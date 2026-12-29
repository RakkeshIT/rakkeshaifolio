import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

export const CLOUDINARY_WEBINAR_FOLDER = "vairaa_webinars";

function configureCloudinary() {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret =
    process.env.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary environment variables (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are required."
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });

  return cloudinary;
}

export async function uploadFileToCloudinary(
  file: File,
  subfolder?: string
): Promise<UploadApiResponse> {
  const client = configureCloudinary();
  const folder = subfolder
    ? `${CLOUDINARY_WEBINAR_FOLDER}/${subfolder}`
    : CLOUDINARY_WEBINAR_FOLDER;

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  return new Promise<UploadApiResponse>((resolve, reject) => {
    client.uploader
      .upload_stream(
        {
          folder,
          resource_type: "auto",
        },
        (error, result) => {
          if (error) return reject(error);
          if (!result) return reject(new Error("Cloudinary upload failed."));
          resolve(result);
        }
      )
      .end(buffer);
  });
}

export async function ensureCloudinaryWebinarFolder(): Promise<void> {
  const client = configureCloudinary();
  await client.api.create_folder(CLOUDINARY_WEBINAR_FOLDER);
}

export default cloudinary;
