"use client";

export default function ErrorCatalogo() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-5 px-5 py-28 text-center" role="alert">
      <h1 className="titulo text-5xl">No pudimos cargar los productos</h1>
      <p className="text-lg">Puede ser algo momentáneo. Probá de nuevo en unos segundos.</p>
      <button type="button" className="boton boton-lleno" onClick={() => window.location.reload()}>Reintentar</button>
    </div>
  );
}
