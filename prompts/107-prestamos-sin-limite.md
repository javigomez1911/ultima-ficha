# 107. Préstamos con castigo

> Cambio posterior: el préstamo más grande es de $1,000,000. Ver 108.

## Lo que se pidió
Que cada quien pueda pedir prestado lo que quiera. Al final lo tiene que pagar, y si no, que haya un castigo.

## Prompt
Quita el límite del banco y haz que no pagar duela, sin dejar a nadie atorado para siempre.

**Pedir**
- Cualquier cantidad desde $1,000. Se escribe, se elige con la barra o con cuatro botones. La barra avanza por proporción, para que sirva igual con miles que con millones.
- El historial ya no limita cuánto: baja el interés, de 5 % a 2.5 % al día.
- Antes de firmar se leen los tres castigos, en orden. Nadie se entera después.

**No pagar**
1. Primer amanecer: 5 % de recargo, el banco toma 40 % de lo que ganes y se cierran las mesas altas. Un aviso dice que mañana embargan.
2. Segundo amanecer: embargo. Primero fichas, la caja de los negocios y la bolsa; luego carros, casas y negocios, a 60 % de su precio con mejoras. Se lleva lo más barato que alcance a cubrir el atraso y regresa el cambio. Un recibo dice qué se llevó y en cuánto.
3. Si ya no hay nada que embargar: convenio. La deuda baja a $30,000, ya no crece, y el banco sólo presta hasta $10,000 hasta que se pague un préstamo completo.

**Lo que nunca se toca**
- Las fichas de cortesía, el carrito de elotes heredado y la ropa.
- Los días sin jugar no se cobran.

**Que no haya trampa**
- Lo prestado no se regala, no se apuesta en arrancones ni se lleva al póker alto contra amigos: sólo lo que de verdad es tuyo. Contra la casa se juega sin límite.
- Con fichas en una mesa no hay convenio todavía: primero se ve cómo termina.
- Si embargan una casa, todos los que estén adentro salen al pueblo; si embargan el carro que traes, te bajas.

**En pantalla**
- Las cifras largas se achican; nunca se cortan. Desde un billón se escriben con palabra.

## Dónde quedó
Reglas en `src/banco.js`, ventana en `src/bancoz.js`, recibo del embargo en `src/app.js`, base en `base/v20-prestamo-sin-limite.sql`. Pruebas: `pruebas/banco.test.mjs` y `pruebas/prestamo.mjs`.
