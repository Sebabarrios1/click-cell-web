export type Mascota = "perro" | "gato";
export type Talle = { nombre: string; precio: number };
export type Producto = {
  slug: string;
  nombre: string;
  mascotas: Mascota[];
  categoria: { slug: string; nombre: string };
  precio: number;
  descuento: number;
  /** Tope entre todos los talles y colores. null = sin tope. */
  stock: number | null;
  colores: string[];
  talles: Talle[];
  descripcion: string;
  incluye: string[];
  destacado: boolean;
  fotos: string[];
};

export const COMBOS = "combos";

export function sinAcentos(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function slugify(s: string) {
  return sinAcentos(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function pesos(n: number) {
  return `$${Math.round(n).toLocaleString("es-AR")}`;
}

export function precioDe(p: Producto, talle?: string) {
  const lista = p.talles.find((t) => t.nombre === talle)?.precio ?? precioMinimo(p);
  return { lista, final: Math.round(lista * (1 - p.descuento / 100)) };
}

function precioMinimo(p: Producto) {
  return p.talles.length ? Math.min(...p.talles.map((t) => t.precio)) : p.precio;
}

export function precioVaria(p: Producto) {
  return new Set(p.talles.map((t) => t.precio)).size > 1;
}

export function tieneOpciones(p: Producto) {
  return p.colores.length > 0 || p.talles.length > 0;
}

const COLORES: Record<string, string> = {
  rojo: "#e5383b", rosa: "#ff8fc0", fucsia: "#e0218a", naranja: "#ff8a3d", amarillo: "#ffcf33",
  verde: "#2f9e5b", lima: "#b5d61f", celeste: "#6cbcf5", azul: "#2b59d9", violeta: "#8158d8",
  lila: "#bba4f0", negro: "#26282b", gris: "#9aa3a8", blanco: "#ffffff", beige: "#dcc7a1",
  marron: "#80502f", turquesa: "#25b8b0",
};

export function hexDe(color?: string) {
  const c = sinAcentos(color ?? "");
  return COLORES[c] ?? COLORES[c.split(" ")[0]] ?? "#9aa3a8";
}

const FONDOS: Record<string, string> = {
  paseo: "#cdeedd", juguetes: "#e3f3bd", descanso: "#bfe5c0", comida: "#dbe8cf",
  higiene: "#c5ebe3", ropa: "#d3efb9", combos: "#cdeedd",
};

export function fondoDe(categoria: string) {
  return FONDOS[categoria] ?? "#e4eee6";
}
