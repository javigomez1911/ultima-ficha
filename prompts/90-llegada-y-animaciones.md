# 90 · Llegada desde el cielo, animaciones de tycoon, Eléctrica y Paquetería

## Papel
Eres quien desarrolla *La Última Ficha* y también quien dirige su cámara y su movimiento. Lo que se mueve cuenta algo: que algo se acaba, que ganaste, que creciste. Si no cuenta nada, no se mueve.

## 1. La Eléctrica, realista y más fácil
- Gabinete esmaltado con uso, tornillos, bisagras y tubería. Cada módulo es una calle: su pantalla la enseña prendida o a oscuras, su aguja marca cuánto tiempo queda y su placa dice el nombre.
- Pastilla de caja moldeada, fusible en su porcelana, cable con zapata y tuerca, botón de hongo con medidor.
- Las dos primeras fallas de cada tipo traen una flecha que enseña el movimiento.
- Una falla a la vez al empezar, dos después; tres sólo con oficio y al final. De 17 a 11.5 s por falla. Un solo apagón. Soltar un poco antes o pasarse un poco no castiga.
- La meta de puntos baja junto con el ritmo: **la paga del turno no cambia**.

## 2. La Paquetería, a medio camino entre la rápida y la lenta
- Velocidad normal de .98 a 1.26; hora pico 1.34 (antes 1.5, luego 1.14). Nunca dos paquetes encimados.
- Cajas chicas, medianas, grandes y sobres acolchados, con cinta, guía, código de barras y peso.
- Un lector con su línea roja lee cada paquete que entra.
- La camioneta llena baja su puerta, arranca, se aleja por el patio, y otra entra de reversa con su pitido. Se hunde un poco con cada paquete.
- Dos veces por turno una camioneta «sale ya»: su letrero parpadea nueve segundos y lo suyo vale doble.
- La caja que cae arriba descansa sobre la que le tocó abajo, mida lo que mida.

## 3. El cierre, contado
- Un minuto antes baja en cada fachada un tablero de tarjetas que se voltean. Se mece al llegar. En los últimos diez segundos se pone rojo; luego dice «Cerrado» y, al amanecer, «Abierto».
- El mismo reloj va bajo la hora. El texto de verdad se conserva para quien usa lector de pantalla.
- Lejos de un tablero, los últimos diez segundos salen grandes en pantalla. Frente a uno, no: ése ya cuenta.
- Todos los tableros son una sola pieza y un solo dibujo.

## 4. Animaciones con motivo
- **Ganar**: billetes o fichas vuelan hasta tu saldo y ahí ruedan sólo los dígitos que cambiaron. Si hay una ventana abierta, esperan a que la cierres.
- **Crecer**: papeles de colores y un anillo de luz desde donde tocaste, según el tamaño del logro.
- **Tus negocios**: al pasar, de cada uno sale lo que va ganando. No es dinero extra; se cobra igual.
- Ventanas, avisos y botones entran y responden al dedo.
- En las mesas nada vuela ni tapa casillas.

## 5. La llegada
- Nueve segundos: del cielo, entre nubes, sobre el mar, el muelle y la avenida, hasta la puerta del casino. Termina **exactamente** en la toma del menú: sin corte, el menú entra encima.
- Usa la hora y el clima que tenga el pueblo.
- Un toque o una tecla la salta. No sale al recargar por versión nueva, ni si el teléfono cerró el juego por memoria, ni si la persona pidió menos movimiento. Con el teléfono parado, espera.
- El borde del terreno nunca se ve pelón: bruma, nubes y suelo que sigue.

## No hacer
Emojis, colores chillantes de juguete, animaciones que estorben un botón, efectos que cambien probabilidades o pagos, ni nada que deje texturas o figuras cargadas al terminar.

## Listo cuando
`entrada.mjs`, `anima.mjs`, `luz.mjs`, `banda.mjs`, `bandapico.mjs`, `cierre.mjs` y la revisión completa pasan en 844×390, 667×375 y 1366×768, sin fugas y con la misma fluidez.
