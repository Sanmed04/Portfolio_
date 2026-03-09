import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSiteConfig, saveSiteConfig } from "@/lib/site";
import { sanitizeIntro } from "@/lib/validation";

const COOKIE_NAME = "portfolio_admin";

function isAdmin(): boolean {
  const cookieStore = cookies();
  return cookieStore.get(COOKIE_NAME)?.value === "1";
}

export async function GET() {
  const config = getSiteConfig();
  return NextResponse.json(config);
}

export async function PATCH(request: NextRequest) {
  if (!isAdmin()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  let body: { intro?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido" }, { status: 400 });
  }
  const intro = sanitizeIntro(body.intro);
  const config = getSiteConfig();
  config.intro = intro;
  saveSiteConfig(config);
  return NextResponse.json(config);
}
