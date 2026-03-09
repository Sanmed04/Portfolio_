import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import path from "path";
import fs from "fs";

const COOKIE_NAME = "portfolio_admin";
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function isAdmin(): boolean {
  const cookieStore = cookies();
  return cookieStore.get(COOKIE_NAME)?.value === "1";
}

function safeFilename(original: string): string {
  const ext = path.extname(original).toLowerCase() || ".jpg";
  const allowedExt = [".jpg", ".jpeg", ".png", ".webp"];
  const extSafe = allowedExt.includes(ext) ? ext : ".jpg";
  const base = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  return base + extSafe;
}

export async function POST(request: NextRequest) {
  if (!isAdmin()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Formato inválido" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No se envió ninguna imagen" }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Solo se permiten imágenes JPG, PNG o WEBP" },
      { status: 400 }
    );
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: "La imagen no puede superar 2 MB" },
      { status: 400 }
    );
  }

  const dir = path.join(process.cwd(), "public", "previews");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const filename = safeFilename(file.name);
  const filePath = path.join(dir, filename);

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  fs.writeFileSync(filePath, buffer);

  return NextResponse.json({ url: `/previews/${filename}` });
}
