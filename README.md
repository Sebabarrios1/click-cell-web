# Pompopet

Catálogo con carrito. El pedido se envía por WhatsApp; no hay pagos en el sitio.

`npm install` y `npm run dev`, después abrir http://localhost:3000

## Datos del negocio

Nombre, WhatsApp, Instagram y link de la planilla: `lib/config.ts`.

## Cargar productos

1. Importar `data/catalogo-ejemplo.csv` en Google Sheets y reemplazar los datos.
2. Archivo > Compartir > Publicar en la web > CSV.
3. Pegar el link en `planillaCsv`. Los cambios de la planilla tardan alrededor de un minuto en verse, más lo que demore Google en publicarlos.

| Columna | Cómo se completa |
| --- | --- |
| Producto, Precio | Obligatorias. Sin precio, el producto no se muestra |
| Mascota | `Perro`, `Gato` o ambas |
| Categoria | Texto libre. `Combos` lo manda a la sección de combos |
| Descuento | Porcentaje, ej: `15` |
| Colores | Separados por coma |
| Talles | `S, M, L`, o con precio propio: `S: 9000, M: 10500` |
| Incluye | Productos del combo, separados por coma |
| Destacado | `SI` para mostrarlo en el inicio |
| Stock | `SI` o la cantidad disponible. `0`, `NO` o vacío lo oculta |
| ImagenURL | Links a las fotos, separados por coma. Sin foto se usa un dibujo |
