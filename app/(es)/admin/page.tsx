"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import LoginForm from "@/components/admin/login-form";
import AdminDashboard from "@/components/admin/admin-dashboard";
import { checkAdminSession } from "@/components/admin/session";

function AdminEntry() {
  const params = useSearchParams();
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState(false);
  const initialTab = params.get("tab") === "blog" ? "blog" : "fotos";

  useEffect(() => {
    void checkAdminSession().then((value) => {
      setAdmin(value);
      setReady(true);
    });
  }, []);

  if (!ready) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <p className="text-muted-foreground">Cargando...</p>
      </div>
    );
  }

  if (!admin) {
    return <LoginForm onSuccess={() => window.location.replace("/admin")} />;
  }

  return <AdminDashboard initialTab={initialTab} />;
}

// Entrada del admin: si no hay sesión, pide usuario y contraseña.
// Con sesión abierta muestra las pestañas de fotos y blog.
export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center">
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      }
    >
      <AdminEntry />
    </Suspense>
  );
}
