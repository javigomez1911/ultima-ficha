# Blackjack: dos y tres manos sin repetir pasos

Actúa como diseñador de interacción de mesas de casino en vivo.

## El problema
Para jugar tres manos había que tomar un lugar, tocar "Más lugares", tomar otro, volver a tocar "Más lugares" y tomar el tercero. La cámara subía y bajaba cada vez.

## Cómo debe ser
- Al sentarte, la cámara baja a tu paño y ahí se queda.
- Un selector siempre a la vista: **Manos 1 2 3**. Tocar 3 toma los dos lugares libres más cercanos de una vez. Tocar 1 suelta los otros y regresa lo apostado.
- Junto a tu lugar aparecen círculos con **+**, uno por cada lugar libre vecino. Un toque suma esa mano y el siguiente **+** ya está listo.
- La apuesta que ya pusiste se copia en cada mano nueva.
- "Ver mesa" sigue ahí para escoger lugares alejados. Desde esa vista se pueden tomar varios seguidos sin que la cámara baje entre uno y otro.

## Reglas
1. Si el vecino está ocupado, se toma el siguiente libre.
2. Si no hay lugar o no alcanzan las fichas, el número se apaga o se explica por qué.
3. Ningún **+** ni tacha tapa una casilla propia, en celular ni en computadora.
4. No cambia el reparto ni los pagos.

## Revisión
`node pruebas/manos3.mjs 844x390` y `1280x720`: una, dos y tres manos, de tres a una, de una a tres, con apuesta puesta y con un vecino ocupado.
