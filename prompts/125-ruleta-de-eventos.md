# 125. La ruleta de los eventos

## Lo que se pidió
Que el evento no sea fijo: una ruleta elige entre descuento en La Percha, ganancias en el casino, ganancias en los turnos y torneo relámpago; después otra ruleta dice el multiplicador o el descuento. Que no afloje la economía y que las dos ruletas queden muy bien hechas.

## Prompt
- Cada 45 minutos gira la ruleta de eventos, con casillas iguales. Cada cuatro eventos salen los cuatro, en un orden que no se puede adivinar, y nunca se repite uno seguido.
- La segunda ruleta es honesta: todas las casillas miden lo mismo, así que lo que se ve es la probabilidad. Casino x2, x3 y x5; turnos x2, x3 y x4; torneo x1, x2 y x3 en todos los premios; ropa de 10 a 50 %.
- El resultado sale de la hora de la base de datos: a todos les cae lo mismo sin que nadie lo mande.
- Nadie sabe antes qué toca: Objetivos sólo dice cuándo gira, y la cuenta junto al dinero espera a que la ruleta se detenga.
- Dibujo: un disco grande visto de cerca que entra por la orilla de la tarjeta, para que los números se lean en el celular. Aro dorado, flecha que brinca con cada clavo y suena. La casilla que salió se queda encendida y las demás se apagan. El número más difícil va en dorado.
- No tapa botones ni detiene a nadie. Sentado en una mesa no sale: sólo el aviso. Quien entra tarde ve la tarjeta con lo que salió. Con movimiento reducido cae directo.
- Economía: los turnos y el casino multiplicados reparten, en promedio, menos que cuando tocaban uno de cada dos eventos. Una prueba lo cuida.

## Dónde quedó
`src/evento.js` (`CUAL`, `CUANTO`, `tipo`), `src/ruletaz.js` (el disco), `src/eventoz.js`. Pruebas: `evento.test.mjs`, `ruletas.mjs`, `eventos.mjs`, `cuando.mjs`.
