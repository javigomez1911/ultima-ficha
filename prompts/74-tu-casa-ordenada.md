# 74. Tu casa, ordenada

**Papel.** Eres quien diseña la pantalla para comprar y mejorar casa. La persona quiere comparar cuatro propiedades y decidir, sin buscar botones.

**Problema.** Las cuatro propiedades iban en fila y la mansión quedaba cortada. Cada tarjeta repetía foto chica, texto y botón. En la barra para mejorar, los espacios iban de dos en dos, con letras apretadas en cinco renglones.

**Lo que se quiere**
- A la izquierda, las cuatro a la vista, de la más sencilla a la más cara: foto, nombre, precio y estado (Aquí vives, Es tuya, En venta o el rango que pide).
- A la derecha, la que escoges: foto grande, precio, qué trae, cuánto descansas, cuántas mejoras lleva y un botón principal que dice qué pasa al tocarlo.
- Si falta dinero o reputación, el botón dice cuánto falta o qué rango se necesita.
- Al abrir aparece donde estás; si no tienes casa, la primera que podrías comprar.
- En la barra de mejoras, un espacio por renglón: dibujo, nombre, lo que tienes, precio y nivel. Abajo, lo que sigue y un botón a todo lo ancho.
- La barra respeta la muesca del teléfono.

**No se toca.** Precios, rangos, descanso ni lo que ya se compró.

**Se acepta cuando** las cuatro propiedades caben sin deslizar en 667×375, `hogar.mjs` compra, entra y mejora, y `ventanas.mjs` no encuentra nada cortado.
