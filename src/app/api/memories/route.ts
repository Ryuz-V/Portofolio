import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

export interface MemoryItem {
  id: number;
  title: string;
  date: string;
  location: string;
  category: string;
  image: string | null;
  captionEn: string;
  captionId: string;
}

const DATA_FILE = path.join(process.cwd(), "src", "data", "memories.json");

function readData(): MemoryItem[] {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
  } catch (err) {
    console.error("Error reading memories.json:", err);
    return [];
  }
}

function writeData(items: MemoryItem[]) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), "utf-8");
}

export async function GET() {
  return NextResponse.json(readData());
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const items = readData();
    const maxId = items.reduce((max, m) => (m.id > max ? m.id : max), 0);

    const newItem: MemoryItem = {
      id: maxId + 1,
      title: String(body.title || "Untitled Memory").trim(),
      date:
        String(body.date || "").trim() ||
        new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
      location: String(body.location || "").trim(),
      category: String(body.category || "Moment").trim(),
      image: body.image ? String(body.image).trim() : null,
      captionEn: String(body.captionEn || "").trim(),
      captionId: String(body.captionId || "").trim(),
    };

    items.unshift(newItem);
    writeData(items);

    return NextResponse.json({ success: true, item: newItem }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create memory";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const items = readData();
    const index = items.findIndex((item) => item.id === Number(body.id));

    if (index === -1) {
      return NextResponse.json({ error: "Memory not found" }, { status: 404 });
    }

    items[index] = {
      ...items[index],
      title: body.title !== undefined ? String(body.title).trim() : items[index].title,
      date: body.date !== undefined ? String(body.date).trim() : items[index].date,
      location: body.location !== undefined ? String(body.location).trim() : items[index].location,
      category: body.category !== undefined ? String(body.category).trim() : items[index].category,
      image: body.image !== undefined ? (body.image ? String(body.image).trim() : null) : items[index].image,
      captionEn: body.captionEn !== undefined ? String(body.captionEn).trim() : items[index].captionEn,
      captionId: body.captionId !== undefined ? String(body.captionId).trim() : items[index].captionId,
    };

    writeData(items);
    return NextResponse.json({ success: true, item: items[index] });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update memory";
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
    const filtered = items.filter((item) => item.id !== Number(id));

    if (filtered.length === items.length) {
      return NextResponse.json({ error: "Memory not found" }, { status: 404 });
    }

    writeData(filtered);
    return NextResponse.json({ success: true, message: "Memory deleted" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete memory";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

