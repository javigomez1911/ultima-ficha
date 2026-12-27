# Cámara de apuesta: del paño a la jugada

Actúa como director de cámara de un estudio de casino en vivo y como desarrollador senior de juegos 3D.

## Qué debe sentir quien juega
Se sienta y la cámara baja hasta **sus** casillas, derechas y nítidas, como si se inclinara sobre el paño. Pone sus fichas. En cuanto todos están listos, o se acaba el tiempo, la cámara se levanta y lo lleva a la jugada: las cartas, la ruleta o los dados. Al terminar la ronda regresa sola a su paño.

## Momentos
| Momento | Qué encuadra |
|---|---|
| Mirar la mesa, sin asiento | La mesa completa, con todas las figuras |
| Sentado, apuestas abiertas | Sólo las casillas propias, giradas para que se lean derechas |
| Sentado en 2 o 3 lugares (Blackjack) | Todos sus lugares juntos, con sus tachas |
| Todos listos o tiempo agotado | Pasa a la jugada en menos de un segundo |
| Reparto, giro o tiro | Baccarat y Dragón Tigre: las cartas. Blackjack: el dealer y las manos de todos. Hold'em: cartas comunitarias. Ruleta: el plato. Dados: la cúpula |
| Pago | El resultado de cerca y luego la mesa |
| Siguiente ronda | De regreso al paño propio |

- Ruleta y Dados: el paño es de todos, así que se encuadran todas las casillas, lo más cerca que quepan.
- Póker y Crazy Time no cambian: en Póker se apuesta con botones viendo la mesa, y Crazy Time tiene su propio tablero.
- Si alguien aprieta Listo y faltan otros, la cámara se queda en el paño hasta que cierren las apuestas.

## Reglas
1. El movimiento arranca y frena suave (0.95 s al bajar, 0.8 s al subir). Nunca brinca. Quien pidió menos movimiento en su aparato lo ve inmediato.
2. Ninguna casilla propia queda bajo un botón, una tabla o fuera de la pantalla, en celular ni en computadora.
3. De cerca, el paño se redibuja en alta resolución sólo en el pedazo que se ve, sin costura, y se libera al levantarse.
4. Un botón permite ver la mesa completa y volver. En Blackjack se llama Más lugares, porque ahí se toman el segundo y el tercero.
5. Una figura de asiento que queda fuera del encuadre se esconde; nunca se amontona en la orilla.
6. La cámara no cambia tiempos, pagos ni azar.

## Cómo se comprueba
`node pruebas/pano.mjs 844x390` y `1280x720`: en cada mesa mide las casillas antes y después, que estén dentro y derechas, que salga del paño al cerrar apuestas y que regrese en la siguiente ronda.

`node pruebas/pano-memoria.mjs` se sienta y se levanta muchas veces: las texturas y mallas no deben crecer.
