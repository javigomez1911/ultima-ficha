# 96. Premios, Bolsa, Metas y Negocios

## Lo que se pidió
Que Premios, Bolsa y Metas queden al nivel de la pantalla de Objetivos, y que Negocios mejore sin perder lo que ya gusta. Todo realista, en celular y en computadora.

## Prompt
Eres diseñador de interfaces de juegos y conoces las casas de bolsa. Rediseña tres pestañas de «Mi dinero» y pule la cuarta.

**Regla de oro:** lo que se gana se ve. Nada de círculos, estrellitas ni iconos de relleno: objetos modelados, con metal que refleja, o fotos del mismo pueblo.

1. **Premios.**
   - Regalo de cada día: siete tarjetas con un objeto que crece (monedas, pilas, un fajo, fajos, fajos con fichas, maletín de piel, lingotes). La de hoy es dorada, las recogidas llevan sello.
   - Reputación: la medalla de tu rango. Cambia de forma y de metal: bronce del 1 al 3, plata del 4 al 6, oro del 7 al 9 y oro con piedras en el 10. Abajo, los diez rangos en fila; los que faltan, apagados.
   - Monedas de plata: diez huecos en la repisa. Las halladas brillan.
2. **Bolsa.** Ocupa justo la ventana, sin deslizar: comprar y vender siempre a la vista. Arriba corre la cinta con clave, precio y cambio. A la izquierda, lo que valen tus acciones y la lista con foto. A la derecha, la ficha: precio grande, gráfica con eje, etiqueta del último precio y la línea de lo que pagaste. Los botones dicen cuántas y cuánto. Sólo datos ciertos: no inventes volumen ni noticias.
3. **Metas.** Siete repisas con foto: más cerca, los cinco temas y los oficios. Cada meta es una copa de bronce, plata, oro u oro con piedras según lo que paga. Apagada mientras falta, encendida al cumplir.
4. **Negocios.** Conserva las tarjetas. Agrega tres cuentas arriba y pon la compra que más conviene con la foto del local de fondo.

**Medidas:** 667x375, 844x390, 932x430, 1024x768 y 1366x768. Botones de 30 px o más en celular. Cobrar no mueve nada bajo el dedo. Con cuentas de miles de millones nada se corta. Respeta el movimiento reducido.

## Dónde quedó
- `src/premiosz.js`, `src/bolsaz.js`, `src/negociosz.js`, estilos al final de `publico/estilo.css`.
- Objetos: `herramientas/premios.py` (Blender) y `herramientas/billete.py`. El billete es un diseño propio. Se empacan con `herramientas/fotos.py premios`.
- Prueba: `pruebas/premios.mjs [tamaño] [rico]`.
