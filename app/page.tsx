"use client";
import { useEffect, useMemo, useRef, useState } from "react";
// @ts-ignore
import Papa from "papaparse";

const LINK_EXCEL_CSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRenKoLwAkllhVjn41RJWW2PD9GA1X3bo__P8dbD1o0yo6u7Sr1Bf_KYuL-i6Y7lpodNF-x1PS7eOWC/pub?output=csv";
const WHATSAPP_NUMBER = "5493425102330";
const EMAIL_CONTACTO = "hola@tecnocelu.com.ar";
const CONTACTO_NOMBRE = "Lucas Ferreyra";
const INSTAGRAM = "https://instagram.com/tecnocelu.santafe";
const HORARIOS = "Lun a Vie 9 a 19hs · Sáb 9 a 13hs";

// --- Marcas conocidas para derivar el filtro (no hay columna "Marca" en la planilla) ---
const BRAND_KEYWORDS: [string, string][] = [
  ["iphone", "Apple"], ["ipad", "Apple"], ["macbook", "Apple"], ["apple watch", "Apple"], ["airpods", "Apple"],
  ["samsung", "Samsung"], ["galaxy", "Samsung"],
  ["xiaomi", "Xiaomi"], ["redmi", "Xiaomi"], ["poco", "Xiaomi"],
  ["motorola", "Motorola"], ["moto ", "Motorola"],
  ["huawei", "Huawei"],
  ["honor", "Honor"],
  ["oppo", "Oppo"],
  ["realme", "Realme"],
  ["oneplus", "OnePlus"],
  ["pixel", "Google"], ["google", "Google"],
  ["nokia", "Nokia"],
  ["sony", "Sony"], ["xperia", "Sony"],
  ["alcatel", "Alcatel"],
  ["zte", "ZTE"],
  ["tcl", "TCL"],
];

function detectarMarca(nombre: string) {
  const n = (nombre || "").toLowerCase();
  for (const [kw, marca] of BRAND_KEYWORDS) if (n.includes(kw)) return marca;
  return "Otros";
}

function col(item: any, includes: string) {
  return Object.keys(item).find((k) => k.toLowerCase().trim().includes(includes));
}

