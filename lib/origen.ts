import { TIENDA } from "./config";

// De dónde llegó el cliente (por ejemplo, el QR de la veterinaria: /?ref=vet).
const CLAVE = "pompopet-origen";
const DURACION = 30 * 24 * 60 * 60 * 1000;

const nombreDe = (codigo: unknown) =>
  typeof codigo === "string" && Object.hasOwn(TIENDA.origenes, codigo) ? TIENDA.origenes[codigo] : undefined;

export function recordarOrigen() {
  const codigo = new URLSearchParams(window.location.search).get("ref");
  if (!nombreDe(codigo)) return;
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ codigo, vence: Date.now() + DURACION }));
  } catch {
    // Sin almacenamiento, el pedido sale sin origen.
  }
}

export function leerOrigen(): string | undefined {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? "null");
    return guardado?.vence > Date.now() ? nombreDe(guardado.codigo) : undefined;
  } catch {
    return undefined;
  }
}
