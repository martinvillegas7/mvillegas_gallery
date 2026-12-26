"use client";

import { Analytics, type AnalyticsProps } from "@vercel/analytics/next";
import { hasAdminUiCookie } from "@/components/admin/session";

type BeforeSendEvent = Parameters<NonNullable<AnalyticsProps["beforeSend"]>>[0];

// Las visitas de Martín no se cuentan: ni las páginas de /admin, ni las que
// abre con la sesión de admin, ni las de cualquier navegador donde haya
// entrado alguna vez como admin (queda una marca en ese navegador).
const OWNER_KEY = "no-contar-visitas";

function isOwner(): boolean {
  try {
    if (hasAdminUiCookie()) {
      window.localStorage.setItem(OWNER_KEY, "1");
      return true;
    }
    return window.localStorage.getItem(OWNER_KEY) === "1";
  } catch {
    return false;
  }
}

function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url);
  if (url.pathname.startsWith("/admin") || url.searchParams.has("admin")) return null;
  if (isOwner()) return null;
  return event;
}

export default function SiteAnalytics() {
  return <Analytics beforeSend={beforeSend} />;
}
