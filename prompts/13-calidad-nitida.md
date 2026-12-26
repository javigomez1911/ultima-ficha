# 13. Que se vea nítido sin mover la calidad

Actúa como ingeniero gráfico de juegos para teléfono.

## Lo que se pidió
La calidad se bajaba sola a baja y las cartas casi no se veían. Todos deben ver bien desde el principio, sin que el juego se cierre ni se trabe.

## Cómo se construye
1. En teléfono se gasta en nitidez, no en efectos: resolución alta de dibujo, sin sombras de contacto ni brillo extra.
2. La memoria se cuida aparte, con imágenes ligeras. Las cartas y los paños nunca usan la versión chica.
3. Si el teléfono se cansa, la resolución baja poco, tiene un piso en el que las cartas se leen y se recupera sola.
4. Lo que la persona escoge en el menú se respeta y se guarda. Nadie se lo cambia.

## Se comprueba
Simulando un teléfono lento durante varios minutos, la resolución nunca baja del piso, y el valor de una carta se lee en una captura del tamaño real.
