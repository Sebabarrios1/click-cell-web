import Link from "next/link";

export default function NoEncontrado() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-5 px-5 py-28 text-center">
      <h1 className="titulo text-5xl">Acá no hay nada para olfatear</h1>
      <p className="text-lg">La página no existe o el producto ya no está disponible.</p>
      <Link href="/productos" className="boton boton-lleno">Ver productos</Link>
    </div>
  );
}
