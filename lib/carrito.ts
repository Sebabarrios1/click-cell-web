"use client";
import { useMemo, useSyncExternalStore } from "react";
import { pesos, precioDe, type Producto } from "./producto";

// Se guarda solo la elección; precio y nombre salen siempre del catálogo actual.
export type Item = { slug: string; color?: string; talle?: string; cantidad: number };
export type Linea = Item & { producto: Producto; unitario: number };

const CLAVE = "petshop-carrito";
const VACIO: Item[] = [];
const oyentes = new Set<() => void>();
let items: Item[] | null = null;

function esItem(x: unknown): x is Item {
  const i = x as Item;
  return !!i && typeof i.slug === "string" && Number.isInteger(i.cantidad) && i.cantidad > 0;
}

function leer(): Item[] {
  if (!items) {
    try {
      const guardado: unknown = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
      items = Array.isArray(guardado) ? guardado.filter(esItem) : [];
    } catch {
      items = [];
    }
  }
  return items;
}

function guardar(nuevos: Item[]) {
  items = nuevos;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(nuevos));
  } catch {
    // Sin almacenamiento (modo privado): el carrito vive mientras la página esté abierta.
  }
  oyentes.forEach((f) => f());
}

function suscribir(f: () => void) {
  const otraPestania = (e: StorageEvent) => {
    if (e.key !== CLAVE && e.key !== null) return;
    items = null;
    f();
  };
  oyentes.add(f);
  window.addEventListener("storage", otraPestania);
  return () => {
    oyentes.delete(f);
    window.removeEventListener("storage", otraPestania);
  };
}

export const claveDe = (i: Item) => [i.slug, i.color ?? "", i.talle ?? ""].join("|");

export function agregar(nuevo: Item) {
  const k = claveDe(nuevo);
  const actuales = leer();
  guardar(
    actuales.some((i) => claveDe(i) === k)
      ? actuales.map((i) => (claveDe(i) === k ? { ...i, cantidad: i.cantidad + nuevo.cantidad } : i))
      : [...actuales, nuevo],
  );
}

export function cambiarCantidad(clave: string, cantidad: number) {
  guardar(leer().flatMap((i) => (claveDe(i) !== clave ? [i] : cantidad > 0 ? [{ ...i, cantidad }] : [])));
}

export const vaciar = () => guardar([]);

export function useLineas(productos: Producto[]) {
  const actuales = useSyncExternalStore(suscribir, leer, () => VACIO);
  return useMemo(() => {
    const lineas = actuales.flatMap((i): Linea[] => {
      const producto = productos.find((p) => p.slug === i.slug);
      const disponible =
        producto &&
        (producto.colores.length ? producto.colores.includes(i.color ?? "") : !i.color) &&
        (producto.talles.length ? producto.talles.some((t) => t.nombre === i.talle) : !i.talle);
      return disponible ? [{ ...i, producto, unitario: precioDe(producto, i.talle).final }] : [];
    });
    return {
      lineas,
      noDisponibles: actuales.length - lineas.length,
      unidades: lineas.reduce((n, l) => n + l.cantidad, 0),
      total: lineas.reduce((n, l) => n + l.cantidad * l.unitario, 0),
    };
  }, [actuales, productos]);
}

export type Datos = { nombre: string; entrega: "retiro" | "envio"; zona: string; nota: string };

export function armarMensaje(lineas: Linea[], total: number, d: Datos) {
  const detalle = lineas.map((l, n) => {
    const opciones = [l.color && `Color: ${l.color}`, l.talle && `Talle: ${l.talle}`].filter(Boolean).join(" · ");
    return [
      `${n + 1}. *${l.producto.nombre}*`,
      opciones && `   ${opciones}`,
      `   ${l.cantidad} x ${pesos(l.unitario)} = ${pesos(l.cantidad * l.unitario)}`,
    ].filter(Boolean).join("\n");
  });
  return [
    `¡Hola! Soy *${d.nombre.trim()}*. Estuve viendo el catálogo y quiero hacer este pedido:`,
    ...detalle,
    `*Total: ${pesos(total)}*`,
    [
      d.entrega === "envio" ? `Entrega: envío a ${d.zona.trim()}` : "Entrega: retiro en persona",
      d.nota.trim() && `Nota: ${d.nota.trim()}`,
    ].filter(Boolean).join("\n"),
    "¿Me confirmás disponibilidad y forma de pago? ¡Gracias!",
  ].join("\n\n");
}
