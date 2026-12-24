import type { Metadata, Viewport } from "next";
import Link from "next/link";
import NavLink from "@/components/NavLink";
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
          <Link href="/" className="brand">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2.5c3.6 4.3 6.5 7.7 6.5 11.4A6.5 6.5 0 0 1 12 20.4a6.5 6.5 0 0 1-6.5-6.5C5.5 10.2 8.4 6.8 12 2.5z" />
            </svg>
            Río Vivo HN
          </Link>
          <nav aria-label="Principal">
            <NavLink href="/">Reportar</NavLink>
            <NavLink href="/mapa">Mapa</NavLink>
            <NavLink href="/panel">Alcaldías</NavLink>
          </nav>
        </header>
        <main>{children}</main>
        <footer>Río Vivo HN · GenHacks · Mapas © colaboradores de OpenStreetMap</footer>
      </body>
    </html>
  );
}
