import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

const ALLOWED_FOLDERS = new Set(["feeds", "achievements", "memories", "projects", "contacts"]);

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const rawFolder = (formData.get("folder") as string | null) || "feeds";
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "feeds";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const filename = `${Date.now()}-${safeName}`;
    const isPdf = safeName.toLowerCase().endsWith(".pdf") || file.type === "application/pdf";

    const uploadDir = isPdf
      ? path.join(process.cwd(), "public", "file")
      : path.join(process.cwd(), "public", "images", folder);

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, filename);
    fs.writeFileSync(filePath, buffer);

    const url = isPdf ? `/file/${filename}` : `/images/${folder}/${filename}`;
    return NextResponse.json({ url });
  } catch (error: unknown) {
    console.error("Upload error:", error);
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
