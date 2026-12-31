# 84. Arrancones de noche en La Recta

## Qué es
Una pista de arrancones de verdad junto al circuito de La Costera: dos carriles, 720 metros que valen por una milla (ver 94), semáforo, caseta, gradas, arco de meta con tableros. A cualquier hora se corre con apuesta contra amigos o contra los ocho de La Lista. Practicar es gratis.

## Cómo se siente
- Gana quien reacciona y mete los cambios a tiempo; el carro ayuda, pero no maneja solo. Nada se decide al azar dentro de la carrera.
- Se juega con dos pulgares y nada más: dos botones grandes, uno en cada orilla. Nunca joystick: el carro va derecho solo.
- Antes del verde: **Acelera** (derecha) sube las revoluciones, y hay que tenerlas en lo verde. **Salir** (izquierda) suelta el freno.
- Después del verde: **Cambio** (izquierda) cuando la aguja entra a lo verde, y **Nitro** (derecha) mientras queden botellas. En primera patina: conviene de segunda en adelante.
- Computadora: Espacio sale y cambia, W acelera y mete nitro.
- Cada acierto se ve y se oye: «¡Perfecto!», «Temprano», «Tarde», «Patinaste».

## Reglas
1. Abre todo el día, con público de día y de noche. Practicar se puede siempre.
2. Reto entre amigos desde La Recta o desde Amigos, estén donde estén en el pueblo: apuesta de $0 a lo que traiga quien trae menos. Los dos ponen lo mismo y el que gana se lleva todo. Es dinero, nunca fichas.
3. Dos formas: **Con sus carros** (cada quien con el suyo, el mejor carro corre más) y **Parejos** (los dos carros corren igual, gana el chofer). Quien no tiene carro corre con uno prestado, siempre parejo.
4. Salir antes del verde es salida en falso: pierde quien se adelantó. Si los dos se adelantan, se regresa la apuesta. Empate exacto, también.
5. El tiempo que cuenta es reacción + recorrido. Gana quien cruza primero.
6. Lo apostado se aparta al aceptar. Si alguien se va antes del verde, se regresa completo; después del verde, pierde quien se fue.
7. Una carrera a la vez. Quien no corre la ve en vivo desde donde esté parado.
8. La Lista: ocho rivales, cada uno más rápido. Se retan en orden. Se paga la entrada y al ganar se recibe el doble, **una sola vez por rival**; después hay revancha sin dinero. Así no se vuelve una máquina de dinero.
9. Quien reparte decide: verifica que el tiempo sea posible para ese carro, mueve el dinero y avisa a todos.

## Física (src/arrancon.js, sin pantalla, igual en todos los aparatos)
- Todo se calcula en tiempo normalizado: una corrida perfecta dura exactamente lo que marca el carro, de 30 s el Vocho a 18 s el más caro.
- Siete velocidades. La fuerza depende de las revoluciones: baja si vas ahogado, cero si topas el limitador.
- Cambio perfecto entre .90 y .985 de la aguja: casi no corta. Temprano: caes ahogado. Tarde: pierdes en el limitador.
- Los rivales manejan con la misma física y las mismas reglas, con su propio error. Nunca hacen trampa.

## El lugar (zona `recta`)
Asfalto con dos bandas de hule quemado por carril, raya central, bardas bajas rojo y blanco, postes altos de luz blanca, focos colgados sobre la salida, caseta de dos pisos, gradas de metal, llantas, conos, arco de meta con tablero por carril. Se entra manejando por un camino nuevo atrás de la agencia. Todo horneado de día y de noche; se baja solo al acercarse.

## En pantalla
- Tacómetro grande abajo al centro, legible de reojo, con lo verde marcado; número de cambio y km/h adentro.
- Arriba, el semáforo mientras se espera y luego la línea de la pista con los dos carros.
- Al final, una tarjeta con reacción, tiempo y velocidad de los dos, quién ganó y cuánto. Revancha con un toque.
- Celular a fondo: nada bajo la muesca, nada encimado, botones de 96 px o más.

## Terminado cuando
Dos personas corren desde dos aparatos y ambas ven al mismo ganador; el dinero cuadra al peso; salir, desconectarse o quedarse sin contestar nunca pierde ni crea dinero; La Lista se puede ganar con el carro indicado; se ve bien de día, de noche y con lluvia; celular y computadora sin errores.
