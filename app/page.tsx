import Link from "next/link";
import { HeroSalchicha } from "@/components/HeroSalchicha";
import { Imagen } from "@/components/Ilustracion";
import { TarjetaProducto } from "@/components/TarjetaProducto";
import { categoriasDe, getProductos } from "@/lib/catalogo";
import { COMBOS, fondoDe, pesos, precioDe, precioVaria } from "@/lib/producto";

export default async function Inicio() {
  const productos = await getProductos();
  const combos = productos.filter((p) => p.categoria.slug === COMBOS).slice(0, 3);
  const sueltos = productos.filter((p) => p.categoria.slug !== COMBOS);
  const destacados = sueltos.filter((p) => p.destacado).slice(0, 8);
  const ofertas = sueltos.filter((p) => p.descuento > 0).slice(0, 4);
  const categorias = categoriasDe(productos);

  return (
    <>
      <section className="overflow-hidden bg-hoja">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 pb-8 pt-10 md:grid-cols-[1.5fr_1fr] md:items-end md:px-8 md:pt-16">
          <h1 className="titulo text-[clamp(2.75rem,7.2vw,6rem)]">Para el que te espera en la puerta</h1>
          <div className="md:pb-2">
            <p className="max-w-md text-lg leading-relaxed">Collares, camas, juguetes y más para perros y gatos. Elegís lo que te gusta, armás el carrito y lo cerramos por WhatsApp.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/productos" className="boton boton-lleno">Ver productos</Link>
              {combos.length > 0 && <Link href="#combos" className="boton boton-borde">Ver combos</Link>}
            </div>
          </div>
        </div>
        <HeroSalchicha />
      </section>

      <Seccion titulo="¿Qué estás buscando?">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          {categorias.map((c) => (
            <li key={c.slug}>
              <Link href={`/productos?categoria=${c.slug}`} className="group flex h-full items-center justify-between overflow-hidden rounded-3xl pl-4 md:pl-7" style={{ background: fondoDe(c.slug) }}>
                <span className="titulo text-xl group-hover:underline md:text-3xl">{c.nombre}</span>
                <span className="size-20 flex-none md:size-40"><Imagen producto={sueltos.find((p) => p.categoria.slug === c.slug)!} /></span>
              </Link>
            </li>
          ))}
        </ul>
      </Seccion>

      {destacados.length > 0 && (
        <Seccion titulo="Los más queridos" enlace={["Ver todo", "/productos"]}>
          <Grilla>{destacados.map((p) => <TarjetaProducto key={p.slug} producto={p} />)}</Grilla>
        </Seccion>
      )}

      {combos.length > 0 && (
        <section id="combos" className="scroll-mt-28 bg-tinta text-white">
          <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
            <h2 className="titulo text-4xl md:text-6xl">Combos para llevar todo junto</h2>
            <ul className="mt-8 grid gap-5 md:grid-cols-3">
              {combos.map((p) => {
                const { lista, final } = precioDe(p);
                return (
                  <li key={p.slug}>
                    <Link href={`/producto/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white text-tinta">
                      <div className="aspect-[4/3]" style={{ background: fondoDe(COMBOS) }}><Imagen producto={p} className="!p-[5%]" /></div>
                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="titulo text-2xl group-hover:underline">{p.nombre}</h3>
                        <p className="mb-5 mt-2 text-suave">{p.incluye.length ? p.incluye.join(" + ") : p.descripcion}</p>
                        <p className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2">
                          <span className="text-2xl font-semibold">{precioVaria(p) && "Desde "}{pesos(final)}</span>
                          {p.descuento > 0 && <><s className="text-suave">{pesos(lista)}</s><span className="rounded-full bg-hoja px-3 py-1 text-sm font-semibold">Ahorrás {pesos(lista - final)}</span></>}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {ofertas.length > 0 && (
        <Seccion titulo="En oferta" enlace={["Ver ofertas", "/productos?ofertas=1"]}>
          <Grilla>{ofertas.map((p) => <TarjetaProducto key={p.slug} producto={p} />)}</Grilla>
        </Seccion>
      )}

      <section className="bg-[#cdeedd]">
        <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
          <h2 className="titulo text-4xl md:text-5xl">Cómo se compra</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {[
              ["Armás el carrito", "Elegís productos, colores, talles y cantidades."],
              ["Nos mandás el pedido", "Se abre WhatsApp con la lista completa ya escrita."],
              ["Lo coordinamos", "Te confirmamos disponibilidad y arreglamos pago y entrega."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span aria-hidden className="titulo text-5xl">{i + 1}</span>
                <div><h3 className="text-xl font-semibold">{t}</h3><p className="mt-1 text-lg">{d}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

function Seccion({ titulo, enlace, children }: { titulo: string; enlace?: [string, string]; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <h2 className="titulo text-4xl md:text-5xl">{titulo}</h2>
        {enlace && <Link href={enlace[1]} className="flex min-h-11 items-center font-semibold underline underline-offset-4">{enlace[0]}</Link>}
      </div>
      {children}
    </section>
  );
}

function Grilla({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-x-5">{children}</div>;
}
