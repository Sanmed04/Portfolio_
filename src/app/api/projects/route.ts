import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getProjects, addProject } from "@/lib/projects";
import {
  isValidHttpsUrl,
  isValidPreviewUrl,
  sanitizeTitle,
  sanitizeDescription,
  normalizeUrl,
} from "@/lib/validation";

const COOKIE_NAME = "portfolio_admin";

function isAdmin(): boolean {
  const cookieStore = cookies();
  return cookieStore.get(COOKIE_NAME)?.value === "1";
}

export async function GET() {
  const projects = getProjects();
  return NextResponse.json(projects);
}

export async function POST(request: NextRequest) {
  if (!isAdmin()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  let body: { title?: unknown; description?: unknown; url?: unknown; previewImageUrl?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido" }, { status: 400 });
  }

  const url = normalizeUrl(body.url);
  if (!body.title || typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json({ error: "Faltan título o URL" }, { status: 400 });
  }
  if (!isValidHttpsUrl(url)) {
    return NextResponse.json(
      { error: "URL inválida. Solo se permiten enlaces HTTPS." },
      { status: 400 }
    );
  }
  if (body.previewImageUrl !== undefined && body.previewImageUrl !== "" && !isValidPreviewUrl(body.previewImageUrl)) {
    return NextResponse.json(
      { error: "URL de imagen inválida. Usá una URL HTTPS o subí una imagen." },
      { status: 400 }
    );
  }

  const rawPreview =
    body.previewImageUrl && typeof body.previewImageUrl === "string" ? body.previewImageUrl.trim() : "";
  const previewImageUrl = rawPreview
    ? rawPreview.startsWith("/")
      ? rawPreview
      : normalizeUrl(rawPreview)
    : undefined;

  const project = addProject({
    title: sanitizeTitle(body.title),
    description: sanitizeDescription(body.description),
    url,
    previewImageUrl,
  });
  return NextResponse.json(project);
}
