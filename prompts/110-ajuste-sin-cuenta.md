# 110. Ajustar a quien juega sin cuenta

## Lo que se pidió
Dejar a una persona con unas 30,000 fichas, $11,000 y negocios que ganen más o menos $7,500 por hora.

## Causa
Esa persona juega sin cuenta. Su avance vive sólo en su aparato, así que los reinicios hechos en la base nunca le tocaron.

## Prompt
Un ajuste a mano que le llegue a una sola persona, una sola vez, al abrir o actualizarse el juego.

- Se aplica antes de leer lo guardado, y sólo si juega sin cuenta.
- El nombre va en clave. También pide la reputación que ya tenía, para que nadie lo reciba copiando el nombre.
- Conserva los negocios que tiene y les baja el nivel, empezando por el más alto, hasta ganar lo pedido con clientela.
- Vacía el baúl y la caja, y borra deudas: si no, el dinero de más seguiría ahí. Casa, ropa, oficios y turnos se respetan.
- Quien lleva el pueblo debe aceptar lo ajustado aunque recuerde lo de antes.

## Dónde quedó
`src/ajuste.js`, una línea al inicio de `src/sala.js`. Prueba: `pruebas/ajuste.test.mjs`. Para otro ajuste: subir `n` y cambiar `q`.
