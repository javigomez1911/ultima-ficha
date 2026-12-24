# 04. Ultimate Texas Hold'em con Trips y Jackpot

Actúa como arquitecto de juegos de mesa de casino. Cambia el hold'em anterior por el juego completo del paño que mandó el jugador.

## La mano
1. **Ante y Blind** van siempre iguales. Pones uno y el otro se pone solo.
2. Dos cartas para ti y dos tapadas para el dealer.
3. Antes del flop: **subir 4x, 3x** o pasar.
4. Con el flop, si pasaste: **subir 2x** o pasar.
5. Con turn y river: **jugar 1x** o retirarte.
6. El dealer califica con **par o mejor**. Si no califica, el ante se regresa.
7. Play paga 1 a 1. Blind paga sólo si ganas con escalera o mejor; si ganas con menos, se regresa.

| Blind | Pago |
|---|---|
| Escalera real | 500 a 1 |
| Escalera de color | 50 a 1 |
| Póker | 10 a 1 |
| Full | 3 a 1 |
| Color | 3 a 2 |
| Escalera | 1 a 1 |

## Trips
Gana con trío o mejor, aunque pierdas contra el dealer: 50, 40, 30, 8, 7, 4 y 3 a 1. Modo envy apagado.

## Jackpot progresivo
- Apuesta fija por mano. Entra completa al pozo que se ve en la mesa.
- Escalera real se lleva el 100 % y el pozo vuelve a su semilla. Escalera de color, el 10 %.
- Póker, full y color pagan una cantidad fija. **Sale del pozo**; si el pozo quedaría por debajo de la semilla, la casa completa.
- Los ganadores se resuelven en orden de asiento, uno tras otro, nunca a la vez.

## Módulo
`src/holdem.js`, sin pantalla ni red: `evaluateBestHand7Cards`, `resolveTripsBet`, `resolveJackpotBet` y el desglose por `seatId`. Tablas en constantes.

## Paño
Verde con damasco, esquinas doradas, cartas del dealer, placa del jackpot, comunitarias con FLOP, FLOP, FLOP, TURN y RIVER, doble arco y seis lugares numerados: moneda del jackpot, TRIPS, ANTE unido a BLIND y recuadro de JUGAR. La carta siempre cae dentro de su recuadro.

## Cómo se conecta con la mesa
El desglose viaja en `res[id].d`. La mesa enciende la zona TRIPS si `trips.won`, la moneda si `jackpot.hit`, y el letrero del pozo muestra `poolAfter`.

## Comprobación
Escalera real en la mesa con cartas propias irrelevantes, full contra trío, empate con Trips ganador, jackpot sin apuesta, dos ganadores en la misma mano y ventaja de la casa simulada.
