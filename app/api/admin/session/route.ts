import { NextRequest, NextResponse } from "next/server";
import { isValidSessionToken, SESSION_COOKIE, UI_COOKIE } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ¿Hay una sesión de admin válida?
export async function GET(request: NextRequest) {
  const admin = isValidSessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  const response = NextResponse.json({ admin }, { headers: { "Cache-Control": "no-store" } });
  if (!admin) response.cookies.delete(UI_COOKIE);
  return response;
}

// Cerrar sesión.
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE);
  response.cookies.delete(UI_COOKIE);
  return response;
}
