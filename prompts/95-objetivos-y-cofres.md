# 95 · Objetivos y cofres que dan ganas de cobrar

## Papel
Diseñas la pantalla que una persona abre veinte veces por noche. En un vistazo tiene que saber tres cosas: qué le falta, qué ya puede cobrar y cuánto le falta para el siguiente cofre.

## Qué cambia
La pestaña "Hoy" juntaba objetivos, cofres, regalo, reputación y monedas en una lista larga. Ahora son dos: **Objetivos**, sólo con los nueve del día y sus cofres, y **Premios**, con lo demás.

## Los cofres
1. Son objetos de verdad, modelados y fotografiados en Blender: madera con hierro, nogal con plata, piel roja con oro. Se distinguen por el material, no por un número.
2. Cada cofre lleva debajo tres marcas, una por objetivo. Las tres filas juntas son el camino completo de nueve.
3. Cerrado se ve apagado y dice cuántos faltan. Listo se ilumina, se mueve de vez en cuando y dice "Abrir". Abierto enseña el tesoro.
4. Al abrirlo ocupa toda la ventana: se sacude, la tapa sube, brilla y el dinero cuenta hasta su total. Dura menos de cinco segundos y un toque lo adelanta o lo cierra.
5. "Cobrar todo" también abre el mejor cofre que haya, con la suma de todo.

## Los objetivos
1. Una tarjeta con foto por objetivo: el local donde se trabaja, la mesa donde se juega o la cosa que hay que hacer. Nunca un dibujo de línea.
2. El texto va sobre la parte oscura de la tarjeta y la foto a la derecha. Un título nunca se corta.
3. Hasta diez pasos, el avance se ve en marcas que se pueden contar. Con más, en barra.
4. Lo que ya se puede cobrar tiene orilla dorada y su botón; toda la tarjeta cobra. Lo cobrado se apaga y recibe un sello.
5. El orden se decide al abrir: primero lo cobrable. Cobrar uno no mueve los demás bajo el dedo.

## Cómo se acomoda
- Computadora y celular grande: tres por tres, los nueve a la vista sin deslizar.
- Celular chico: dos columnas y se desliza.
- Los cofres siempre arriba y completos.

## Lo que no se rompe
- Lo que paga cada objetivo y cada cofre es lo mismo. Nada toca las probabilidades del casino.
- Con movimiento reducido, el cofre aparece abierto y nada se sacude.
- Las fotos son del juego o hechas para el juego. Ninguna marca real.

## Rehacer las imágenes
`herramientas/cofres.py` hace los cofres cuadro por cuadro; `pruebas/fotosmesas.mjs` toma las mesas.

## Listo cuando
`pruebas/objetivos.mjs` pasa en 667x375, 844x390, 932x430, 1024x768 y 1366x768: nada cortado ni encimado, se cobra uno, se abre un cofre, se cobra todo y se cierra.
