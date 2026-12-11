import { NextRequest, NextResponse } from "next/server";
import {
  clearFailures,
  clientIp,
  createSessionToken,
  isBlocked,
  isValidAdminLogin,
  registerFailure,
  SESSION_COOKIE,
  UI_COOKIE,
} from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request: NextRequest) {
  if (!process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "El acceso al admin no está configurado" }, { status: 500 });
  }

  const ip = clientIp(request);
  if (isBlocked(ip)) {
    return NextResponse.json(
      { error: "Demasiados intentos. Espera 15 minutos e inténtalo de nuevo." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "No se pudo leer el formulario" }, { status: 400 });
  }

  const username = isRecord(body) && typeof body.username === "string" ? body.username : "";
  const password = isRecord(body) && typeof body.password === "string" ? body.password : "";

  if (!isValidAdminLogin(username, password)) {
    registerFailure(ip);
    await wait(800);
    return NextResponse.json({ error: "Usuario o contraseña incorrectos" }, { status: 401 });
  }

  clearFailures(ip);
  const session = createSessionToken();
  if (!session) {
    return NextResponse.json({ error: "El acceso al admin no está configurado" }, { status: 500 });
  }

  const response = NextResponse.json({ ok: true });
  const secure = process.env.NODE_ENV === "production";
  response.cookies.set(SESSION_COOKIE, session.token, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: session.maxAge,
  });
  response.cookies.set(UI_COOKIE, "1", { secure, sameSite: "strict", path: "/", maxAge: session.maxAge });
  return response;
}
