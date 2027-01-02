# 124. Torneo relámpago y barata de La Percha

## Lo que se pidió
Un torneo rápido en el casino y descuentos en la ropa, súper bien hechos. El primer lugar gana 35,000.

## Prompt
- Torneo: dura diez minutos y todos empiezan con 5,000 fichas de torneo, aparte de las suyas. Las fichas de verdad nunca se tocan ni se guardan cambiadas, aunque se cierre el juego a la mitad.
- Dos minutos para apuntarse. Si ya entraron todos, empieza en 15 segundos. Se puede entrar tarde hasta que falten tres minutos.
- Cuentan todas las mesas menos póker y Hold'em, donde dos amigos se podrían pasar fichas. Quien se queda en cero recibe 2,500 más, una sola vez. Hay que jugar cinco manos para contar.
- Premios en dinero: 35,000, 5,000 y 2,500; los demás, 1,000. Los empates se reparten. Jugando solo la meta es juntar 10,000 y deja 2,000.
- En pantalla: la cuenta junto a tus fichas dice tu lugar y el tiempo; al tocarla se abre la tabla en vivo con premios y reglas. Al final, podio con lo que ganó cada quien.
- Si se va quien reparte, el torneo sigue en otro aparato con las mismas fichas.
- Barata: el precio normal tachado, el rebajado y cuánto ahorras; letrero con cuenta regresiva en la tienda y carteles en los cristales. Mientras dura, La Percha no cierra de noche. Si termina con la tienda abierta, los precios regresan en ese momento y no se cobra de más sin avisar.

## Dónde quedó
`src/torneo.js` (reglas), `src/torneoz.js` (ventana y podio), `src/cartel.js`, `src/tienda.js`, `src/cortinas.js`, `src/puerta.js`. Pruebas: `torneo.test.mjs`, `torneo.mjs`, `torneodos.mjs`.
