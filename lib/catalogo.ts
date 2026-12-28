import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import { cache } from "react";
import { TIENDA } from "./config";
import { leerPlanilla } from "./planilla";
import { COMBOS, type Producto } from "./producto";

const url = process.env.CATALOGO_CSV_URL || TIENDA.planillaCsv;
export const usaEjemplo = !url;

async function leerCsv() {
  if (!url) return readFile(path.join(process.cwd(), "data", "catalogo-ejemplo.csv"), "utf8");
  const res = await fetch(url, { next: { revalidate: 60 }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`No se pudo leer la planilla (${res.status})`);
  return res.text();
}

export const getProductos = cache(async (): Promise<Producto[]> => {
  // Se lee en cada visita (con la planilla en caché 60 s) y no durante el build,
  // así una falla de Google muestra el error con reintento y no frena una publicación.
  await connection();
  return leerPlanilla(await leerCsv(), (m) => console.warn(`[catálogo] ${m}`));
});

export function categoriasDe(productos: Producto[]) {
  const mapa = new Map(productos.map((p) => [p.categoria.slug, p.categoria]));
  mapa.delete(COMBOS);
  return [...mapa.values()];
}
