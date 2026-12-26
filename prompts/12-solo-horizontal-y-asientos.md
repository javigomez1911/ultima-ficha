# 12. Sólo horizontal, asientos visibles y nada tapado

Actúa como diseñador de interfaz de mesas en vivo para celular, al nivel de los estudios que hacen casino en línea.

## Lo que se pidió
- El juego se juega siempre acostado. Con el teléfono parado aparece una pantalla que pide girarlo y no se puede tocar nada detrás.
- La tabla de estadísticas de baccarat no tapa la casilla de Banca ni ninguna otra.
- Todos los asientos libres se ven en su lugar de la mesa. Ninguno se va a la orilla ni queda fuera de la pantalla.
- Con dos o tres asientos, cada uno tiene una tacha roja, grande y clara para soltarlo.

## Cómo se construye
1. Pantalla de girar para todo aparato táctil en vertical, con dibujo del teléfono girando y la ayuda para quien trae bloqueada la rotación. En Android, además, pantalla completa y orientación fija al tocar Entrar.
2. El monito se dibuja sobre la casilla de apuesta de ese lugar, no sobre la silla: si la mesa se ve, el asiento se ve.
3. La cámara encuadra la mesa completa mientras queden asientos por escoger.
4. La tacha va junto a su casilla, hacia el jugador, con área de toque de 44 px y sin cubrir pares ni 21+3.
5. Las estadísticas viven en una franja que nunca pisa el paño donde se apuesta; se abren con un toque.

## Se comprueba
Con cada asiento de cada mesa, en 667x375, 740x360, 844x390 y 932x430: ningún monito fuera, ninguno encimado, ningún panel sobre casillas, todos los botones dentro.
