# 105. Placas que se quedaban en memoria

## Lo que se pidió
Que el juego vaya fluido en cualquier aparato. Salió en la revisión antes de publicar el banco.

## Causa
Cada carro dibujaba sus dos placas desde cero. Al irse el carro se soltaba su material, pero no el dibujo de la placa: cada turno del autolavado dejaba dos texturas en la tarjeta de video. Además cada placa se sorteaba por separado, así que la de adelante y la de atrás no coincidían.

## Prompt
Que ningún trabajo deje cosas en memoria, aunque se repita toda la tarde.

- Un solo dibujo por número de placa, compartido entre la de adelante, la de atrás y todos los carros que la traigan.
- Cada carro sortea su placa una vez.
- La prueba de memoria espera a que terminen de bajar el barrio, la costa y el banco, y repite el autolavado diez veces: los primeros turnos estrenan modelos y suben; después debe quedarse parejo.
- Otra cosa que se vio: en celular, la X de la tarjeta de propina caía encima de la palabra Propina. Va en su lugar, al final del renglón.

## Dónde quedó
`placaT` en `src/coches.js`, `#prop` en `publico/estilo.css`. Prueba: `pruebas/fuga.mjs`.
