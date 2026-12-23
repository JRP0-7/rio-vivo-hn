import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Río Vivo HN",
  description: "Reportes ciudadanos de contaminación en ríos de Honduras",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header>
          <strong>Río Vivo HN</strong>
          <nav>
            <Link href="/">Reportar</Link>
            <Link href="/mapa">Mapa</Link>
            <Link href="/panel">Alcaldías</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
