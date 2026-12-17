// La sesión del admin vive en una cookie httpOnly que pone el servidor al
// entrar; el navegador no guarda la contraseña.

export const UI_COOKIE = "admin_ui";

export function hasAdminUiCookie(): boolean {
  return typeof document !== "undefined" && document.cookie.split("; ").some((item) => item === `${UI_COOKIE}=1`);
}

export async function adminFetch(input: string, init: RequestInit = {}): Promise<Response> {
  return fetch(input, { ...init, credentials: "same-origin" });
}

// Las escrituras del admin van de una en una: si no, dos cambios seguidos
// pueden leer el mismo JSON y el segundo pisa al primero.
let writeQueue: Promise<unknown> = Promise.resolve();

export function enqueueAdminWrite<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task);
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export async function checkAdminSession(): Promise<boolean> {
  try {
    const response = await fetch("/api/admin/session", { cache: "no-store", credentials: "same-origin" });
    const data: unknown = await response.json();
    return typeof data === "object" && data !== null && "admin" in data && data.admin === true;
  } catch {
    return false;
  }
}

export async function logoutAdmin(): Promise<void> {
  await fetch("/api/admin/session", { method: "DELETE", credentials: "same-origin" }).catch(() => {});
}

export async function readApiError(response: Response, fallback: string): Promise<string> {
  try {
    const data: unknown = await response.json();
    if (typeof data === "object" && data !== null && "error" in data && typeof data.error === "string") {
      return data.error;
    }
  } catch {
    // ignore JSON parse errors
  }
  return fallback;
}
