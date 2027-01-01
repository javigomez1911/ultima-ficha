# 104. Eventos de quince minutos

## Lo que se pidió
Eventos por cierto tiempo, como en los tycoon de Roblox: uno donde lo que ganes en el casino vale x2 y otro donde los turnos pagan doble, de unos 15 minutos. Y después: que la animación de los x2 esté súper buena, con apoyo de 21st.dev, y que salga pero sin ser repetitiva. Luego preguntó si la mini ruleta siempre cae en x2, y pidió que x3 y x5 salgan sólo de vez en cuando.

## Prompt
Haz que el pueblo tenga fiestas cortas que den ganas de quedarse.

- Cada 45 minutos empieza uno y dura 15. Se turnan: turnos al doble, casino al doble.
- El horario sale del reloj de la base de datos: todos ven el mismo evento al mismo tiempo, y adelantar el reloj del celular no sirve.
- **Turnos al doble**: la paga completa se duplica y el recibo lo explica en su renglón. Si empezaste durante el evento, cuenta aunque termines hasta cuatro minutos después.
- **Casino al doble**: se agrega una vez la ganancia, no lo apostado. Cuenta para las primeras 10,000 fichas ganadas por persona en cada evento. No aplica al póker entre personas. El azar no se toca: sólo cambia lo que se paga.
- **La mini ruleta sí sortea**: 85 % x2, 12 % x3, 3 % x5. El número sale del evento, no del aparato: a todos les toca el mismo y no cambia al recargar. Mientras no empieza sólo se dice "Casino x2 o más". El triple llega en azul y el de cinco en negro con dorado, para que se reconozcan de lejos. Los turnos siempre son x2.
- **Se anuncia una sola vez por evento** en cada aparato, con un letrero que baja colgado de sus cadenas y se mece hasta quedarse quieto. Los focos prenden lado por lado, una luz le da la vuelta al marco y el título entra letra por letra. En el casino el número gira como carrete de tragamonedas; en los turnos el x2 cae como sello. Al caer saltan chispas y el letrero acusa el golpe.
- **Se va volando a la cuenta regresiva**, con fichas o billetes detrás: así se aprende dónde quedó. Dura unos seis segundos, no detiene nada y no hay que cerrarlo.
- **Nunca estorba.** No sale encima de una ventana. Si estás en una mesa o en un turno sólo llega el aviso y brilla la cuenta.
- **Cobrar se siente doble.** En la mesa primero se lee lo que pagó la mano, cae el x2 y el número sube. En el recibo del turno, el renglón del evento va al final de lo que dobla: cae el x2 junto al total y el total se hace el doble a la vista. Es corto y chico, para que aguante verse muchas veces.
- **Cuenta regresiva** en tarjetas que giran, pegada a tu dinero. En la mesa va en el renglón de la comida para no agrandar el cuadro, y dice "al tope" cuando ya ganaste lo que da el evento. El último minuto late tres veces y se queda quieta.
- En Mi dinero, Objetivos dice qué evento hay o en cuánto empieza el siguiente.
- Con movimiento reducido no hay animaciones, pero sí toda la información.
- De 21st.dev sale la idea del movimiento (luz que recorre la orilla, letras que entran desenfocadas, destellos, rayos); la letra, los colores y los dibujos son los del juego.

- **Las pruebas.** El evento depende de la hora real, así que una prueba de pagos daba distinto según el minuto. `pruebas/sin.mjs` y `pruebas/nav.mjs` los apagan; sólo `evento.test.mjs` y `eventos.mjs` los encienden, corriendo el reloj.

## Dónde quedó
Reglas en `src/evento.js`, pantalla en `src/eventoz.js`, estilos en `publico/estilo.css`. Pruebas: `pruebas/evento.test.mjs` y `pruebas/eventos.mjs`.
