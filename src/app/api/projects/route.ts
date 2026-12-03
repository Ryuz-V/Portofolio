import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

export interface ProjectItem {
  id: string;
  name: string;
  subtitle: string;
  tag: string;
  color: string;
  thumbnail: string;
  type?: "code" | "preview";
  code?: string;
  language?: string;
  description: { EN: string; ID: string };
  tags: string[];
  github: {
    repo: string;
    docs: string;
    language: string;
    commits: string;
    stargazers: string;
    created: string;
  };
  personalComment: { EN: string; ID: string };
  liveDemoUrl?: string;
}

const DATA_FILE = path.join(process.cwd(), "src", "data", "projects.json");

function readData(): ProjectItem[] {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
  } catch (err) {
    console.error("Error reading projects.json:", err);
    return [];
  }
}

function writeData(items: ProjectItem[]) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), "utf-8");
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || `project-${Date.now()}`;
}

export async function GET() {
  return NextResponse.json(readData());
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const items = readData();

    const baseId = slugify(body.id || body.name || "project");
    let uniqueId = baseId;
    let counter = 1;
    while (items.some((item) => item.id === uniqueId)) {
      uniqueId = `${baseId}-${counter++}`;
    }

    const newItem: ProjectItem = {
      id: uniqueId,
      name: String(body.name || "Untitled Project").trim(),
      subtitle: String(body.subtitle || "").trim(),
      tag: String(body.tag || "Website").trim(),
      color: String(body.color || "#00bbfa").trim(),
      thumbnail: String(body.thumbnail || "").trim(),
      type: body.type === "code" ? "code" : "preview",
      code: body.code ? String(body.code) : undefined,
      language: body.language ? String(body.language).trim() : undefined,
      description: {
        EN: String(body.description?.EN || "").trim(),
        ID: String(body.description?.ID || "").trim(),
      },
      tags: Array.isArray(body.tags)
        ? body.tags.map((t: unknown) => String(t).trim()).filter(Boolean)
        : [],
      github: {
        repo: String(body.github?.repo || "N/A").trim(),
        docs: String(body.github?.docs || "N/A").trim(),
        language: String(body.github?.language || "N/A").trim(),
        commits: String(body.github?.commits || "N/A").trim(),
        stargazers: String(body.github?.stargazers || "N/A").trim(),
        created: String(body.github?.created || "N/A").trim(),
      },
      personalComment: {
        EN: String(body.personalComment?.EN || "").trim(),
        ID: String(body.personalComment?.ID || "").trim(),
      },
      liveDemoUrl: body.liveDemoUrl ? String(body.liveDemoUrl).trim() : undefined,
    };

    items.unshift(newItem);
    writeData(items);

    return NextResponse.json({ success: true, item: newItem }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create project";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const items = readData();
    const index = items.findIndex((item) => item.id === body.id);

    if (index === -1) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const existing = items[index];
    items[index] = {
      ...existing,
      name: body.name !== undefined ? String(body.name).trim() : existing.name,
      subtitle: body.subtitle !== undefined ? String(body.subtitle).trim() : existing.subtitle,
      tag: body.tag !== undefined ? String(body.tag).trim() : existing.tag,
      color: body.color !== undefined ? String(body.color).trim() : existing.color,
      thumbnail: body.thumbnail !== undefined ? String(body.thumbnail).trim() : existing.thumbnail,
      type: body.type !== undefined ? (body.type === "code" ? "code" : "preview") : existing.type,
      code: body.code !== undefined ? (body.code ? String(body.code) : undefined) : existing.code,
      language: body.language !== undefined ? (body.language ? String(body.language).trim() : undefined) : existing.language,
      description: body.description
        ? {
            EN: String(body.description.EN ?? existing.description.EN).trim(),
            ID: String(body.description.ID ?? existing.description.ID).trim(),
          }
        : existing.description,
      tags: Array.isArray(body.tags)
        ? body.tags.map((t: unknown) => String(t).trim()).filter(Boolean)
        : existing.tags,
      github: body.github
        ? {
            repo: String(body.github.repo ?? existing.github.repo).trim(),
            docs: String(body.github.docs ?? existing.github.docs).trim(),
            language: String(body.github.language ?? existing.github.language).trim(),
            commits: String(body.github.commits ?? existing.github.commits).trim(),
            stargazers: String(body.github.stargazers ?? existing.github.stargazers).trim(),
            created: String(body.github.created ?? existing.github.created).trim(),
          }
        : existing.github,
      personalComment: body.personalComment
        ? {
            EN: String(body.personalComment.EN ?? existing.personalComment.EN).trim(),
            ID: String(body.personalComment.ID ?? existing.personalComment.ID).trim(),
          }
        : existing.personalComment,
      liveDemoUrl:
        body.liveDemoUrl !== undefined
          ? body.liveDemoUrl
            ? String(body.liveDemoUrl).trim()
            : undefined
          : existing.liveDemoUrl,
    };

    writeData(items);
    return NextResponse.json({ success: true, item: items[index] });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update project";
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
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    writeData(filtered);
    return NextResponse.json({ success: true, message: "Project deleted" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete project";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

