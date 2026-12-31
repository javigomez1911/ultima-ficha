# 94 · La Recta, una milla completa

## Papel
Diseñas carreras. Una recta larga sólo es mejor si hay decisiones de principio a fin; alargar el asfalto y esperar no es un reto.

## Qué cambia
La pista pasa de 180 a 720 metros. En pantalla vale por una milla: la velocidad que se muestra sale de ahí.

## Cómo se siente
1. Siete velocidades repartidas en toda la milla. El último cambio cae después del 72 % del tiempo y nunca pasa un tercio de la carrera sin uno.
2. Nitro en botellas: se sale con una, cada dos cambios perfectos seguidos dan otra, y caben dos. Un cambio malo rompe la racha. En primera patina y se desperdicia. No se enciman.
3. Un arco cada cuarto de milla. Al pasarlo se lee tu tiempo y si vas adelante o atrás, y por cuántos metros.
4. La orilla se mueve: postes, árboles, palmeras, lomas y anuncios de los negocios del pueblo. Ningún árbol tapa un arco ni un anuncio.
5. Una corrida perfecta dura de 18 segundos el carro más caro a 30 el Vocho.
6. La Lista va de menos a más: al primero le gana cualquiera; a La Patrona, casi sólo quien maneja sin errores. Con el mismo carro que el rival siempre se puede ganar.

## Lo que no se rompe
- Los tiempos de la pista corta no se comparan con los nuevos: el mejor tiempo empieza de cero. Ganadas, perdidas y rivales vencidos se quedan.
- Quien reparte revisa que el tiempo sea posible para ese carro. Hay 48 segundos para terminar.
- Cambia la red (v23): una versión vieja y una nueva no pueden correr juntas.
- La zona se parte en tramos de 140 metros: conserva la precisión y lo que queda atrás no se dibuja. En celular no debe costar más que antes.

## Rehacer la pista
`src/planos.js` (`RECTA`) manda sobre todo: salida, meta, arcos y anuncios. Después, `herramientas/zona_recta.py` se hornea, se empaca y se aligera.

## Listo cuando
`arrancon.test.mjs`, `recta.mjs` en celular y computadora, y `rectados.mjs` pasan; de día y de noche no hay huecos en el suelo, letreros tapados ni parpadeos.
