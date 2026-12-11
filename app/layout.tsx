import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, Bodoni_Moda } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
})

const SITE_URL = "https://mvillegas-gallery.vercel.app"
const OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "Martín Villegas, fotógrafo en Medellín y París" }

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Martín Villegas · Fotógrafo de eventos, retratos y mascotas en Medellín",
  description:
    "Fotógrafo en Medellín: eventos sociales y corporativos, retratos personales y de marca, sesiones con mascotas. Fotos naturales, con estilo y entrega rápida.",
  openGraph: {
    title: "Martín Villegas · Fotógrafo en Medellín",
    description: "Eventos, retratos y mascotas en Medellín. Street style en Paris Fashion Week y fauna salvaje en África.",
    url: "/",
    siteName: "Martín Villegas Fotografía",
    locale: "es_CO",
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Martín Villegas · Fotógrafo en Medellín",
    description: "Eventos, retratos, mascotas, naturaleza y viajes. Medellín y París.",
    images: [OG_IMAGE.url],
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className={`${inter.variable} ${bodoni.variable} font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
