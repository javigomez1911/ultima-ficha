# 113. Mapa del pueblo

## Lo que se pidió
Un mapa del pueblo, muy bien hecho. El pueblo creció hacia los lados y cuesta encontrar las cosas.

## Prompt
Un mapa que se entienda a la primera en celular y en computadora.

- De fondo, una foto aérea del pueblo de verdad, tomada del mismo modelo: nunca un dibujo aparte que se quede viejo.
- A la izquierda la lista con foto, nombre, si está abierto y a cuántos metros. Filtros: Todo, Trabajos, Comer, Casas, Más y Amigos.
- En la foto, cada lugar con su foto redonda; los nombres sólo se escriben si no se enciman.
- Tú y tus amigos se mueven en vivo.
- «Cómo llegar» marca el camino por la banqueta, en el piso, y arriba dice cuánto falta. No cruza edificios.
- Se acerca con dos dedos, con la rueda o con los botones. Tecla N.

## Dónde quedó
`src/mapa.js`, `lugares.js`, `guia.js`, `ruta.js`, `pasto.js`, `suelo.json`. La foto y el suelo libre salen de `herramientas/mapa.mjs`: volver a correrla si cambia el pueblo. Prueba: `pruebas/guia.test.mjs`.
