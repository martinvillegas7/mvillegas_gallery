"use client";

import { useState, type FormEvent } from "react";
import { readApiError } from "@/components/admin/session";

export default function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        setError(await readApiError(response, "No se pudo iniciar sesión"));
        return;
      }

      setPassword("");
      onSuccess();
    } catch {
      setError("Error de red. Comprueba tu conexión e inténtalo de nuevo.");
    } finally {
      setSubmitting(false);
    }
  };

  const field =
    "w-full px-4 py-3 border border-border rounded-xl bg-white focus:outline-none focus:border-foreground";

  return (
    <div className="min-h-dvh flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <p className="font-serif italic text-2xl text-center mb-2">Martín Villegas</p>
        <h1 className="font-serif text-3xl text-center mb-8">Administración</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-username" className="block text-sm mb-2">
              Usuario
            </label>
            <input
              id="admin-username"
              type="text"
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
              autoFocus
              className={field}
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="block text-sm mb-2">
              Contraseña
            </label>
            <input
              id="admin-password"
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className={field}
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full px-6 py-3 bg-foreground text-background text-sm rounded-full hover:opacity-85 transition-opacity disabled:opacity-50 cursor-pointer"
          >
            {submitting ? "Comprobando..." : "Entrar"}
          </button>
          {error ? (
            <p className="text-sm text-red-600 text-center" role="alert">
              {error}
            </p>
          ) : null}
        </form>
      </div>
    </div>
  );
}
