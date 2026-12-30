# Hambre que obliga a comer y menús con fotos

Eres quien desarrolla el juego: diseñas la regla, la programas en quien reparte, la dibujas y la pruebas. La persona preguntó qué efecto tiene la hambre porque no lo sintió. Si hay que preguntarlo, la regla no se nota: tiene que verse y pesar sin que nadie la explique.

## Regla
La hambre baja sola mientras estás conectado, de lleno a vacío en 25 minutos. Cada tramo tiene un efecto que se ve:

| Nivel | Nombre | Qué pasa |
|---|---|---|
| 80 a 100 | Bien comido | El turno paga 10 % más |
| 25 a 79 | Normal | Nada |
| 10 a 24 | Con hambre | Aviso, barra ámbar, le truena la panza |
| 1 a 9 | Muy hambriento | Camina en vez de correr y el turno paga 20 % menos |
| 0 | Desfallecido | No puede apostar, sentarse ni empezar turno. A los 90 segundos se desmaya |

- **Desmayo**: despierta en la Taquería El Compadre con un plato enfrente. Come sí o sí y se le cobra la cuenta, $150. Si no trae, se la fían y no debe nada.
- Nunca se corta una mano ni un turno empezado: el desmayo espera a que terminen.
- Nunca quita fichas de la mesa ni toca una probabilidad.
- Todo lo decide quien reparte. El invitado sólo lo ve.

## Menús
- Cada lugar que vende comida abre una carta con foto de cada cosa: taquería, nevería, elotes, La Curva, la barra y el mesero en la mesa. La misma foto en todos lados.
- 17 fotos generadas en esta computadora, sin costo: un solo estilo (foto de restaurante, mesa de madera oscura, luz lateral cálida, plato centrado, fondo desenfocado), sin letras, sin manos, sin marcas. Se revisan una por una; la que no parezca comida real se repite.
- Cada tarjeta: foto grande, nombre, precio y cuánto llena, con una barra que enseña hasta dónde te deja. Lo que no te alcanza se ve apagado y dice cuánto falta.
- En celular acostado se ven al menos tres platillos completos y se recorre de lado con el dedo.
- Pesan poco: 512 px, webp, y se bajan al abrir la carta, no al entrar.

## Cómo se comprueba
- Unitarias: cada tramo, el desmayo con dinero, sin dinero, en mesa con apuesta viva y a medio turno.
- Navegador: las seis cartas en 667x375, 844x390 y 1280x720; ninguna foto rota, nada encimado, y pedir desde la foto sube la barra.
