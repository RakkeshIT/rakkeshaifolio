import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import cloudinary, {
  CLOUDINARY_WEBINAR_FOLDER,
  uploadFileToCloudinary,
} from "@/app/lib/cloudinaryClient";
import {
  ADMIN_COOKIE_NAME,
  verifyAdminSessionToken,
} from "@/app/lib/adminAuth";

async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const cloudName =
      process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret =
      process.env.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { message: "Cloudinary credentials are not configured." },
        { status: 500 }
      );
    }

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });

    const result = await cloudinary.api.resources_by_asset_folder(
      CLOUDINARY_WEBINAR_FOLDER,
      { max_results: 50 }
    );

    return NextResponse.json(
      {
        folder: CLOUDINARY_WEBINAR_FOLDER,
        files: result.resources ?? [],
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to list files.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const subfolder = String(formData.get("subfolder") || "").trim() || undefined;

    if (!file || file.size === 0) {
      return NextResponse.json(
        { message: "File is required." },
        { status: 400 }
      );
    }

    const uploaded = await uploadFileToCloudinary(file, subfolder);

    return NextResponse.json(
      {
        message: "File uploaded to Cloudinary",
        folder: subfolder
          ? `${CLOUDINARY_WEBINAR_FOLDER}/${subfolder}`
          : CLOUDINARY_WEBINAR_FOLDER,
        file: {
          publicId: uploaded.public_id,
          url: uploaded.secure_url,
          format: uploaded.format,
          resourceType: uploaded.resource_type,
          bytes: uploaded.bytes,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Upload failed.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
