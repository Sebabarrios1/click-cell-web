# Pompopet

Catálogo con carrito. El pedido se envía por WhatsApp; no hay pagos en el sitio.

`npm install` y `npm run dev`, después abrir http://localhost:3000

## Datos del negocio

Nombre, WhatsApp, Instagram y link de la planilla: `lib/config.ts`.

## Cargar productos

1. Importar `data/catalogo-ejemplo.csv` en Google Sheets y reemplazar los datos.
2. Archivo > Compartir > Publicar en la web > CSV.
3. Pegar el link en `planillaCsv` (o en la variable `CATALOGO_CSV_URL`). Los cambios de la planilla tardan alrededor de un minuto en verse, más lo que demore Google en publicarlos.

| Columna | Cómo se completa |
| --- | --- |
| Producto, Precio | Obligatorias. Precio: `12500`, `$12.500` o `12.500,50`. Si es ambiguo (`12,500`, `12500.50`), no se publica y se avisa en el registro del servidor |
| Mascota | `Perro`, `Gato` o ambas |
| Categoria | Texto libre. `Combos` lo manda a la sección de combos |
| Descuento | Porcentaje, ej: `15` |
| Colores | Separados por coma |
| Talles | `S, M, L`, o con precio propio: `S: 9000, M: 10500` |
| Incluye | Productos del combo, separados por coma |
| Destacado | `SI` para mostrarlo en el inicio |
| Stock | `SI` (sin tope) o la cantidad: es el máximo por pedido, sumando todos los talles y colores. `0`, `NO` o vacío lo oculta |
| ImagenURL | Links a las fotos, separados por coma. Sin foto se usa un dibujo |

## Origen de los pedidos

`/?ref=vet` agrega "Origen: Veterinaria" al mensaje durante 30 días en ese navegador. Los códigos se definen en `origenes`, en `lib/config.ts`.

## Buscadores

Con el catálogo de ejemplo, el sitio pide no ser indexado. Al cargar la planilla real eso se levanta solo. La imagen para compartir es `app/opengraph-image.png`.
