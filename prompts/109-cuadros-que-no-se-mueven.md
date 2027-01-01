# 109. Cuadros que no se mueven y préstamo de cien mil

## Lo que se pidió
Que en Objetivos los cuadros no se recorran a la derecha ni se peguen los textos cuando crece el dinero. Que el préstamo más grande sea de $100,000. Y regresar las cuentas a como quedaron la última vez.

## Causa
Los premios crecen con lo que ganan tus negocios. Los cofres y los botones medían lo que midiera su cifra: con $300 se veían bien, con $109,710 el cofre se encogía, el texto se salía de su cuadro y "Cobrar todo" no cabía en el botón. En Metas pasaba lo mismo. Además, en celulares angostos la hoja de Objetivos no tenía límite de ancho: un renglón largo la ensanchaba y todos los cuadros se salían por la derecha.

## Prompt
Que Mi dinero se vea igual de acomodado con $300 que con cientos de millones.

- Cada cuadro tiene su medida fija. La cifra se acomoda al cuadro, nunca al revés.
- En los premios, las cifras usan siete letras o menos: completas hasta $99,999, luego "$109 mil" y "$2.4 M". Siempre redondean hacia abajo; al cobrar se ve la cantidad completa.
- El cofre va a la izquierda y su premio en una columna fija, en celular y en computadora.
- Ninguna hoja puede ser más ancha que su ventana. En celular angosto, los avisos del casino y del banco van en dos renglones.
- En celular, el premio de cada objetivo va abajo, junto a su avance: el título usa todo el ancho, nunca pasa de dos renglones y los nueve caben sin deslizar.
- La prueba abre las cinco pestañas con cinco fortunas distintas y mide que nada cambie de lugar ni de ancho, y que ningún texto se corte ni se pegue.
- El banco presta hasta $100,000. Los escalones del historial se ajustan para que se pueda llegar a Platino con ese tope.

## Dónde quedó
`chica` en `src/numeros.js`, final de `publico/estilo.css`, `NIVEL` y `MUCHO` en `src/banco.js`, `base/v22-prestamo-cien-mil.sql`. Pruebas: `pruebas/recorre.mjs`, `pruebas/banco.test.mjs`, `pruebas/prestamo.mjs`.
