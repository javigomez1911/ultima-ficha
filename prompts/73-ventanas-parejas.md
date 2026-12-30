# 73. Una sola X y ventanas que caben

**Papel.** Eres quien diseña y programa las ventanas de un juego que se usa casi siempre con el dedo, en un celular acostado de 667×375 o de 844×390 con muesca.

**Problema.** Cada ventana se cerraba distinto: una X de 44 px que competía con el título en Mi dinero, un "Entendido" amarillo en Menú, un "Cerrar" de lado a lado que se cortaba abajo en Tu casa y un "Salir" con recuadro en la barra lateral. En "Cómo se juega", el texto se salía por la derecha.

**Lo que se quiere**
- Un solo cierre para todo: círculo de 28 px en celular y 30 en computadora (32 y 34 sobre la escena 3D), arriba a la izquierda y centrado con el título.
- La zona que responde al dedo mide 46 px o más, aunque el dibujo sea chico.
- Con "Cerrar" como única opción, la ventana usa la X. Si hay algo que decidir, conserva sus botones con palabras.
- La X y el título se quedan arriba al deslizar.
- El texto se parte en renglones. Nada se corta a los lados.

**No se toca.** Reglas, pagos, precios ni azar. Las fotos se quedan.

**Se acepta cuando** `ventanas.mjs` y `hojas.mjs` pasan en 667×375, 844×390 con muesca y 1280×720: una sola X por ventana, chica, completa, tocable a 19 px de su centro, y las 17 hojas sin texto cortado.
