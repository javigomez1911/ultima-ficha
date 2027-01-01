# 106. El evento del casino, sin máximo

## Lo que se pidió
Que las ganancias dobles del casino apliquen a cualquier tipo de apuesta y sin máximo: si alguien apuesta 100,000 y gana, que reciba 300,000.

## Causa
El evento sólo multiplicaba las primeras 10,000 fichas ganadas por persona. Además dejaba fuera dos caminos de pago: las apuestas laterales de blackjack, que se pagan antes que la mano, y el póker.

## Prompt
Que en el evento toda ganancia del casino se multiplique, sin letras chiquitas.

- Lo que se multiplica es la ganancia, no lo apostado. 100,000 al rojo con x2 regresa 300,000; con x3, 400,000; con x5, 600,000.
- La ganancia se cuenta sobre todo lo que la persona apostó en esa ronda. Cubrir rojo y negro a la vez no regala nada.
- Entran todas: ruleta, blackjack y sus laterales, baccarat, hold'em, Dragón Tigre, dados, Crazy Time y póker. En el póker lo de más va a tu bolsa, no a la mesa, para no mover la mano siguiente.
- El único tope es lo que cabe en una cuenta.
- El azar no se toca.
- El letrero dice "sin máximo". Ya no existe "al tope".

## Dónde quedó
`dobleC` en `src/evento.js` y `extra` en `src/sim.js`; la usan `cierra`, `pagaLado` y `pagaP`. Prueba: `pruebas/evento.test.mjs`.
