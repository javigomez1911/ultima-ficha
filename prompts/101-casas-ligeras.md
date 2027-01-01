# 101. Casas que corren bien en celular

## Lo que se pidió
Que el juego esté bien renderizado en todo tipo de aparato, también adentro de las casas nuevas.

## Causa
Adentro de una casa se dibujaba mucho que nadie ve. Las casas están en su lugar real, así que al mirar hacia el centro se dibujaba el pueblo completo, a más de cien metros y ya borrado por la neblina. El espejo lo volvía a dibujar entero, aunque en él sólo cabe el cuarto. Y un baúl lleno eran unas doscientas piezas sueltas.

## Prompt
Deja de dibujar lo que no se ve, sin que cambie lo que sí se ve.

- **Lo lejano.** Estando en casa, lo que queda a más de cien metros no se dibuja. La vista por la ventana conserva el barrio, el mar y el cielo. Al salir regresa todo.
- **Lo que se mueve** se vuelve a medir cada tanto, por si se acerca. La gente de la calle se dibuja hasta los sesenta metros.
- **El espejo** enseña el cuarto, los muebles, las mascotas y a quien se para enfrente, no el pueblo.
- **El baúl.** Fajos y monedas en unas cuantas llamadas; madera y herrajes, una pieza por material. Se ve igual.
- **Sin trampas.** No se baja la resolución, ni las texturas, ni las luces.
- **Medido, no supuesto.** Con el procesador cuatro veces más lento, cuadro por cuadro, antes y después.

## Dónde quedó
`despeja`, `capa` y `lejanos` en `src/mundo.js`, el espejo en `src/hogar.js`, `funde` y `varias` en `src/baul.js`. Prueba: `pruebas/fluidez.mjs 4 casa:loft`. Cuadro: Loft de 104 a 43 ms, Residencia de 71 a 40, Departamento de 73 a 42.
