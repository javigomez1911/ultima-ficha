# 34. Hambre y comida

Actúa como diseñador de juegos de vida cotidiana y programador de multijugador con anfitrión autoritativo. Haz que al personaje le dé hambre y que comer sea parte de la noche, sin que estorbe al casino.

## Regla de oro
El hambre da motivos para salir a caminar y gastar; nunca castiga con fichas, nunca corta una mano y nunca toca las probabilidades.

## Cómo baja
- `ha` va de 100 a 0 y la lleva quien reparte. Baja 4 puntos por minuto (25 minutos de lleno a vacío) y sólo mientras estás conectado. Con el juego cerrado no baja.
- Se guarda en la cuenta. Quien no la tenga empieza en 100.

## Qué se siente
- Un plato chico junto al dinero, que se va vaciando. Verde, ámbar abajo de 40 y rojo abajo de 20.
- Avisos a los 25 y a los 10, con un rugido de panza. Uno por nivel, no cada segundo.
- En 0: caminas en vez de correr, y no puedes sentarte, poner una apuesta nueva ni empezar un turno hasta comer. La mano que ya empezó se juega completa.
- Con más de 80, el turno de trabajo paga 10 % más («Bien comido»).

## Dónde se come
| Lugar | Qué vende |
|---|---|
| Taquería El Compadre | Tacos, torta, agua de jamaica |
| Nevería | Nieve y malteada |
| Carrito de elotes | Elote y esquite |
| La Curva, junto a la pista | Hamburguesa, papas, refresco |
| Barra del casino | Café, club sándwich, corte y langosta |
- En una mesa, el mesero trae lo de la barra: botón «Comer».
- La barra cuesta más. Salir a la calle es lo barato.
- Cada platillo dice cuánto cuesta y cuánto llena. Si ya estás lleno, no se cobra.
- Paga con pesos y completa con fichas; dentro del casino, al revés.
- Quien no trae ni para lo más barato recibe unos tacos fiados. Nadie se queda atorado.

## Se tiene que ver
- En la calle, el personaje se lleva la comida a la boca. En la mesa, llega el plato.
- Los demás lo ven también.

## Pruebas
Baja al ritmo correcto, no baja desconectado, se guarda, se bloquea y se desbloquea, fiado, precio exacto con pesos y fichas mezclados, y nada de esto cambia una mano en curso.
