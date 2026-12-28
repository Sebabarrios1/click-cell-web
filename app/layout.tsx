import type { Metadata } from "next";
import { Figtree, Gabarito } from "next/font/google";
import Link from "next/link";
import { Cabecera } from "@/components/Cabecera";
import { CarritoProvider } from "@/components/Carrito";
import { getProductos, usaEjemplo } from "@/lib/catalogo";
import { linkWhatsApp, TIENDA } from "@/lib/config";
import { urlSitio } from "@/lib/sitio";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const gabarito = Gabarito({ variable: "--font-gabarito", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(urlSitio()),
  title: { default: `${TIENDA.nombre} | ${TIENDA.bajada} para perros y gatos`, template: `%s | ${TIENDA.nombre}` },
  description: TIENDA.descripcion,
  openGraph: { type: "website", locale: "es_AR", siteName: TIENDA.nombre },
  twitter: { card: "summary_large_image" },
  // Los productos inventados no tienen que aparecer en buscadores.
  robots: usaEjemplo ? { index: false, follow: false } : undefined,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Si falla, cada página muestra el error y el carrito guardado no se toca.
  const productos = await getProductos().catch(() => null);
  return (
    <html lang="es-AR" className={`${figtree.variable} ${gabarito.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <CarritoProvider catalogo={productos}>
          {usaEjemplo && <p className="bg-tinta px-5 py-2 text-center text-sm text-white">Catálogo de ejemplo: productos y precios de prueba</p>}
          <Cabecera />
          <main className="flex-1">{children}</main>
          <footer className="bg-tinta text-white">
            <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1fr_auto] md:px-8">
              <div>
                <p className="titulo text-4xl">{TIENDA.nombre}</p>
                <p className="mt-2 text-lg font-semibold text-hoja">{TIENDA.bajada}</p>
                <p className="mt-3 max-w-sm text-white/80">{TIENDA.descripcion}</p>
              </div>
              <ul className="space-y-1 text-lg [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:hover:underline">
                <li><Link href="/productos">Todos los productos</Link></li>
                <li><a href={linkWhatsApp("¡Hola! Tengo una consulta.")} target="_blank" rel="noopener">Escribinos por WhatsApp</a></li>
                {TIENDA.instagram && <li><a href={`https://instagram.com/${TIENDA.instagram}`} target="_blank" rel="noopener">Instagram</a></li>}
              </ul>
              <p className="text-sm text-white/70">Diseño y desarrollo web por <a className="underline" href="https://www.linkedin.com/in/roberto-sebastian-barrios/" target="_blank" rel="noopener">Sebastián Barrios</a></p>
            </div>
          </footer>
        </CarritoProvider>
      </body>
    </html>
  );
}
