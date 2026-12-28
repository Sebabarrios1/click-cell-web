import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { usaEjemplo } from "@/lib/catalogo";
import { urlSitio } from "@/lib/sitio";

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  // Con el catálogo de ejemplo no se bloquea el acceso: Google tiene que poder entrar para leer el noindex.
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: usaEjemplo ? undefined : `${urlSitio()}/sitemap.xml`,
  };
}
