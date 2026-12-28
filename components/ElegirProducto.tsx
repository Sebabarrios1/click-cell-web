"use client";
import { useState } from "react";
import { fondoDe, hexDe, pesos, precioDe, type Producto } from "@/lib/producto";
import { Cantidad } from "./Cantidad";
import { useCarrito } from "./Carrito";
import { Imagen } from "./Ilustracion";

export function ElegirProducto({ producto: p }: { producto: Producto }) {
  const { agregarYAbrir, quedan } = useCarrito();
  const [color, setColor] = useState<string | undefined>(p.colores[0]);
  // El talle no se preselecciona: es el error más caro de un pedido.
  const [talle, setTalle] = useState<string | undefined>(p.talles.length === 1 ? p.talles[0].nombre : undefined);
  const [elegida, setCantidad] = useState(1);
  const [foto, setFoto] = useState(0);
  const [falta, setFalta] = useState(false);
  const { lista, final } = precioDe(p, talle);
  const disponibles = quedan(p);
  const cantidad = Math.max(1, Math.min(elegida, disponibles));
  const desde = !talle && new Set(p.talles.map((t) => t.precio)).size > 1;

  function agregar() {
    if (p.talles.length && !talle) return setFalta(true);
    agregarYAbrir({ slug: p.slug, color, talle, cantidad });
    setCantidad(1);
  }

  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-14">
      <div>
        <div className="aspect-square overflow-hidden rounded-[2rem]" style={{ background: fondoDe(p.categoria.slug) }}>
          <Imagen producto={p} color={color} foto={foto} />
        </div>
        {p.fotos.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-3">
            {p.fotos.map((f, i) => (
              <button key={f} type="button" onClick={() => setFoto(i)} aria-label={`Ver foto ${i + 1}`} aria-pressed={i === foto} className="size-20 overflow-hidden rounded-2xl border-2 border-transparent aria-pressed:border-tinta">
                <Imagen producto={p} foto={i} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-6 md:py-4">
        <div>
          <h1 className="titulo text-4xl md:text-5xl">{p.nombre}</h1>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3">
            <span className="text-3xl font-semibold">{desde && "Desde "}{pesos(final)}</span>
            {p.descuento > 0 && <><s className="text-lg text-suave">{pesos(lista)}</s><span className="rounded-full bg-hoja px-3 py-1 text-sm font-semibold">{p.descuento}% off</span></>}
          </p>
        </div>
        {p.descripcion && <p className="max-w-prose whitespace-pre-line text-lg leading-relaxed">{p.descripcion}</p>}
        {p.incluye.length > 0 && (
          <div>
            <h2 className="font-semibold">Este combo incluye</h2>
            <ul className="mt-2 list-disc pl-5 marker:text-suave">{p.incluye.map((i) => <li key={i}>{i}</li>)}</ul>
          </div>
        )}
        {p.colores.length > 0 && (
          <fieldset>
            <legend className="mb-2">Color: <strong className="font-semibold">{color}</strong></legend>
            <div className="flex flex-wrap gap-3">
              {p.colores.map((c) => (
                <label key={c} title={c} className="grid size-11 cursor-pointer place-items-center rounded-full border-2 border-transparent has-checked:border-tinta has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-foco">
                  <input type="radio" name="color" value={c} checked={c === color} onChange={() => setColor(c)} className="sr-only" aria-label={c} />
                  <span className="size-8 rounded-full border border-tinta/25" style={{ background: hexDe(c) }} />
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {p.talles.length > 0 && (
          <fieldset aria-describedby={falta ? "falta-talle" : undefined}>
            <legend className="mb-2">Talle{talle && <>: <strong className="font-semibold">{talle}</strong></>}</legend>
            <div className="flex flex-wrap gap-2">
              {p.talles.map((t) => (
                <label key={t.nombre} className="grid min-h-11 min-w-14 cursor-pointer place-items-center rounded-full border border-tinta/40 px-4 font-medium hover:border-tinta has-checked:bg-tinta has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-foco">
                  <input type="radio" name="talle" value={t.nombre} checked={t.nombre === talle} onChange={() => { setTalle(t.nombre); setFalta(false); }} className="sr-only" />
                  {t.nombre}
                </label>
              ))}
            </div>
            {falta && <p id="falta-talle" role="alert" className="mt-2 font-medium text-error">Elegí un talle para agregarlo.</p>}
          </fieldset>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Cantidad valor={cantidad} maximo={disponibles} onCambio={setCantidad} nombre={p.nombre} />
          <button type="button" onClick={agregar} disabled={disponibles <= 0} className="boton boton-lleno flex-1 whitespace-nowrap disabled:opacity-50">Agregar al carrito</button>
          {cantidad >= disponibles && (
            <p role="status" className="w-full text-sm text-suave">
              {disponibles <= 0 ? `Ya tenés en el carrito todo el stock (${p.stock}).` : `Stock disponible: ${p.stock}${p.stock === disponibles ? "" : `, contando lo que ya está en tu carrito`}.`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
