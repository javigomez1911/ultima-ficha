# 97. Cambiar dinero a media mano

## Lo que se pidió
Con una buena mano y sin fichas no aparecía Doblar, aunque hubiera dinero para cambiar.

## Causa
Eran dos fallas. El botón sólo miraba las fichas. Y si alguien cambiaba en la caja a media mano, la mesa no volvía a mandar las jugadas: el botón seguía escondido.

## Prompt
Permite pagar una jugada con dinero cuando faltan fichas, en un solo toque.

- Vale para Doblar, Dividir y Seguro en blackjack, y para las apuestas de Texas Hold'em contra el dealer. No para el póker entre jugadores: ahí se juega con lo que hay en la mesa.
- El botón dice cuánto va a cambiar: «Doblar +1,000, Cambia $750». Se cambia sólo lo que falta.
- El toque manda esa cantidad. Si el servidor calcula otra, no toca el dinero y avisa.
- Cambiar no crea ni pierde dinero, y no vuelve de cortesía las fichas compradas.
- Si ni con el dinero alcanza, la jugada no se ofrece.
- Cambiar en la caja, o recibir de un amigo, refresca la mesa en ese momento.
- Las cartas y las probabilidades no cambian.

## Dónde quedó
`cambiar`, `completa` y `veMesa` en `src/sim.js`; los botones, en `src/app.js`. Pruebas: `pruebas/cambio-mano.test.mjs` y `pruebas/cambiomano.mjs`.
