import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

export interface AchievementItem {
  id: string;
  title: string;
  date: string;
  image: string;
  descriptionEn?: string;
  descriptionId?: string;
  organizer?: string;
  location?: string;
  role?: string;
  topic?: string;
  duration?: string;
  documentation?: string[];
}

const DATA_FILE = path.join(process.cwd(), "src", "data", "achievements.json");

function readData(): AchievementItem[] {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
  } catch (err) {
    console.error("Error reading achievements.json:", err);
    return [];
  }
}

function writeData(items: AchievementItem[]) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), "utf-8");
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || `cert-${Date.now()}`;
}

export async function GET() {
  return NextResponse.json(readData());
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const items = readData();

    const baseId = slugify(body.id || body.title || "certificate");
    let uniqueId = baseId;
    let counter = 1;
    while (items.some((item) => item.id === uniqueId)) {
      uniqueId = `${baseId}-${counter++}`;
    }

    const newItem: AchievementItem = {
      id: uniqueId,
      title: String(body.title || "Untitled Certificate").trim(),
      date: String(body.date || "N/A").trim(),
      image: String(body.image || "").trim(),
      descriptionEn: String(body.descriptionEn || "").trim(),
      descriptionId: String(body.descriptionId || "").trim(),
      organizer: String(body.organizer || "N/A").trim(),
      location: String(body.location || "N/A").trim(),
      role: String(body.role || "Participant").trim(),
      topic: String(body.topic || "N/A").trim(),
      duration: String(body.duration || "N/A").trim(),
      documentation: Array.isArray(body.documentation)
        ? body.documentation.map((d: unknown) => String(d).trim()).filter(Boolean)
        : [],
    };

    items.unshift(newItem);
    writeData(items);

    return NextResponse.json({ success: true, item: newItem }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create achievement";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const items = readData();
    const index = items.findIndex((item) => item.id === body.id);

    if (index === -1) {
      return NextResponse.json({ error: "Achievement not found" }, { status: 404 });
    }

    items[index] = {
      ...items[index],
      title: body.title !== undefined ? String(body.title).trim() : items[index].title,
      date: body.date !== undefined ? String(body.date).trim() : items[index].date,
      image: body.image !== undefined ? String(body.image).trim() : items[index].image,
      descriptionEn: body.descriptionEn !== undefined ? String(body.descriptionEn).trim() : items[index].descriptionEn,
      descriptionId: body.descriptionId !== undefined ? String(body.descriptionId).trim() : items[index].descriptionId,
      organizer: body.organizer !== undefined ? String(body.organizer).trim() : items[index].organizer,
      location: body.location !== undefined ? String(body.location).trim() : items[index].location,
      role: body.role !== undefined ? String(body.role).trim() : items[index].role,
      topic: body.topic !== undefined ? String(body.topic).trim() : items[index].topic,
      duration: body.duration !== undefined ? String(body.duration).trim() : items[index].duration,
      documentation: Array.isArray(body.documentation)
        ? body.documentation.map((d: unknown) => String(d).trim()).filter(Boolean)
        : items[index].documentation,
    };

    writeData(items);
    return NextResponse.json({ success: true, item: items[index] });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update achievement";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing id parameter" }, { status: 400 });
    }

    const items = readData();
    const filtered = items.filter((item) => item.id !== id);

    if (filtered.length === items.length) {
      return NextResponse.json({ error: "Achievement not found" }, { status: 404 });
    }

    writeData(filtered);
    return NextResponse.json({ success: true, message: "Achievement deleted" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete achievement";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

