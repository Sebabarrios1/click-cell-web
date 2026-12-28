import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { TarjetaProducto } from "@/components/TarjetaProducto";
import { categoriasDe, getProductos } from "@/lib/catalogo";
import { COMBOS, precioDe, sinAcentos } from "@/lib/producto";

export const metadata: Metadata = { title: "Productos" };

const CLAVES = ["mascota", "categoria", "ofertas", "orden", "q"] as const;
type Filtros = Partial<Record<(typeof CLAVES)[number], string>>;

function url(f: Filtros) {
  const q = new URLSearchParams(Object.entries(f).filter((e): e is [string, string] => !!e[1])).toString();
  return q ? `/productos?${q}` : "/productos";
}

export default async function Productos({ searchParams }: PageProps<"/productos">) {
  const sp = await searchParams;
  const f: Filtros = {};
  for (const k of CLAVES) {
    const v = sp[k];
    if (typeof v === "string" && v) f[k] = v;
  }

  const productos = await getProductos();
  const palabras = sinAcentos(f.q ?? "").split(/\s+/).filter(Boolean);
  const visibles = productos.filter((p) => {
    const texto = sinAcentos([p.nombre, p.categoria.nombre, p.descripcion, ...p.incluye, ...p.mascotas].join(" "));
    return (
      (!f.mascota || p.mascotas.some((m) => m === f.mascota)) &&
      (!f.categoria || p.categoria.slug === f.categoria) &&
      (!f.ofertas || p.descuento > 0) &&
      palabras.every((w) => texto.includes(w))
    );
  });
  if (f.orden) {
    const signo = f.orden === "mayor" ? -1 : 1;
    visibles.sort((a, b) => signo * (precioDe(a).final - precioDe(b).final));
  }

  const categorias = [...categoriasDe(productos), ...(productos.some((p) => p.categoria.slug === COMBOS) ? [{ slug: COMBOS, nombre: "Combos" }] : [])];
  const titulo =
    categorias.find((c) => c.slug === f.categoria)?.nombre ??
    (f.ofertas ? "Ofertas" : f.mascota === "perro" ? "Para perros" : f.mascota === "gato" ? "Para gatos" : "Todos los productos");

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="titulo text-4xl md:text-6xl">{titulo}</h1>
        <Form action="/productos" className="campo w-full flex-row! gap-2 md:w-96" role="search">
          {CLAVES.filter((k) => k !== "q" && f[k]).map((k) => <input key={k} type="hidden" name={k} value={f[k]} />)}
          <input key={f.q} type="search" name="q" defaultValue={f.q} placeholder="Collar, cama, pelota…" aria-label="Buscar productos" />
          <button className="boton boton-lleno">Buscar</button>
        </Form>
      </div>

      <div className="mt-8 flex flex-col gap-3 border-y border-tinta/15 py-4">
        <Grupo nombre="Mascota">
          <Filtro activo={!f.mascota} href={url({ ...f, mascota: undefined })}>Todas</Filtro>
          <Filtro activo={f.mascota === "perro"} href={url({ ...f, mascota: "perro" })}>Perros</Filtro>
          <Filtro activo={f.mascota === "gato"} href={url({ ...f, mascota: "gato" })}>Gatos</Filtro>
          <Filtro activo={!!f.ofertas} href={url({ ...f, ofertas: f.ofertas ? undefined : "1" })}>Solo ofertas</Filtro>
        </Grupo>
        <Grupo nombre="Categoría">
          <Filtro activo={!f.categoria} href={url({ ...f, categoria: undefined })}>Todas</Filtro>
          {categorias.map((c) => <Filtro key={c.slug} activo={f.categoria === c.slug} href={url({ ...f, categoria: c.slug })}>{c.nombre}</Filtro>)}
        </Grupo>
        <Grupo nombre="Precio">
          <Filtro activo={f.orden === "menor"} href={url({ ...f, orden: f.orden === "menor" ? undefined : "menor" })}>Menor a mayor</Filtro>
          <Filtro activo={f.orden === "mayor"} href={url({ ...f, orden: f.orden === "mayor" ? undefined : "mayor" })}>Mayor a menor</Filtro>
        </Grupo>
      </div>

      <p className="my-6 text-suave">{visibles.length} {visibles.length === 1 ? "producto" : "productos"}{f.q && ` para “${f.q}”`}</p>
      {visibles.length ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-x-5">{visibles.map((p) => <TarjetaProducto key={p.slug} producto={p} />)}</div>
      ) : (
        <div className="rounded-3xl bg-nube p-8 text-center md:p-14">
          <p className="mb-5 text-lg">No encontramos nada con esos filtros.</p>
          <Link href="/productos" className="boton boton-lleno">Ver todos los productos</Link>
        </div>
      )}
    </div>
  );
}

function Grupo({ nombre, children }: { nombre: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={nombre} className="flex items-center gap-2">
      <span className="hidden w-24 flex-none font-medium md:block">{nombre}</span>
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-1">{children}</div>
    </div>
  );
}

function Filtro({ activo, href, children }: { activo: boolean; href: string; children: React.ReactNode }) {
  return <Link href={href} scroll={false} aria-current={activo || undefined} className="flex min-h-11 flex-none items-center rounded-full border border-tinta/30 px-4 font-medium hover:border-tinta aria-[current]:border-tinta aria-[current]:bg-tinta aria-[current]:text-white">{children}</Link>;
}
