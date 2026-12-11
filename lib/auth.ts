import { createHash, createHmac, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";

// Acceso al admin: usuario + contraseña (variables ADMIN_USERNAME y
// ADMIN_PASSWORD en Vercel). Al entrar se crea una cookie de sesión firmada,
// httpOnly, que dura 8 horas. La contraseña no se guarda en el navegador.

export const SESSION_COOKIE = "admin_session";
// Cookie visible para el navegador, sin secretos: solo indica que hay que
// mostrar la barra de edición (así los visitantes no consultan la sesión).
export const UI_COOKIE = "admin_ui";
const SESSION_HOURS = 8;
const DEFAULT_USERNAME = "mvillegas";

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function safeEqual(a: string, b: string): boolean {
  try {
    return timingSafeEqual(sha256(a), sha256(b));
  } catch {
    return false;
  }
}

export function expectedUsername(): string {
  return (process.env.ADMIN_USERNAME?.trim() || DEFAULT_USERNAME).toLowerCase();
}

export function isValidAdminLogin(username: string | null | undefined, password: string | null | undefined): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !password || !username) return false;
  const userOk = safeEqual(username.trim().toLowerCase(), expectedUsername());
  const passOk = safeEqual(password, expected);
  return userOk && passOk;
}

// Solo para scripts propios (cabecera x-admin-password).
export function isValidAdminPassword(password: string | null | undefined): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !password) return false;
  return safeEqual(password, expected);
}

// La firma depende de la contraseña: si se cambia, se cierran todas las sesiones.
function sessionSecret(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  return password ? `${password}::mv-admin-session::${expectedUsername()}` : null;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createSessionToken(): { token: string; maxAge: number } | null {
  const secret = sessionSecret();
  if (!secret) return null;
  const maxAge = SESSION_HOURS * 3600;
  const payload = `v1.${Date.now() + maxAge * 1000}`;
  return { token: `${payload}.${sign(payload, secret)}`, maxAge };
}

export function isValidSessionToken(token: string | undefined): boolean {
  const secret = sessionSecret();
  if (!secret || !token) return false;
  const lastDot = token.lastIndexOf(".");
  if (lastDot < 0) return false;
  const payload = token.slice(0, lastDot);
  const signature = token.slice(lastDot + 1);
  if (!safeEqual(signature, sign(payload, secret))) return false;
  const [version, expires] = payload.split(".");
  return version === "v1" && Number(expires) > Date.now();
}

// Una petición con la cookie de sesión solo vale si viene de la propia web
// (evita que otra página guarde cambios en nombre del admin).
function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return request.method === "GET";
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export function requireAdmin(request: NextRequest): boolean {
  const header = request.headers.get("x-admin-password");
  if (header) return isValidAdminPassword(header);
  return isSameOrigin(request) && isValidSessionToken(request.cookies.get(SESSION_COOKIE)?.value);
}

export function unauthorizedResponse(message = "No autorizado"): NextResponse {
  return NextResponse.json({ error: message }, { status: 401 });
}

// Freno a quien intente adivinar la contraseña: tras 5 intentos fallidos
// desde la misma dirección, 15 minutos de bloqueo.
const MAX_FAILURES = 5;
const BLOCK_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; until: number }>();

export function clientIp(request: NextRequest): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "desconocida";
}

export function isBlocked(ip: string): boolean {
  const entry = failures.get(ip);
  return Boolean(entry && entry.count >= MAX_FAILURES && entry.until > Date.now());
}

export function registerFailure(ip: string) {
  const entry = failures.get(ip);
  const fresh = !entry || entry.until < Date.now();
  failures.set(ip, { count: fresh ? 1 : entry.count + 1, until: Date.now() + BLOCK_MS });
}

export function clearFailures(ip: string) {
  failures.delete(ip);
}
