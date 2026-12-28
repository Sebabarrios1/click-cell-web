import { TIENDA } from "./config";

/** Dirección pública del sitio: la configurada o, si falta, la que asigna Vercel. */
export function urlSitio() {
  if (TIENDA.sitio) return TIENDA.sitio.replace(/\/$/, "");
  const { VERCEL_ENV, VERCEL_PROJECT_PRODUCTION_URL, VERCEL_BRANCH_URL, VERCEL_URL } = process.env;
  const host = VERCEL_ENV === "production" ? VERCEL_PROJECT_PRODUCTION_URL : VERCEL_BRANCH_URL || VERCEL_URL;
  return host ? `https://${host}` : "http://localhost:3000";
}
