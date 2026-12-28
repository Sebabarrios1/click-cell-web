import type { MetadataRoute } from "next";
import { getProductos, usaEjemplo } from "@/lib/catalogo";
import { urlSitio } from "@/lib/sitio";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Si la planilla falla, el mapa sale igual con las páginas fijas.
  const productos = await getProductos().catch(() => []);
  if (usaEjemplo) return [];
  return ["", "/productos", ...productos.map((p) => `/producto/${p.slug}`)].map((ruta) => ({ url: urlSitio() + ruta }));
}
