import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const SAFE_FOLDER_PATTERN = /^[a-zA-Z0-9_-]+$/;
const BASE_DIR = path.resolve(process.cwd(), "public", "ProjectDetails");

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const folder = (searchParams.get("folder") ?? "").trim();

    if (!folder || !SAFE_FOLDER_PATTERN.test(folder)) {
      return NextResponse.json({ message: "Invalid folder" }, { status: 400 });
    }

    const dirPath = path.resolve(BASE_DIR, folder);
    if (!dirPath.startsWith(BASE_DIR + path.sep)) {
      return NextResponse.json({ message: "Invalid folder" }, { status: 400 });
    }

    const files = fs.readdirSync(dirPath);
    const images = files
      .filter((file) => /\.(png|jpe?g|webp|gif|svg)$/i.test(file))
      .map((file) => `/ProjectDetails/${folder}/${file}`);

    return NextResponse.json(images);
  } catch {
    return NextResponse.json([], { status: 404 });
  }
}
