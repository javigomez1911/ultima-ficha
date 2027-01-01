# 108. Préstamo máximo de un millón

## Lo que se pidió
Que el banco preste un millón a lo más, y que las cuentas regresen a como estaban antes del primer préstamo, con negocios y todo: una sola persona ya se había pasado el juego.

## Causa
Sin tope de préstamo, mesas altas sin máximo y ganancias multiplicadas durante el evento, una buena racha daba cientos de millones. Y ese dinero, ya ganado, sí se podía regalar.

## Prompt
- Lo más que presta el banco es $1,000,000, para todos. Quien dejó a deber sigue en $10,000 hasta cumplir.
- El tope vive en un solo lugar y la base también lo cuida.
- Todas las pantallas dicen el mismo tope: el banco, su tarjeta en la calle, Objetivos y las reglas.
- Sube el prefijo de red: nadie con la versión anterior puede hospedar a los demás y prestarles de más.
- Antes de tocar cuentas, se guarda copia. Se publica primero y se regresan después.

## Dónde quedó
`MUCHO` en `src/banco.js`, `base/v21-prestamo-un-millon.sql`. Pruebas: `pruebas/banco.test.mjs` y `pruebas/prestamo.mjs`.

Después el tope bajó a $100,000: ver el 109.
