# La comanda de la taquería

Eres quien arregla la falla de raíz. Lo que se ve: el pedido del cliente sale con una raya blanca y fondo oscuro.

## Causa
La comanda y los pedales del carro usaban el mismo nombre de estilo, `ped`. Los pedales se agregaron después y le ganaron: borde gris, degradado oscuro, letra clara y los puntos de color de la salsa estirados como la goma del pedal.

## Arreglo
- Los pedales se llaman `pedal`. La comanda se queda con lo suyo.
- Se revisa todo el archivo de estilos: ningún otro nombre corto puede vivir en dos pantallas distintas con significados distintos.

## Cómo debe verse
- Papel crema de comanda, letra oscura, sin borde ni rayas. Cada ingrediente con su punto de color redondo y su nombre; lo ya puesto queda tachado con palomita.
- La paciencia del cliente es una barra abajo, que pasa de verde a ámbar y rojo.
- La comanda que toca se levanta un poco. Nunca tapa la cara del cliente ni otra comanda.

## Cómo se comprueba
`pruebas/taqueria.mjs` mide la comanda de verdad: fondo claro, letra oscura, sin borde, puntos redondos, y ninguna encima de otra, en los tres tamaños de pantalla.
