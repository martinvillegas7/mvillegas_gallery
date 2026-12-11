"use client";

import { useEffect, useState } from "react";
import LoginForm from "@/components/admin/login-form";
import { checkAdminSession } from "@/components/admin/session";

// Entrada del admin: después de iniciar sesión se abre la web normal en modo
// edición, con un lápiz en cada texto y foto que se puede cambiar.
export default function AdminPage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void checkAdminSession().then((admin) => {
      if (admin) window.location.replace("/");
      else setReady(true);
    });
  }, []);

  if (!ready) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <p className="text-muted-foreground">Cargando...</p>
      </div>
    );
  }

  return <LoginForm onSuccess={() => window.location.replace("/")} />;
}
