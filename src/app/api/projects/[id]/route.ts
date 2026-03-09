import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getProjects, updateProject, deleteProject } from "@/lib/projects";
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

function buildUpdates(body: Record<string, unknown>): Record<string, unknown> {
  const updates: Record<string, unknown> = {};
  if (body.title !== undefined) updates.title = sanitizeTitle(body.title);
  if (body.description !== undefined) updates.description = sanitizeDescription(body.description);
  if (body.order !== undefined) updates.order = Number(body.order);
  if (body.url !== undefined) {
    const url = normalizeUrl(body.url);
    if (!isValidHttpsUrl(url)) return { __invalid: "url" };
    updates.url = url;
  }
  if (body.previewImageUrl !== undefined) {
    const raw = typeof body.previewImageUrl === "string" ? body.previewImageUrl.trim() : "";
    if (!raw) {
      updates.previewImageUrl = null;
    } else if (!isValidPreviewUrl(raw)) {
      return { __invalid: "previewImageUrl" };
    } else {
      updates.previewImageUrl = raw.startsWith("/") ? raw : normalizeUrl(raw);
    }
  }
  return updates;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAdmin()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido" }, { status: 400 });
  }

  const updates = buildUpdates(body);
  if ((updates as { __invalid?: string }).__invalid) {
    const invalid = (updates as { __invalid: string }).__invalid;
    return NextResponse.json(
      { error: invalid === "url" ? "URL inválida. Solo HTTPS." : "URL de vista previa inválida." },
      { status: 400 }
    );
  }
  delete (updates as { __invalid?: string }).__invalid;

  const project = updateProject(id, updates as Parameters<typeof updateProject>[1]);
  if (!project) {
    return NextResponse.json({ error: "Proyecto no encontrado" }, { status: 404 });
  }
  return NextResponse.json(project);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAdmin()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { id } = await params;
  const ok = deleteProject(id);
  if (!ok) {
    return NextResponse.json({ error: "Proyecto no encontrado" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
