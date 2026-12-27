# 17. Sala de póker de seis lugares con NPCs

Actúa como programador senior de póker en línea y como director de arte de una sala de cartas.

## Lo que se construye
Un ala propia del casino con dos mesas ovaladas de Texas Hold'em sin límite, de persona contra persona:
- Mesa de entrada: ciegas 10 y 20, se entra con 400 a 4,000.
- Mesa alta: ciegas 1,000 y 2,000, se entra con 40,000 a 1,000,000.

## Regla de los NPCs
Son seis lugares. **NPCs en cada mesa = 6 − personas conectadas al pueblo.** Con 3 personas hay 3; con 2 hay 4; con 1 hay 5. Cuando alguien llega, un NPC termina su mano y deja la silla. Es la única mesa del casino donde juegan NPCs.
- Deciden sólo con sus dos cartas y las de la mesa. Nunca ven el mazo ni las cartas de otros.
- Cada uno tiene su estilo: cerrado, suelto, agresivo o tranquilo.
- Nunca hacen esperar: piensan entre uno y tres segundos.

## Reglas
1. Mazo de 52 barajado con azar criptográfico en cada mano.
2. Botón que rota, ciegas, cuatro rondas de apuesta, subida mínima igual a la última subida.
3. Un all-in menor que la subida mínima no vuelve a abrir las apuestas a quien ya había hablado.
4. Botes laterales exactos. En empate se reparte; la ficha que sobra es del primero a la izquierda del botón.
5. Mano a mano, el botón pone la ciega chica y habla primero antes del flop.
6. Las fichas de la mesa se separan de la bolsa. Al levantarse, regresan completas. Si se corta la partida, vuelve también lo que estaba en el bote.
7. Sin comisión de la casa.

## Se comprueba
Miles de manos al azar en las que no aparece ni se pierde una ficha; botes laterales de tres niveles; que la vista de cada persona nunca traiga cartas ajenas; que el número de NPCs siempre cumpla la regla.
