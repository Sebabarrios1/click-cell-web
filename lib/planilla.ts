import Papa from "papaparse";
import { sinAcentos, slugify, type Mascota, type Producto, type Talle } from "./producto";

const lista = (texto: string) => texto.split(",").map((s) => s.trim()).filter(Boolean);
const esSi = (texto: string) => sinAcentos(texto) === "si";

// Acepta 12500, $12.500 y 12.500,50. Lo ambiguo (12,500 o 12500.50) devuelve null:
// es preferible no publicar un producto a publicarlo con el precio equivocado.
export function leerPrecio(texto: string): number | null {
  const m = /^\$?\s*(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/.exec(texto.trim());
  if (!m || /^0[\d.]/.test(m[1])) return null;
  const n = Number(`${m[1].replace(/\./g, "")}.${m[2] ?? "0"}`);
  return n > 0 ? n : null;
}

function leerDescuento(texto: string): number | null {
  if (!texto) return 0;
  const m = /^(\d{1,2})(?:[.,](\d{1,2}))?\s*%?$/.exec(texto);
  return m ? Number(`${m[1]}.${m[2] ?? "0"}`) : null;
}

/** null = sin tope ("SI"); 0 = no se muestra; undefined = no se entiende. */
export function leerStock(texto: string): number | null | undefined {
  if (esSi(texto)) return null;
  if (!texto || sinAcentos(texto) === "no") return 0;
  return /^\d+$/.test(texto) ? Number(texto) : undefined;
}

// "S, M, L" usa la columna Precio. "S: 9000, M: 10500" usa el de cada talle.
// Mezclar las dos formas es un error: así se atrapa también "S: 12,500", que se corta en la coma.
function leerTalles(texto: string, base: number | null): Talle[] | null {
  const partes = lista(texto);
  const conPrecio = partes.some((p) => p.includes(":"));
  const talles: Talle[] = [];
  for (const parte of partes) {
    const [nombre, valor] = parte.split(":").map((s) => s.trim());
    const precio = conPrecio ? leerPrecio(valor ?? "") : base;
    if (!nombre || precio === null) return null;
    talles.push({ nombre, precio });
  }
  return talles;
}

function leerMascotas(texto: string): Mascota[] {
  const t = sinAcentos(texto);
  const m = (["perro", "gato"] as const).filter((x) => t.includes(x));
  return m.length ? m : ["perro", "gato"];
}

/** Una fila con errores se omite y se avisa; nunca rompe el resto del catálogo. */
export function leerPlanilla(csv: string, avisar: (mensaje: string) => void): Producto[] {
  if (/^\s*</.test(csv)) throw new Error("La planilla devolvió una página web en vez de CSV");

  const { data, meta } = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: "greedy" });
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

  data.forEach((fila, i) => {
    const valor = (c: keyof typeof col) => (col[c] ? fila[col[c]] ?? "" : "").trim();
    const nombre = valor("nombre");
    if (!nombre) return;
    const aviso = (motivo: string) => avisar(`Fila ${i + 2}, "${nombre}": ${motivo}`);

    const stock = col.stock ? leerStock(valor("stock")) : null;
    if (stock === undefined) return aviso(`no se publica, stock inválido "${valor("stock")}"`);
    if (stock === 0) return;

    const base = leerPrecio(valor("precio"));
    const talles = leerTalles(valor("talles"), base);
    if (!talles || (!talles.length && base === null)) {
      return aviso(`no se publica, precio inválido o ambiguo (Precio "${valor("precio")}", Talles "${valor("talles")}")`);
    }

    const descuento = leerDescuento(valor("descuento"));
    if (descuento === null) aviso(`se publica sin descuento, "${valor("descuento")}" es inválido`);

    let slug = slugify(nombre) || "producto";
    for (let n = 2; usados.has(slug); n++) slug = `${slugify(nombre)}-${n}`;
    usados.add(slug);

    const categoria = valor("categoria") || "Otros";
    productos.push({
      slug,
      nombre,
      mascotas: leerMascotas(valor("mascota")),
      categoria: { slug: slugify(categoria), nombre: categoria },
      precio: base ?? 0,
      descuento: descuento ?? 0,
      stock,
      colores: lista(valor("colores")),
      talles,
      descripcion: valor("descripcion"),
      incluye: lista(valor("incluye")),
      destacado: esSi(valor("destacado")),
      fotos: lista(valor("fotos")),
    });
  });
  return productos;
}
