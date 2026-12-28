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

/** Cruza lo guardado con el catálogo actual: saca lo que ya no está y respeta el tope de stock. */
export function resolver(actuales: Item[], productos: Producto[]) {
  const usados = new Map<string, number>();
  const lineas: Linea[] = [];
  let noDisponibles = 0;
  let ajustado = false;
  for (const i of actuales) {
    const producto = productos.find((p) => p.slug === i.slug);
    if (
      !producto ||
      !(producto.colores.length ? producto.colores.includes(i.color ?? "") : !i.color) ||
      !(producto.talles.length ? producto.talles.some((t) => t.nombre === i.talle) : !i.talle)
    ) {
      noDisponibles++;
      continue;
    }
    const usado = usados.get(i.slug) ?? 0;
    const cantidad = Math.min(i.cantidad, (producto.stock ?? Infinity) - usado);
    if (cantidad < i.cantidad) ajustado = true;
    if (cantidad <= 0) continue;
    usados.set(i.slug, usado + cantidad);
    lineas.push({ ...i, cantidad, producto, unitario: precioDe(producto, i.talle).final });
  }
  return { lineas, noDisponibles, ajustado };
}

/** Cuántas unidades más se pueden sumar, contando todos los talles y colores del carrito. */
export function quedan(producto: Producto, lineas: Item[]) {
  if (producto.stock === null) return Infinity;
  return producto.stock - lineas.reduce((n, l) => (l.slug === producto.slug ? n + l.cantidad : n), 0);
}

function modificar(elegido: Item, productos: Producto[], cambio: (actual: number) => number) {
  const producto = productos.find((p) => p.slug === elegido.slug);
  if (!producto) return;
  const guardados = leer();
  const k = claveDe(elegido);
  // Las demás variantes del producto quedan con la cantidad que se ve en pantalla, no con una vieja.
  const { lineas } = resolver(guardados.filter((i) => i.slug === elegido.slug), productos);
  const cantidades = new Map(lineas.map((l) => [claveDe(l), l.cantidad]));
  const actual = cantidades.get(k) ?? 0;
  cantidades.set(k, Math.min(cambio(actual), actual + quedan(producto, lineas)));

  const base = guardados.some((i) => claveDe(i) === k) ? guardados : [...guardados, elegido];
  guardar(base.flatMap((i) => {
    if (i.slug !== elegido.slug) return [i];
    const cantidad = cantidades.get(claveDe(i)) ?? 0;
    return cantidad > 0 ? [{ ...i, cantidad }] : [];
  }));
}

export function agregar(nuevo: Item, productos: Producto[]) {
  modificar(nuevo, productos, (actual) => actual + nuevo.cantidad);
}

export function cambiarCantidad({ slug, color, talle }: Item, cantidad: number, productos: Producto[]) {
  modificar({ slug, color, talle, cantidad }, productos, () => cantidad);
}

export const vaciar = () => guardar([]);

export function useLineas(productos: Producto[]) {
  const actuales = useSyncExternalStore(suscribir, leer, () => VACIO);
  return useMemo(() => {
    const resuelto = resolver(actuales, productos);
    return {
      ...resuelto,
      unidades: resuelto.lineas.reduce((n, l) => n + l.cantidad, 0),
      total: resuelto.lineas.reduce((n, l) => n + l.cantidad * l.unitario, 0),
    };
  }, [actuales, productos]);
}

export type Datos = { nombre: string; entrega: "retiro" | "envio"; zona: string; nota: string };

export function armarMensaje(lineas: Linea[], total: number, d: Datos, origen?: string) {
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
      origen && `Origen: ${origen}`,
    ].filter(Boolean).join("\n"),
    "¿Me confirmás disponibilidad y forma de pago? ¡Gracias!",
  ].join("\n\n");
}
