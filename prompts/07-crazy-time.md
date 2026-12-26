# 07. Crazy Time: la rueda y sus cuatro shows

Actúa como arquitecto principal de game shows. La referencia es el video del jugador: rueda grande de tonos pastel, puntero arriba, foro verde y vino con focos, Top Slot sobre la rueda y cámara que se acerca cuando la rueda va a parar.

## Máquina de estados
`espera → apuesta (15 s) → giro → [intro → bono] → pago → espera`. El resultado se decide **antes** de girar; la animación aterriza exactamente ahí. La pantalla nunca decide nada.

## La rueda
54 casillas intercaladas: 21 de 1, 13 de 2, 7 de 5, 4 de 10, 4 Coin Flip, 2 Cash Hunt, 2 Pachinko y 1 Crazy Time. Clavijas doradas y puntero que rebota en cada una.

## Top Slot
Gira a la par y se detiene en los primeros 4 segundos. Un carrete elige entre los ocho destinos y el otro el multiplicador. Se alinean el 65 % de las veces. Si coincide con la rueda, multiplica el número o todo el show.

## Los shows
- **Coin Flip:** dos multiplicadores distintos, uno por cara; la moneda gira en 3D y cae mitad y mitad.
- **Cash Hunt:** 108 valores a la vista 3 s, se cubren con íconos, se revuelven y cada quien apunta y dispara en 10 s. Después se ve lo que había en todos.
- **Pachinko:** el disco rebota de verdad entre clavijas hacia 16 ranuras. DOUBLE duplica todo y se vuelve a soltar, con tope de 10,000x.
- **Crazy Time:** otra puerta, otra rueda, 64 casillas y tres punteros. Cada quien elige color en 10 s. DOUBLE y TRIPLE multiplican la rueda y se gira otra vez, con tope de 20,000x.

## Matemática
Se calculó el retorno con las tablas originales. Dos quedaban por encima del 100 %: el 10 y sobre todo Cash Hunt. Para que sea un juego equilibrado se ajustan los pesos sin tocar los premios máximos, y todo queda en `src/crazymath.js` para poder cambiarlo. Meta: entre 81 % y 98 % por apuesta.

## Controles
Saldo, apuesta total, última ganancia, historial de 20, ocho paneles, fichas de 1 a 500, deshacer, limpiar, repetir, doblar, todos los shows y apostar a todo.

## Sonido
Tic de cada clavija, carretes, fanfarria de show, disparo, rebotes y monedas. Todo generado en el navegador.

## Comprobación
Conteo exacto de casillas, un millón de rondas contra la tabla de retorno, cada show jugado completo en pantalla y la casilla bajo el puntero igual a la sorteada.

## Ajuste: sin límite de apuesta

Cada quien apuesta lo que quiera, hasta donde le alcancen sus fichas.

- El mínimo es 1 ficha por casilla y no hay máximo. La única regla es tener las fichas.
- Las cinco fichas se acomodan al saldo al abrir cada ronda, de 1 hasta 5 millones, y no cambian a media apuesta.
- `Otra cantidad` deja escribir una ficha del tamaño que sea.
- El monto va debajo del nombre de la casilla y nunca lo tapa.
- Los pagos y las probabilidades no cambian.
