# 122. Cuentas desde cero y regalos con límite

## Lo que se pidió
Que ya no se pueda meter dinero de fuera: las cuentas nuevas empiezan desde cero, y regalar dinero tiene un límite por día y queda anotado quién le dio a quién. Las cuentas que ya existen se quedan como están.

## Causa
- Al crear una cuenta se pasaba a ella lo guardado en el aparato, y eso se puede alterar desde el navegador.
- Regalar no tenía tope ni dejaba rastro. Cada persona nueva llega con dinero de inicio, así que varias visitas seguidas juntaban cientos de miles para alguien más.

## Prompt
- La cuenta nueva siempre empieza con 25,000 fichas y $10,000. La base ignora lo que mande el aparato, aunque alguien use una versión vieja o llame directo.
- Lo jugado sin cuenta no se borra: se queda en ese aparato para jugar solo. La ventana lo dice antes de crear la cuenta.
- Cada cuenta puede dar hasta 10,000 al día y recibir hasta 10,000 al día. Dinero y fichas cuentan juntos. El día cambia a medianoche, hora del centro de México.
- El límite lo lleva la base, no los aparatos. Quien reparte le pregunta con los pases de las dos cuentas antes de mover nada. Si la base no contesta, no se mueve nada.
- Dos pedidos al mismo tiempo no se saltan el límite. Que cambie quien reparte no lo reinicia.
- Cada regalo queda anotado: quién, a quién, qué, cuánto y cuándo. Se guarda 90 días y nadie lo lee desde el juego.
- La ventana de dar dice cuánto queda por dar hoy, sus botones nunca ofrecen más que eso, y al llegar al límite lo explica y se apaga el botón.
- Al salir al menú se cierra cualquier ventana del pueblo: si la cuenta se abría en otro aparato con la bienvenida a la vista, esa ventana tapaba los botones del menú.
- Las pruebas usan cuentas temporales en pueblos de prueba y las borran al terminar.

## Dónde quedó
- Base: `base/v25-regalos.sql` (`casino.nueva`, `casino.regalos`, `casino.regala`, `casino.queda`).
- Juego: `src/sala.js` (`regala`, `paseDe`), `src/sim.js` (`puedeDar`), `src/nube.js`, `src/app.js` (`dar`), `src/cuentaz.js`. Red v31.
- Prueba: `pruebas/regalos.mjs`; `pruebas/cuentas.mjs` al día.
- Fuera de este límite: lo que se gana o se pierde jugando contra otra persona (póker y arrancones) y los robos al baúl.
