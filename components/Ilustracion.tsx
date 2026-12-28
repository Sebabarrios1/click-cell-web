import { hexDe, sinAcentos, type Producto } from "@/lib/producto";

const TINTA = "#0f3327";

// Dibujos provisorios para productos sin foto. {c} es el color elegido.
const DIBUJOS: Record<string, (c: string) => React.ReactNode> = {
  collar: (c) => (
    <>
      <ellipse cx="100" cy="88" rx="66" ry="46" fill="none" stroke={c} strokeWidth="20" />
      <rect x="82" y="120" width="36" height="28" rx="6" fill={TINTA} />
      <circle cx="100" cy="164" r="17" fill="#ffcf33" />
      <circle cx="100" cy="152" r="3.5" fill={TINTA} />
    </>
  ),
  correa: (c) => (
    <>
      <path d="M62 34c-34 0-34 52 0 52h44c56 0 56 56 8 56H74" fill="none" stroke={c} strokeWidth="15" strokeLinecap="round" />
      <path d="M62 34c30 0 40 20 40 48" fill="none" stroke={c} strokeWidth="15" strokeLinecap="round" />
      <rect x="54" y="131" width="24" height="22" rx="5" fill={TINTA} />
      <path d="M54 142c-26-2-28 28-8 28 10 0 14-8 12-15" fill="none" stroke={TINTA} strokeWidth="8" strokeLinecap="round" />
    </>
  ),
  pretal: (c) => (
    <>
      <path d="M62 40c0 44 76 44 76 0" fill="none" stroke={c} strokeWidth="18" strokeLinecap="round" />
      <path d="M58 78h84l-10 62c-2 14-62 14-64 0z" fill={c} />
      <path d="M62 104c-46 0-46 58 8 54h60c54 4 54-54 8-54" fill="none" stroke={c} strokeWidth="14" />
      <rect x="84" y="92" width="32" height="12" rx="6" fill="#fff" opacity=".75" />
      <circle cx="100" cy="126" r="10" fill="none" stroke={TINTA} strokeWidth="6" />
    </>
  ),
  hueso: (c) => (
    <g transform="rotate(-28 100 100)" fill={c}>
      <rect x="50" y="82" width="100" height="36" />
      <circle cx="48" cy="80" r="23" /><circle cx="48" cy="120" r="23" />
      <circle cx="152" cy="80" r="23" /><circle cx="152" cy="120" r="23" />
      <path d="M78 94h44M78 106h44" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".6" />
    </g>
  ),
  pelota: (c) => (
    <>
      <path d="M118 78c10-40 44-46 50-20s-26 22-22-6" fill="none" stroke={TINTA} strokeWidth="9" strokeLinecap="round" />
      <circle cx="88" cy="116" r="54" fill={c} />
      <path d="M46 82c30 14 34 56 8 76M126 78c-28 14-30 58 0 74" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  varita: (c) => (
    <>
      <path d="M36 170 112 66" stroke={TINTA} strokeWidth="9" strokeLinecap="round" />
      <path d="M112 66c18-26 34-20 36 4" fill="none" stroke={TINTA} strokeWidth="4" />
      <g fill={c}>
        <path d="M148 68c-32 16-38 46-24 66 18-14 30-38 24-66z" />
        <path d="M148 68c-8 36 4 62 26 72 8-24 0-56-26-72z" opacity=".75" />
      </g>
      <circle cx="148" cy="70" r="8" fill="#ffcf33" />
    </>
  ),
  cama: (c) => (
    <>
      <ellipse cx="100" cy="118" rx="84" ry="50" fill={c} />
      <ellipse cx="100" cy="102" rx="84" ry="44" fill={c} />
      <ellipse cx="100" cy="102" rx="84" ry="44" fill="#fff" opacity=".3" />
      <ellipse cx="100" cy="106" rx="54" ry="25" fill={TINTA} opacity=".22" />
      <ellipse cx="100" cy="111" rx="50" ry="20" fill="#fff" />
    </>
  ),
  rascador: (c) => (
    <>
      <rect x="82" y="52" width="36" height="112" fill={c} />
      <path d="M82 72h36M82 90h36M82 108h36M82 126h36M82 144h36" stroke={TINTA} strokeWidth="4" opacity=".3" />
      <rect x="54" y="34" width="92" height="22" rx="11" fill={TINTA} />
      <rect x="38" y="160" width="124" height="20" rx="10" fill={TINTA} />
      <path d="M134 56v32" stroke={TINTA} strokeWidth="3" /><circle cx="134" cy="96" r="10" fill="#ff8fc0" />
    </>
  ),
  comedero: (c) => (
    <>
      <path d="M44 90h112l22 58c2 8-4 12-10 12H32c-6 0-12-4-10-12z" fill={c} />
      <ellipse cx="100" cy="90" rx="60" ry="17" fill={TINTA} />
      <path d="M52 88c10-26 86-26 96 0-20 14-76 14-96 0z" fill="#a9673a" />
      <circle cx="82" cy="78" r="7" fill="#c98449" /><circle cx="104" cy="74" r="7" fill="#c98449" /><circle cx="122" cy="82" r="7" fill="#c98449" />
    </>
  ),
  cepillo: (c) => (
    <g transform="rotate(35 100 100)">
      <rect x="88" y="100" width="24" height="88" rx="12" fill={c} />
      <rect x="54" y="42" width="92" height="66" rx="20" fill={c} />
      <path d="M68 42V22M84 42V22M100 42V22M116 42V22M132 42V22" stroke={TINTA} strokeWidth="6" strokeLinecap="round" />
      <rect x="70" y="62" width="60" height="26" rx="13" fill="#fff" opacity=".4" />
    </g>
  ),
  bolsitas: (c) => (
    <>
      <path d="M100 50V26" stroke={TINTA} strokeWidth="8" strokeLinecap="round" />
      <circle cx="100" cy="24" r="11" fill="none" stroke={TINTA} strokeWidth="7" />
      <rect x="44" y="50" width="112" height="70" rx="35" fill={c} />
      <path d="M84 118h42l6 56-12-8-12 8-12-8-14 8z" fill="#fff" stroke={TINTA} strokeWidth="4" strokeLinejoin="round" />
      <g fill="#fff"><circle cx="100" cy="90" r="10" /><circle cx="86" cy="76" r="5" /><circle cx="100" cy="70" r="5" /><circle cx="114" cy="76" r="5" /></g>
    </>
  ),
  buzo: (c) => (
    <>
      <path d="M70 38h60l40 38-22 24-14-12v78c0 8-68 8-68 0V88l-14 12-22-24z" fill={c} strokeLinejoin="round" />
      <path d="M70 38c6 26 54 26 60 0" fill={TINTA} />
      <path d="M66 116h68M66 134h68" stroke="#fff" strokeWidth="9" opacity=".7" />
    </>
  ),
  huella: (c) => (
    <g fill={c}>
      <path d="M100 92c-30 0-52 34-44 56 8 20 28 8 44 8s36 12 44-8c8-22-14-56-44-56z" />
      <ellipse cx="48" cy="90" rx="15" ry="20" /><ellipse cx="82" cy="58" rx="15" ry="21" />
      <ellipse cx="118" cy="58" rx="15" ry="21" /><ellipse cx="152" cy="90" rx="15" ry="20" />
    </g>
  ),
};

const CLAVES: [string, string][] = [
  ["correa", "correa"], ["pretal", "pretal"], ["arnes", "pretal"], ["collar", "collar"],
  ["pelota", "pelota"], ["varita", "varita"], ["pluma", "varita"], ["hueso", "hueso"], ["mordillo", "hueso"],
  ["cama", "cama"], ["cucha", "cama"], ["rascador", "rascador"], ["comedero", "comedero"], ["plato", "comedero"],
  ["bebedero", "comedero"], ["cepillo", "cepillo"], ["bolsita", "bolsitas"], ["buzo", "buzo"], ["abrigo", "buzo"],
];

const dibujoDe = (texto: string) => CLAVES.find(([k]) => sinAcentos(texto).includes(k))?.[1] ?? "huella";

const POSICIONES = [
  "",
  "translate(0 34) scale(.56)|translate(88 54) scale(.56)",
  "translate(48 -2) scale(.52)|translate(-2 88) scale(.52)|translate(98 88) scale(.52)",
];

export function Imagen({ producto, color, foto = 0, className = "" }: {
  producto: Producto; color?: string; foto?: number; className?: string;
}) {
  if (producto.fotos.length) {
    // Las fotos vienen de cualquier dominio cargado en la planilla, por eso no se usa next/image.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={producto.fotos[foto] ?? producto.fotos[0]} alt={producto.nombre} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  }
  const partes = (producto.incluye.length ? producto.incluye : [producto.nombre]).slice(0, 3);
  const posiciones = POSICIONES[partes.length - 1].split("|");
  const c = hexDe(color ?? producto.colores[0] ?? "naranja");
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={producto.nombre} className={`h-full w-full p-[13%] ${className}`}>
      {partes.map((p, i) => <g key={p} transform={posiciones[i] || undefined}>{DIBUJOS[dibujoDe(p)](c)}</g>)}
    </svg>
  );
}
