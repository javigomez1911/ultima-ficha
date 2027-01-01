# 100. El baúl, la llave y los robos

## Lo que se pidió
Que cada casa tenga un baúl para guardar dinero, que haya que usarlo, y que si alguien se va sin cerrar con llave, otro pueda entrar y robarle.

## Prompt
Haz que cuidar tu casa importe, sin que nadie pierda todo por un descuido.

- **Baúl.** Está en todas las casas, es de madera con herrajes, se abre de verdad y adentro se ven los fajos. Se guarda y se saca la cantidad que uno quiera.
- **Obligatorio.** Con casa, en la cartera caben $10,000. Lo que pasa de ahí se guarda solo en el baúl. Quien no tiene casa no cambia en nada.
- **Comprar sigue igual de fácil:** se usa la cartera y después el baúl, sin ir a la casa.
- **La llave.** Para entrar a tu casa hay que abrir, y se queda abierta hasta que le eches llave. Al salir, la tarjeta de la puerta dice «Abierta, sin llave» y lo primero que ofrece es cerrarla.
- **El robo.** Con la puerta abierta y el dueño fuera de casa, otro jugador puede forzar el baúl: tarda ocho segundos sin moverse y al dueño le avisan desde el primero. Si llega, se acaba.
- **Con medida.** Se llevan la cuarta parte, con tope de $60,000, una vez por día del pueblo. La cartera y las fichas no se tocan.
- **Sin sustos injustos.** Sólo se roba a quien está conectado. Las cuentas que ya tenían casa empiezan cerradas con llave. Un aparato con la versión anterior no borra el baúl.
- **La tarjeta** del baúl trae su foto y dice cuánto guardas. En casa ajena dice si se puede forzar; si no se puede, no ofrece el botón.
- Quien reparte valida todo: distancia, tiempo, llave, dueño y día.

## Dónde quedó
`src/baul.js` (el mueble), `src/pago.js` (cartera y baúl), `baul` y `roba` en `src/sim.js`, ventana en `src/app.js`, base en `base/v18-barrio-y-baul.sql`. Pruebas: `pruebas/baul.test.mjs` y `pruebas/baul.mjs`.
