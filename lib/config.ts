// Todo lo propio del negocio se cambia acá.
export const TIENDA = {
  nombre: "Pompopet",
  bajada: "Espacio pet",
  descripcion: "Accesorios y productos para perros y gatos. Armá tu pedido y coordinalo por WhatsApp.",
  // Formato internacional sin signos, ej: "5493420000000".
  whatsapp: "5493425502830",
  // Usuario sin @. Vacío = no se muestra.
  instagram: "",
  // Códigos aceptados en los QR: /?ref=vet
  origenes: { vet: "Veterinaria" } as Record<string, string>,
  // Dirección final, ej: "https://pompopet.com.ar". Vacío = la que asigna Vercel.
  sitio: "",
  // Google Sheets: Archivo > Compartir > Publicar en la web > CSV. Vacío = catálogo de ejemplo.
  // La variable CATALOGO_CSV_URL, si existe, tiene prioridad.
  planillaCsv: "",
};

export function linkWhatsApp(mensaje: string) {
  // Sin número, WhatsApp deja elegir el contacto: sirve para probar el mensaje.
  return `https://wa.me/${TIENDA.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}
