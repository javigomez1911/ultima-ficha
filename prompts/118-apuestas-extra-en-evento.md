# 118. Apuestas extra en el evento

## Lo que se pidió
En el evento del casino no se multiplicaban las apuestas extra de blackjack. Debe multiplicarse todo: también las de Baccarat y Dragón Tigre.

## Causa
La ganancia se contaba por ronda completa: si la principal perdía, se comía lo ganado en la extra y casi no quedaba nada que multiplicar. Además el letrero de la extra enseñaba el pago sin multiplicar.

## Prompt
Cada apuesta ganadora se multiplica sola.

- Blackjack (pares y 21+3), Baccarat (empate, parejas, Super 6), Dragón Tigre (empate, mismo palo) y póker (Trips, Jackpot).
- El letrero de la mesa y el resultado dicen cuánto fue, ya multiplicado, con «(x3)».
- Las apuestas contrarias se cuentan juntas: Jugador con Banca, Dragón con Tigre, chico con grande, y la ruleta y Crazy Time completas. Sin esto, cubrir los dos lados daría dinero seguro.
- No cambia ninguna probabilidad ni ningún pago fuera del evento.
- El aviso de la extra no tapa los botones de jugar ni la carta del dealer.

## Dónde quedó
`src/evento.js` (`familia`, `junta`), `src/sim.js`, `src/mesas.js`. Pruebas: `pruebas/evento.test.mjs` y `pruebas/extras.mjs`.
