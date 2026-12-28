"use client";
import Link from "next/link";
import { fondoDe, hexDe, pesos, precioDe, precioVaria, tieneOpciones, type Producto } from "@/lib/producto";
import { useCarrito } from "./Carrito";
import { Imagen } from "./Ilustracion";

export function TarjetaProducto({ producto: p }: { producto: Producto }) {
  const { agregarYAbrir } = useCarrito();
  const { lista, final } = precioDe(p);
  const href = `/producto/${p.slug}`;
  return (
    <article className="group flex flex-col">
      <Link href={href} className="flex flex-1 flex-col rounded-3xl">
        <div className="relative aspect-square overflow-hidden rounded-3xl" style={{ background: fondoDe(p.categoria.slug) }}>
          <Imagen producto={p} className="transition-transform duration-300 group-hover:scale-105" />
          {p.descuento > 0 && <span className="absolute left-3 top-3 rounded-full bg-tinta px-3 py-1 text-sm font-semibold text-hoja">{p.descuento}% off</span>}
        </div>
        <h3 className="mt-3 text-base font-semibold leading-snug group-hover:underline md:text-lg">{p.nombre}</h3>
        {p.incluye.length > 0 && <p className="mt-1 text-sm text-suave">Incluye {p.incluye.join(", ").toLowerCase()}</p>}
        <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="font-semibold">{precioVaria(p) && "Desde "}{pesos(final)}</span>
          {p.descuento > 0 && <s className="text-sm text-suave">{pesos(lista)}</s>}
        </p>
      </Link>
      {p.colores.length > 0 && (
        <ul className="mt-2 flex gap-1.5" aria-label="Colores disponibles">
          {p.colores.map((c) => <li key={c} title={c} className="size-4 rounded-full border border-tinta/25" style={{ background: hexDe(c) }}><span className="sr-only">{c}</span></li>)}
        </ul>
      )}
      {tieneOpciones(p) ? (
        <Link href={href} className="boton boton-borde mt-3" aria-label={`Elegir opciones de ${p.nombre}`}>Elegir opciones</Link>
      ) : (
        <button type="button" onClick={() => agregarYAbrir({ slug: p.slug, cantidad: 1 })} className="boton boton-borde mt-3" aria-label={`Agregar ${p.nombre} al carrito`}>Agregar</button>
      )}
    </article>
  );
}