export default function Home() {
  const [productos, setProductos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [marcaActiva, setMarcaActiva] = useState("Todas");

  useEffect(() => {
    Papa.parse(`${LINK_EXCEL_CSV}&_ts=${Date.now()}`, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results: any) => {
        const datos = results.data.filter((p: any) => {
          const nombre = p.Producto || p.producto || p.PRODUCTO;
          return nombre && nombre.trim() !== "";
        });
        setProductos(datos);
        setLoading(false);
      },
    });
  }, []);

  const { destacados, catalogo, marcas } = useMemo(() => {
    const enStock = productos.filter((p) => {
      const stockCol = col(p, "stock");
      return (stockCol ? p[stockCol] : "").toString().trim().toUpperCase() === "SI";
    });

    const idCol = productos[0] ? col(productos[0], "id") : undefined;
    const ordenados = [...enStock].sort((a, b) => {
      const idA = parseFloat(idCol ? a[idCol] : "0") || 0;
      const idB = parseFloat(idCol ? b[idCol] : "0") || 0;
      return idB - idA;
    });

    const destCol = productos[0] ? col(productos[0], "destacado") : undefined;
    const destacados = ordenados.filter((p) => (destCol ? p[destCol] : "").toString().trim().toUpperCase() === "SI");

    const nombreCol = productos[0] ? col(productos[0], "producto") : undefined;
    const conMarca = ordenados.map((p) => ({ ...p, __marca: detectarMarca(nombreCol ? p[nombreCol] : "") }));
    const marcasSet = Array.from(new Set(conMarca.map((p) => p.__marca))).sort();

    return { destacados, catalogo: conMarca, marcas: marcasSet };
  }, [productos]);

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-[#f8fafc] text-blue-500 font-sans italic animate-pulse text-2xl font-black">TECNOCELU...</div>
  );

  const catalogoFiltrado = marcaActiva === "Todas" ? catalogo : catalogo.filter((p) => p.__marca === marcaActiva);

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 via-slate-50 to-indigo-50 text-slate-800 font-sans selection:bg-blue-100">
      <nav className="bg-white/70 backdrop-blur-xl border-b border-blue-100 sticky top-0 z-50 py-4">
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-blue-500 shadow-lg bg-white transition-all hover:scale-110">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <div className="hidden sm:block text-left">
              <h1 className="text-2xl font-black tracking-tighter leading-none text-slate-900">TECNOCELU</h1>
              <p className="text-[10px] uppercase tracking-[0.3em] text-blue-500 font-bold italic">Santa Fe</p>
            </div>
          </div>
          <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-8 py-3 rounded-full text-xs font-black shadow-lg uppercase tracking-widest transition-all">WhatsApp</a>
        </div>
      </nav>

      <header className="relative py-20 md:py-32 overflow-hidden bg-gradient-to-br from-white via-blue-50 to-indigo-100">
        <div className="max-w-6xl mx-auto px-6 relative z-10 text-center md:text-left">
          <span className="text-blue-500 font-bold tracking-[0.2em] text-xs uppercase mb-4 block">Premium Technology Store</span>
          <h2 className="text-6xl md:text-8xl font-black mb-6 tracking-tighter italic leading-[0.9] text-slate-900 text-left">
            EL FUTURO <br /> <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-500 bg-clip-text text-transparent font-normal not-italic">EN TU MANO.</span>
          </h2>
        </div>
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-br from-blue-200 via-indigo-200 to-cyan-200 blur-[120px] rounded-full translate-x-1/4 opacity-70"></div>
        <div className="absolute bottom-0 left-0 w-1/3 h-2/3 bg-gradient-to-tr from-indigo-200 to-transparent blur-[100px] rounded-full -translate-x-1/4 opacity-60"></div>
      </header>

      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white">
        <div className="max-w-6xl mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {["Cuotas sin interés", "Garantía en todos los equipos", "Envíos a todo el país", "Atención personalizada"].map((t) => (
            <span key={t} className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-300">{t}</span>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {destacados.length > 0 && (
          <section className="mb-20">
            <div className="flex items-center gap-6 mb-8">
              <h2 className="text-4xl font-black tracking-tighter uppercase italic text-slate-800">Destacados</h2>
              <div className="h-[2px] flex-grow bg-gradient-to-r from-blue-500 via-indigo-400 to-transparent"></div>
            </div>
            <CarruselDestacados items={destacados} onSelect={setSelectedProduct} />
          </section>
        )}

        <section>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-[0.4em] text-center md:text-left">Últimos Ingresos</h3>
            {marcas.length > 1 && (
              <div className="flex flex-wrap gap-2 justify-center md:justify-end">
                {["Todas", ...marcas].map((m) => (
                  <button
                    key={m}
                    onClick={() => setMarcaActiva(m)}
                    className={`px-5 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all border ${
                      marcaActiva === m
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 border-blue-600 text-white shadow-md"
                        : "bg-white border-blue-100 text-slate-500 hover:border-blue-300"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {catalogoFiltrado.map((p, i) => (
              <CardProducto key={i} producto={p} esNuevo={i < 3 && marcaActiva === "Todas"} onClick={() => setSelectedProduct(p)} />
            ))}
          </div>
          {catalogoFiltrado.length === 0 && (
            <p className="text-center text-slate-400 py-20 uppercase tracking-widest text-xs font-bold">Sin equipos para esta marca por ahora.</p>
          )}
        </section>
      </div>

      <section className="bg-gradient-to-b from-white to-blue-50 border-t border-slate-100 py-20">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-10 items-center">
          <div className="text-center md:text-left">
            <span className="text-blue-500 font-bold tracking-[0.2em] text-xs uppercase mb-4 block">Visitanos</span>
            <h2 className="text-3xl md:text-4xl font-black tracking-tighter uppercase italic text-slate-900 mb-4">Peatonal San Martín 2653</h2>
            <p className="text-slate-500 mb-6">Santa Fe, Argentina — a metros del centro comercial.</p>
            <div className="text-sm text-slate-500 mb-8 space-y-1">
              <p><span className="font-black text-slate-700">Atención:</span> {CONTACTO_NOMBRE}</p>
              <p><span className="font-black text-slate-700">Email:</span> <a href={`mailto:${EMAIL_CONTACTO}`} className="hover:text-blue-600">{EMAIL_CONTACTO}</a></p>
              <p><span className="font-black text-slate-700">Horarios:</span> {HORARIOS}</p>
            </div>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" className="inline-block bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-8 py-3 rounded-full text-xs font-black shadow-lg uppercase tracking-widest transition-all">Consultanos por WhatsApp</a>
              <a href={INSTAGRAM} target="_blank" className="inline-block border border-slate-200 hover:border-blue-300 text-slate-600 px-8 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all">Instagram</a>
            </div>
          </div>
          <div className="rounded-[2rem] overflow-hidden shadow-xl h-80">
            <iframe
              src="https://www.google.com/maps?q=San+Mart%C3%ADn+2653,+Santa+Fe,+Argentina&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Ubicación Tecnocelu"
            />
          </div>
        </div>
      </section>

      {selectedProduct && <ModalProducto producto={selectedProduct} onClose={() => setSelectedProduct(null)} />}

      <footer className="py-20 bg-gradient-to-b from-slate-900 to-slate-950 text-center">
        <p className="text-slate-400 text-xs tracking-widest uppercase">© 2026 Tecnocelu Santa Fe</p>
        <a
          href="https://www.linkedin.com/in/roberto-sebastian-barrios/"
          target="_blank"
          className="mt-3 inline-block text-slate-500 hover:text-blue-400 text-[11px] tracking-widest uppercase transition-colors"
        >
          Diseño y desarrollo web por Sebastián Barrios
        </a>
      </footer>
    </main>
  );
}

// --- FUNCIÓN DE PRECIO CON BUSCADOR DE COLUMNAS ---
function formatPrecio(precio: number, item: any) {
  const keyMoneda = col(item, "moneda");
  const valorMoneda = keyMoneda ? item[keyMoneda].toString().toLowerCase().trim() : "";

  if (valorMoneda === "usd") {
    return `USD $${precio.toLocaleString('en-US')}`;
  }
  return `$${precio.toLocaleString('es-AR')}`;
}

function datosProducto(producto: any) {
  const fotosCol = col(producto, "url") || "ImagenURL";
  const fotos = (producto[fotosCol] || "").split(",").map((s: string) => s.trim()).filter(Boolean);

  const nombreCol = col(producto, "producto") || "Producto";
  const nombre = producto[nombreCol];

  const precioCol = col(producto, "base") || "PrecioBase";
  const precioBase = parseFloat((producto[precioCol] || "0").toString().replace(/\$/g, "").replace(/\./g, "").trim()) || 0;

  const descCol = col(producto, "descuento") || "Descuento";
  const desc = parseFloat(producto[descCol]) || 0;
  const precioFinal = precioBase - (precioBase * (desc / 100));

  const cuotasCol = col(producto, "cuotas");
  const cuotas = parseInt(cuotasCol ? producto[cuotasCol] : "0") || 0;

  return { fotos, nombre, precioBase, desc, precioFinal, cuotas };
}

function CarruselDestacados({ items, onSelect }: any) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const irA = (i: number) => {
    const total = items.length;
    const next = ((i % total) + total) % total;
    setIndex(next);
    const container = scrollRef.current;
    const child = container?.children[next] as HTMLElement | undefined;
    if (container && child) {
      container.scrollTo({ left: child.offsetLeft - container.offsetLeft, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (items.length <= 1) return;
    const t = setInterval(() => irA(index + 1), 5000);
    return () => clearInterval(t);
  }, [index, items.length]);

  return (
    <div className="relative">
      <div ref={scrollRef} className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 -mx-6 px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((p: any, i: number) => (
          <CardDestacado key={i} producto={p} onClick={() => onSelect(p)} />
        ))}
      </div>
      {items.length > 1 && (
        <>
          <button
            onClick={() => irA(index - 1)}
            aria-label="Anterior"
            className="hidden md:flex absolute -left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white shadow-lg items-center justify-center text-slate-700 hover:bg-blue-600 hover:text-white transition-all z-10"
          >❮</button>
          <button
            onClick={() => irA(index + 1)}
            aria-label="Siguiente"
            className="hidden md:flex absolute -right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white shadow-lg items-center justify-center text-slate-700 hover:bg-blue-600 hover:text-white transition-all z-10"
          >❯</button>
        </>
      )}
    </div>
  );
}

function CardDestacado({ producto, onClick }: any) {
  const { fotos, nombre, precioBase, desc, precioFinal } = datosProducto(producto);

  return (
    <div
      onClick={onClick}
      className="group cursor-pointer relative flex-none w-[85%] sm:w-[420px] snap-start rounded-[2rem] overflow-hidden bg-slate-900 shadow-xl hover:shadow-2xl transition-all duration-500 h-80"
    >
      {fotos[0] && <img src={fotos[0]} alt={nombre} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 group-hover:opacity-70 transition-all duration-700" />}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-indigo-950/50 to-transparent"></div>
      {desc > 0 && <div className="absolute top-5 left-5 bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-md">{desc}% OFF</div>}
      <div className="absolute bottom-0 left-0 right-0 p-7 text-left">
        <span className="text-blue-300 text-[10px] font-black uppercase tracking-[0.3em]">Destacado</span>
        <h3 className="font-black tracking-tighter text-white mb-3 uppercase leading-none text-2xl mt-1">{nombre}</h3>
        <div className="flex items-end gap-3">
          <span className="font-black text-white italic text-3xl leading-none">{formatPrecio(precioFinal, producto)}</span>
          {desc > 0 && <span className="text-slate-400 text-xs line-through font-bold mb-1">{formatPrecio(precioBase, producto)}</span>}
        </div>
      </div>
    </div>
  );
}

function CardProducto({ producto, esNuevo, onClick }: any) {
  const { fotos, nombre, precioBase, desc, precioFinal, cuotas } = datosProducto(producto);

  return (
    <div onClick={onClick} className="group cursor-pointer relative bg-white border border-blue-100 rounded-[2rem] overflow-hidden hover:shadow-xl transition-all duration-500 flex flex-col h-full shadow-md">
      <div className="relative bg-gradient-to-br from-blue-50 to-indigo-50 overflow-hidden aspect-[3/4]">
        {fotos[0] && <img src={fotos[0]} alt={nombre} className="w-full h-full object-contain p-6 group-hover:scale-105 transition-transform duration-700" />}
        {desc > 0 && <div className="absolute top-4 left-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-md">{desc}% OFF</div>}
        {esNuevo && <div className="absolute top-4 right-4 bg-slate-900 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-md">Nuevo</div>}
      </div>
      <div className="p-8 flex flex-col flex-grow text-left">
        <h3 className="font-black tracking-tighter text-slate-900 mb-4 uppercase leading-none text-xl">{nombre}</h3>
        <div className="mb-6 flex flex-col">
          <span className="font-black text-blue-600 italic text-3xl leading-none">{formatPrecio(precioFinal, producto)}</span>
          {desc > 0 && <span className="text-slate-300 text-xs line-through font-bold mt-2">{formatPrecio(precioBase, producto)}</span>}
          {cuotas > 1 && <span className="text-slate-400 text-[11px] font-bold mt-2">{cuotas} cuotas sin interés</span>}
        </div>
        <div className="mt-auto text-[10px] font-black text-slate-300 tracking-widest uppercase">Detalles +</div>
      </div>
    </div>
  );
}

function ModalProducto({ producto, onClose }: any) {
  const { fotos, nombre, precioBase, desc, precioFinal, cuotas } = datosProducto(producto);
  const [index, setIndex] = useState(0);

  const descripCol = col(producto, "descrip") || "Descripcion";
  const descrip = producto[descripCol] || "";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 bg-slate-900/60 backdrop-blur-md overflow-y-auto">
      <div className="bg-white w-full max-w-5xl rounded-[3rem] overflow-hidden shadow-2xl flex flex-col md:flex-row relative">
        <button onClick={onClose} className="absolute top-6 right-6 z-20 bg-slate-100 hover:bg-red-500 hover:text-white text-slate-500 w-12 h-12 rounded-full text-2xl font-bold transition-all">×</button>
        <div className="md:w-1/2 bg-gradient-to-br from-blue-50 to-indigo-50 relative h-[350px] md:h-[540px] overflow-hidden flex items-center justify-center">
          {fotos[index] && <img src={fotos[index]} className="w-full h-full object-contain p-10" />}
          {fotos.length > 1 && (
            <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 flex justify-between">
              <button onClick={() => setIndex(index === 0 ? fotos.length - 1 : index - 1)} className="w-10 h-10 rounded-full bg-white/90 shadow-md">❮</button>
              <button onClick={() => setIndex(index === fotos.length - 1 ? 0 : index + 1)} className="w-10 h-10 rounded-full bg-white/90 shadow-md">❯</button>
            </div>
          )}
        </div>
        <div className="md:w-1/2 p-10 md:p-16 flex flex-col justify-center text-left">
          <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tighter uppercase text-slate-900 italic leading-none">{nombre}</h2>
          <div className="text-slate-500 text-sm md:text-base leading-relaxed mb-10 bg-slate-50 p-6 rounded-3xl border border-slate-100 whitespace-pre-line text-left">
            {descrip || "Consultanos los detalles técnicos por WhatsApp."}
          </div>
          <div className="mb-10">
            <span className="text-5xl font-black text-blue-600 italic tracking-tighter">{formatPrecio(precioFinal, producto)}</span>
            {desc > 0 && <span className="block text-slate-300 text-sm line-through font-bold mt-2">{formatPrecio(precioBase, producto)}</span>}
            {cuotas > 1 && <span className="block text-slate-400 text-sm font-bold mt-2">{cuotas} cuotas sin interés</span>}
          </div>
          <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hola Tecnocelu! Info del ${nombre}`} target="_blank" className="block w-full bg-slate-900 text-white text-center py-5 rounded-2xl font-black uppercase tracking-[0.2em] hover:bg-blue-600 transition-all shadow-xl shadow-slate-900/10">CONSULTAR AHORA</a>
        </div>
      </div>
    </div>
  );
}
