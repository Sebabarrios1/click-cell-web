"use client";
import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { agregar, armarMensaje, cambiarCantidad, claveDe, quedan, useLineas, vaciar, type Datos, type Item } from "@/lib/carrito";
import { linkWhatsApp, TIENDA } from "@/lib/config";
import { leerOrigen, recordarOrigen } from "@/lib/origen";
import { fondoDe, pesos, type Producto } from "@/lib/producto";
import { Cantidad } from "./Cantidad";
import { Imagen } from "./Ilustracion";

const SIN_PRODUCTOS: Producto[] = [];
const Contexto = createContext<{ unidades: number; quedan: (p: Producto) => number; abrir: () => void; agregarYAbrir: (i: Item) => void } | null>(null);

export function useCarrito() {
  const c = useContext(Contexto);
  if (!c) throw new Error("useCarrito se usa dentro de CarritoProvider");
  return c;
}

/** `catalogo` es null cuando no se pudo leer la planilla. */
export function CarritoProvider({ catalogo, children }: { catalogo: Producto[] | null; children: React.ReactNode }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const productos = catalogo ?? SIN_PRODUCTOS;
  const carrito = useLineas(productos);
  const { unidades, lineas } = carrito;

  useEffect(recordarOrigen, []);

  const valor = useMemo(() => {
    const abrir = () => { if (!dialogo.current?.open) dialogo.current?.showModal(); };
    return {
      unidades,
      quedan: (p: Producto) => quedan(p, lineas),
      abrir,
      agregarYAbrir: (i: Item) => { agregar(i, productos); abrir(); },
    };
  }, [unidades, lineas, productos]);

  return (
    <Contexto value={valor}>
      {children}
      <dialog
        ref={dialogo}
        aria-labelledby="titulo-carrito"
        className="cajon"
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      >
        <Contenido {...carrito} productos={productos} fallo={!catalogo} cerrar={() => dialogo.current?.close()} />
      </dialog>
    </Contexto>
  );
}

function Contenido({ lineas, total, noDisponibles, ajustado, productos, fallo, cerrar }: ReturnType<typeof useLineas> & { productos: Producto[]; fallo: boolean; cerrar: () => void }) {
  const [datos, setDatos] = useState<Datos>({ nombre: "", entrega: "retiro", zona: "", nota: "" });
  const [enviado, setEnviado] = useState(false);
  const cambiar = (d: Partial<Datos>) => setDatos((x) => ({ ...x, ...d }));

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    window.open(linkWhatsApp(armarMensaje(lineas, total, datos, leerOrigen())), "_blank", "noopener");
    setEnviado(true);
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-tinta/15 bg-white px-5 py-3">
        <h2 id="titulo-carrito" className="titulo text-2xl">Tu pedido</h2>
        <button type="button" onClick={cerrar} className="grid size-11 place-items-center rounded-full text-2xl hover:bg-tinta/10" aria-label="Cerrar carrito">×</button>
      </div>

      {fallo && <p className="mx-5 mt-4 rounded-2xl bg-hoja/50 p-4 text-sm">No pudimos cargar los precios. Tu carrito sigue guardado: recargá la página en unos segundos.</p>}
      {!fallo && ajustado && <p className="mx-5 mt-4 rounded-2xl bg-hoja/50 p-4 text-sm">Cambió el stock, así que ajustamos las cantidades a lo que hay disponible.</p>}
      {!fallo && noDisponibles > 0 && <p className="mx-5 mt-4 rounded-2xl bg-hoja/50 p-4 text-sm">Algo que habías elegido ya no está disponible, así que no lo sumamos al pedido.</p>}

      {fallo ? null : lineas.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-5 p-8 text-center">
          <p className="text-lg">Todavía no agregaste nada.</p>
          <Link href="/productos" onClick={cerrar} className="boton boton-lleno">Ver productos</Link>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-tinta/15 px-5">
            {lineas.map((l) => {
              const k = claveDe(l);
              return (
                <li key={k} className="flex gap-4 py-4">
                  <div className="size-20 flex-none overflow-hidden rounded-2xl" style={{ background: fondoDe(l.producto.categoria.slug) }}>
                    <Imagen producto={l.producto} color={l.color} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3">
                      <Link href={`/producto/${l.slug}`} onClick={cerrar} className="font-semibold leading-snug hover:underline">{l.producto.nombre}</Link>
                      <span className="font-semibold tabular-nums">{pesos(l.unitario * l.cantidad)}</span>
                    </div>
                    <p className="text-sm text-suave">{[l.color, l.talle && `Talle ${l.talle}`].filter(Boolean).join(", ")}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <Cantidad valor={l.cantidad} maximo={l.cantidad + quedan(l.producto, lineas)} onCambio={(n) => cambiarCantidad(l, n, productos)} nombre={l.producto.nombre} />
                      <button type="button" onClick={() => cambiarCantidad(l, 0, productos)} className="min-h-11 px-2 text-sm underline" aria-label={`Quitar ${l.producto.nombre}`}>Quitar</button>
                    </div>
                    {quedan(l.producto, lineas) <= 0 && <p className="mt-1 text-sm text-suave">Stock disponible: {l.producto.stock}{l.cantidad < (l.producto.stock ?? 0) && " en total"}</p>}
                  </div>
                </li>
              );
            })}
          </ul>

          <form onSubmit={enviar} className="mt-auto flex flex-col gap-4 bg-nube p-5">
            <label className="campo">Tu nombre
              <input required pattern=".*\S.*" title="Escribí tu nombre" autoComplete="name" value={datos.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} />
            </label>
            <fieldset>
              <legend className="mb-1.5 font-medium">Entrega</legend>
              <div className="grid grid-cols-2 gap-2">
                {([["retiro", "Retiro"], ["envio", "Envío"]] as const).map(([v, t]) => (
                  <label key={v} className="grid min-h-11 cursor-pointer place-items-center rounded-full border border-tinta/40 bg-white font-medium has-checked:bg-tinta has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-foco">
                    <input type="radio" name="entrega" className="sr-only" checked={datos.entrega === v} onChange={() => cambiar({ entrega: v })} />{t}
                  </label>
                ))}
              </div>
            </fieldset>
            {datos.entrega === "envio" && (
              <label className="campo">Barrio o localidad
                <input required pattern=".*\S.*" title="Escribí tu barrio o localidad" value={datos.zona} onChange={(e) => cambiar({ zona: e.target.value })} />
              </label>
            )}
            <label className="campo">Algo que quieras aclarar (opcional)
              <textarea rows={2} value={datos.nota} onChange={(e) => cambiar({ nota: e.target.value })} />
            </label>
            <p className="flex items-baseline justify-between text-lg">Total <strong className="text-2xl font-semibold tabular-nums">{pesos(total)}</strong></p>
            <button className="boton boton-lleno">Enviar pedido por WhatsApp</button>
            <p className="text-sm text-suave">Se abre WhatsApp con el detalle ya escrito. El pago y la entrega se arreglan por ahí.</p>
            {!TIENDA.whatsapp && <p className="text-sm font-medium text-error">Falta cargar el número de la tienda en lib/config.ts. Por ahora WhatsApp te va a pedir elegir un contacto.</p>}
            {enviado && (
              <p className="rounded-2xl bg-white p-4 text-sm" role="status">¿Ya mandaste el mensaje?{" "}
                <button type="button" className="min-h-11 font-semibold underline" onClick={() => { vaciar(); setEnviado(false); cerrar(); }}>Vaciar el carrito</button>
              </p>
            )}
          </form>
        </>
      )}
    </div>
  );
}
