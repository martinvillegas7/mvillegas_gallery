// La versión de un JSON guardado en Blob. Sirve para no pisar un cambio
// más nuevo con una lectura vieja.

export function updatedAtOf(value: unknown): number {
  if (typeof value !== "object" || value === null || !("updatedAt" in value)) {
    return 0;
  }

  const version = (value as { updatedAt?: unknown }).updatedAt;
  return typeof version === "number" && Number.isFinite(version) ? version : 0;
}

export function newerByUpdatedAt<T>(
  local: T | null,
  remote: T | null,
  version: (value: T) => number,
): T | null {
  if (local == null) return remote;
  if (remote == null) return local;
  return version(local) > version(remote) ? local : remote;
}

// El cliente manda la versión que tenía en pantalla. Si el servidor ya
// avanzó, ese guardado está viejo y no debe reemplazar el más reciente.
export function isStaleVersion(client: number, server: number): boolean {
  return Number.isFinite(client) && Number.isFinite(server) && client < server;
}
