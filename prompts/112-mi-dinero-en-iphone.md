# 112. Mi dinero en iPhone

## Lo que se pidió
Con una captura: en Objetivos, los botones del evento y del banco tienen textos que se van a la derecha y se salen de su cuadro.

## Causa
El título y el detalle iban en un solo renglón sin poder doblarse. El iPhone deja unos 59 puntos libres a cada lado por la cámara, la ventana queda más angosta y ya no caben. Las pruebas sólo medían el ancho de la pantalla, sin esas orillas.

## Prompt
Que Mi dinero se vea entera en un iPhone acostado, con las orillas de la cámara.

- Evento y banco en dos renglones: título arriba, detalle abajo.
- Objetivo por cobrar: título arriba y el botón abajo a lo ancho, «Cobrar $300» en un renglón. Mide lo mismo que los demás.
- Los nueve objetivos caben sin deslizar.
- Las fichas de Metas tienen un ancho mínimo: si no caben, se deslizan de lado; nunca se aprietan.
- La barra de muchos pasos (0 de 10) se distingue aunque sea corta.
- Las pruebas simulan las orillas y revisan que ningún texto pase de su cuadro.

## Dónde quedó
`publico/estilo.css`. Pruebas: `pruebas/recorre.mjs <vp> <orilla>` y `pruebas/objetivos.mjs <vp> <orilla>`.
