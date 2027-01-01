# 119. Segundo ajuste sin cuenta

## Lo que se pidió
Quitar la casa que una persona sin cuenta compró después del evento, y dejar sus negocios como antes de él.

## Causa
El primer ajuste respetaba la casa a propósito. De antes del evento no hay registro: su avance vive sólo en su aparato.

## Prompt
El mismo ajuste de una sola vez, ahora con la casa.

- Si ya recibió el primero: conserva fichas y dinero, pierde la casa y lo del baúl pasa a su cartera.
- Sus negocios bajan hasta ganar lo pedido por hora. Si ya ganan menos, se quedan igual: nunca suben.
- Si no había recibido el primero, le llega completo, también sin casa.

## Dónde quedó
`src/ajuste.js`, `src/sala.js`. Prueba: `pruebas/ajuste.test.mjs`.
