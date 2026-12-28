import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import Papa from "papaparse";
import { TIENDA } from "./config";
import { COMBOS, sinAcentos, slugify, type Mascota, type Producto, type Talle } from "./producto";

type Fila = Record<string, string>;

async function leerCsv() {
  if (!TIENDA.planillaCsv) {
    return readFile(path.join(process.cwd(), "data", "catalogo-ejemplo.csv"), "utf8");
  }
  const res = await fetch(TIENDA.planillaCsv, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`No se pudo leer la planilla (${res.status})`);
  return res.text();
}

// Acepta 10500, $10.500 y 10.500,00
function numero(texto: string) {
  let t = texto.replace(/[^\d.,]/g, "");
  if (t.includes(",") || !/\.\d{1,2}$/.test(t)) t = t.replace(/\./g, "").replace(",", ".");
  return parseFloat(t) || 0;
}

const lista = (texto: string, separador = ",") => texto.split(separador).map((s) => s.trim()).filter(Boolean);
const esSi = (texto: string) => sinAcentos(texto) === "si";
// Stock: "SI" o una cantidad mayor a cero.
const hayStock = (texto: string) => esSi(texto) || parseFloat(texto) > 0;

// "S, M, L" o, si el precio cambia por talle, "S: 9000, M: 10500"
function leerTalles(texto: string, precioBase: number): Talle[] {
  return lista(texto).map((t) => {
    const [nombre, precio] = t.split(":").map((s) => s.trim());
    return { nombre, precio: precio ? numero(precio) : precioBase };
  });
}

function leerMascotas(texto: string): Mascota[] {
  const t = sinAcentos(texto);
  const m = (["perro", "gato"] as const).filter((x) => t.includes(x));
  return m.length ? m : ["perro", "gato"];
}

export const getProductos = cache(async (): Promise<Producto[]> => {
  const { data, meta } = Papa.parse<Fila>(await leerCsv(), { header: true, skipEmptyLines: true });
  const columnas = meta.fields ?? [];
  const buscar = (...inicios: string[]) =>
    columnas.find((c) => inicios.some((i) => sinAcentos(c).startsWith(i)));

  const col = {
    nombre: buscar("producto", "nombre"), mascota: buscar("mascota"), categoria: buscar("categoria"),
    precio: buscar("precio"), descuento: buscar("descuento"), colores: buscar("color"),
    talles: buscar("talle"), descripcion: buscar("descrip"), incluye: buscar("incluye"),
    destacado: buscar("destacado"), stock: buscar("stock"), fotos: buscar("imagen", "foto", "url"),
  };
  if (!col.nombre || !col.precio) throw new Error("La planilla necesita las columnas Producto y Precio");

  const usados = new Set<string>();
  const productos: Producto[] = [];

  for (const fila of data) {
    const valor = (c: keyof typeof col) => (col[c] ? fila[col[c]] ?? "" : "").trim();
    const nombre = valor("nombre");
    if (!nombre || (col.stock && !hayStock(valor("stock")))) continue;

    const base = numero(valor("precio"));
    const talles = leerTalles(valor("talles"), base);
    if (talles.length ? talles.some((t) => !t.precio) : !base) {
      console.warn(`Catálogo: "${nombre}" no se muestra porque le falta el precio`);
      continue;
    }

    let slug = slugify(nombre) || "producto";
    for (let n = 2; usados.has(slug); n++) slug = `${slugify(nombre)}-${n}`;
    usados.add(slug);

    const categoria = valor("categoria") || "Otros";
    productos.push({
      slug,
      nombre,
      mascotas: leerMascotas(valor("mascota")),
      categoria: { slug: slugify(categoria), nombre: categoria },
      precio: base,
      descuento: Math.min(numero(valor("descuento")), 99),
      colores: lista(valor("colores")),
      talles,
      descripcion: valor("descripcion"),
      incluye: lista(valor("incluye")),
      destacado: esSi(valor("destacado")),
      fotos: lista(valor("fotos")),
    });
  }
  return productos;
});

export function categoriasDe(productos: Producto[]) {
  const mapa = new Map(productos.map((p) => [p.categoria.slug, p.categoria]));
  mapa.delete(COMBOS);
  return [...mapa.values()];
}
