# 111. Salir a otra app y girar el teléfono

## Lo que se pidió
Al ir a otra app y volver, el juego se traba y ya no aparecen los amigos. Al poner el teléfono en vertical por accidente, los botones no responden y sale una barra verde arriba.

## Causa
- **Otra app:** el teléfono congela el juego y los demás lo dan por ido a los 12 segundos. Al volver, creía que se habían ido ellos: se quedaba con un pueblo propio y tardaba unos 16 segundos en juntarse.
- **Girar:** el teléfono avisa que giró antes de tener sus medidas nuevas. El juego se quedaba con las viejas y la pantalla verde de «gira tu teléfono» tapaba los botones. Además Android quita la pantalla completa al cambiar de app y deja ver la barra del navegador, pintada de verde.

## Prompt
Que salir y volver, o girar el teléfono, no se note.

- Quien se durmió es quien se fue: al despertar nunca toma el reparto. Si en segundo y medio no oye a quien reparte, regresa.
- Para regresar toca a todos los que estaban a la vez y se queda con quien reparta ahora. Si no contestan, busca por el nombre del pueblo.
- El internet tarda al volver: insistir varios segundos antes de sacar a alguien al menú.
- La misma persona que vuelve reemplaza a su conexión vieja; no es «otra pestaña».
- Si hay dos caminos a una persona y se cierra uno, sigue conectada.
- Si el teléfono cerró la página, al volver (hasta 20 minutos) entra al mismo pueblo. El audio también despierta.
- Vigilar las medidas de la pantalla cada cuarto de segundo: si cambiaron, acomodar todo. Regresar la página si quedó corrida.
- Al girar o salir se sueltan palanca, volante y botones.
- La pantalla completa se recupera con el siguiente toque. La barra del navegador va negra, no verde.

## Dónde quedó
`src/red.js` (`busca`, `durmio`, `revisa`, `callado`), `src/sala.js` (`muda`), `src/version.js` (`anota`), `src/app.js`, `src/sonido.js`. Pruebas: `pruebas/regresa.mjs` y `pruebas/gira.mjs`.
