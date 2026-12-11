"use client";

import { useEffect, useState } from "react";
import LoginForm from "@/components/admin/login-form";
import { markAdminValidated } from "@/components/admin/edit-mode";
import { clearAdminPassword, getStoredAdminPassword, storeAdminPassword } from "@/components/admin/session";

// Entrada del admin: después de iniciar sesión se abre la web normal en modo
// edición, con un lápiz en cada texto y foto que se puede cambiar.
export default function AdminPage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = getStoredAdminPassword();
    if (!stored) {
      setReady(true);
      return;
    }
    fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: stored }),
    })
      .then((response) => {
        if (response.ok) {
          markAdminValidated();
          window.location.replace("/");
        } else {
          clearAdminPassword();
          setReady(true);
        }
      })
      .catch(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <p className="text-muted-foreground">Cargando...</p>
      </div>
    );
  }

  return (
    <LoginForm
      onSuccess={(password) => {
        storeAdminPassword(password);
        markAdminValidated();
        window.location.replace("/");
      }}
    />
  );
}
