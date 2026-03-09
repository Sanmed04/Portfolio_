import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isLoginRateLimited, recordLoginAttempt } from "@/lib/rateLimit";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin";
const COOKIE_NAME = "portfolio_admin";
const COOKIE_VALUE = "1";

export async function POST(request: NextRequest) {
  if (isLoginRateLimited(request)) {
    return NextResponse.json(
      { error: "Demasiados intentos. Esperá 15 minutos." },
      { status: 429 }
    );
  }

  let body: { password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido" }, { status: 400 });
  }

  const password = typeof body.password === "string" ? body.password : "";
  const success = password.length > 0 && password === ADMIN_PASSWORD;
  recordLoginAttempt(request, success);

  if (success) {
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, COOKIE_VALUE, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 días
      path: "/",
    });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ ok: false }, { status: 401 });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  return NextResponse.json({ ok: true });
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME);
  return NextResponse.json({ admin: token?.value === COOKIE_VALUE });
}
