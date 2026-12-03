import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

export interface ContactItem {
  id: string;
  name: string;
  icon: string;
  href: string;
  customIcon?: string | null;
}

const DATA_FILE = path.join(process.cwd(), "src", "data", "contacts.json");

function readData(): ContactItem[] {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
  } catch (err) {
    console.error("Error reading contacts.json:", err);
    return [];
  }
}

function writeData(items: ContactItem[]) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), "utf-8");
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || `contact-${Date.now()}`;
}

export async function GET() {
  return NextResponse.json(readData());
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const items = readData();

    const baseId = slugify(body.id || body.name || "contact");
    let uniqueId = baseId;
    let counter = 1;
    while (items.some((item) => item.id === uniqueId)) {
      uniqueId = `${baseId}-${counter++}`;
    }

    const newItem: ContactItem = {
      id: uniqueId,
      name: String(body.name || "Untitled Link").trim(),
      icon: String(body.icon || "link").trim(),
      href: String(body.href || "#").trim(),
      customIcon: body.customIcon ? String(body.customIcon).trim() : null,
    };

    items.push(newItem);
    writeData(items);

    return NextResponse.json({ success: true, item: newItem }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create contact";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const items = readData();
    const index = items.findIndex((item) => item.id === body.id);

    if (index === -1) {
      return NextResponse.json({ error: "Contact not found" }, { status: 404 });
    }

    items[index] = {
      ...items[index],
      name: body.name !== undefined ? String(body.name).trim() : items[index].name,
      icon: body.icon !== undefined ? String(body.icon).trim() : items[index].icon,
      href: body.href !== undefined ? String(body.href).trim() : items[index].href,
      customIcon:
        body.customIcon !== undefined
          ? body.customIcon
            ? String(body.customIcon).trim()
            : null
          : items[index].customIcon,
    };

    writeData(items);
    return NextResponse.json({ success: true, item: items[index] });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update contact";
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
      return NextResponse.json({ error: "Contact not found" }, { status: 404 });
    }

    writeData(filtered);
    return NextResponse.json({ success: true, message: "Contact deleted" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete contact";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

