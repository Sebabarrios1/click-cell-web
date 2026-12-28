export function Cantidad({ valor, onCambio, minimo = 1, maximo = Infinity, nombre }: {
  valor: number; onCambio: (n: number) => void; minimo?: number; maximo?: number; nombre: string;
}) {
  const b = "grid size-11 place-items-center rounded-full text-xl hover:bg-tinta/10 disabled:opacity-30";
  return (
    <div className="inline-flex items-center rounded-full border border-tinta/30" role="group" aria-label={`Cantidad de ${nombre}`}>
      <button type="button" className={b} disabled={valor <= minimo} onClick={() => onCambio(valor - 1)} aria-label="Restar uno">−</button>
      <output className="w-7 text-center font-semibold tabular-nums">{valor}</output>
      <button type="button" className={b} disabled={valor >= maximo} onClick={() => onCambio(valor + 1)} aria-label="Sumar uno">+</button>
    </div>
  );
}
