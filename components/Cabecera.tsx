"use client";
import Link from "next/link";
import { TIENDA } from "@/lib/config";
import { useCarrito } from "./Carrito";

const ENLACES = [["Perros", "/productos?mascota=perro"], ["Gatos", "/productos?mascota=gato"], ["Combos", "/productos?categoria=combos"], ["Ofertas", "/productos?ofertas=1"]];

export function Cabecera() {
  const { unidades, abrir } = useCarrito();
  return (
    <header className="sticky top-0 z-40 border-b border-tinta/15 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 px-5 md:h-18 md:flex-nowrap md:px-8">
        <Link href="/" className="titulo py-3 text-2xl">{TIENDA.nombre}</Link>
        <nav aria-label="Principal" className="order-last -mx-3 flex w-full justify-between md:order-none md:mx-0 md:w-auto md:flex-1 md:justify-start md:gap-2">
          {ENLACES.map(([t, h]) => <Link key={h} href={h} className="flex min-h-11 items-center rounded-full px-3 font-medium hover:bg-hoja">{t}</Link>)}
        </nav>
        <button type="button" onClick={abrir} className="boton boton-lleno">
          Carrito<span className="tabular-nums" aria-label={`${unidades} productos`}>({unidades})</span>
        </button>
      </div>
    </header>
  );
}
