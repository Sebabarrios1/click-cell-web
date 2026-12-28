import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ElegirProducto } from "@/components/ElegirProducto";
import { TarjetaProducto } from "@/components/TarjetaProducto";
import { getProductos } from "@/lib/catalogo";

export async function generateStaticParams() {
  return (await getProductos()).map((p) => ({ slug: p.slug }));
}

async function buscar(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  const productos = await getProductos();
  return { productos, producto: productos.find((p) => p.slug === slug) };
}

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const { producto } = await buscar(params);
  return producto ? { title: producto.nombre, description: producto.descripcion || undefined } : {};
}

export default async function PaginaProducto({ params }: PageProps<"/producto/[slug]">) {
  const { productos, producto } = await buscar(params);
  if (!producto) notFound();

  const otros = productos.filter((p) => p.slug !== producto.slug && p.mascotas.some((m) => producto.mascotas.includes(m)));
  // Primero los combos que lo incluyen, después la misma categoría.
  const puntaje = (p: (typeof otros)[number]) =>
    (p.incluye.includes(producto.nombre) ? 2 : 0) + (p.categoria.slug === producto.categoria.slug ? 1 : 0);
  const relacionados = otros.sort((a, b) => puntaje(b) - puntaje(a)).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-5 py-6 md:px-8 md:py-10">
      <nav aria-label="Ruta" className="mb-4 flex flex-wrap items-center gap-2 text-suave [&_a]:flex [&_a]:min-h-11 [&_a]:items-center [&_a]:hover:underline">
        <Link href="/productos">Productos</Link><span aria-hidden>/</span>
        <Link href={`/productos?categoria=${producto.categoria.slug}`}>{producto.categoria.nombre}</Link>
      </nav>
      <ElegirProducto key={producto.slug} producto={producto} />
      {relacionados.length > 0 && (
        <section className="mt-20">
          <h2 className="titulo mb-8 text-3xl md:text-4xl">También le puede gustar</h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-x-5">{relacionados.map((p) => <TarjetaProducto key={p.slug} producto={p} />)}</div>
        </section>
      )}
    </div>
  );
}
