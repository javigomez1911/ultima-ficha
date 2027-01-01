# 116. Caja de cambio y teclado

## Lo que se pidió
Una ventana de cambio más bonita, de fichas a dinero y de dinero a fichas. Y que el 0 del teclado no quede junto a la barra del iPhone con la que se cambia de aplicación.

## Causa
El teclado era el del teléfono: el 0 queda hasta abajo, pegado a esa barra, y al tocarlo se salía del juego.

## Prompt
Cambiar debe sentirse como estar en una ventanilla de verdad.

- Dos tarjetas: «Entregas» y «Recibes», con su saldo. Un botón redondo entre las dos voltea el sentido.
- Atajos: cuarta parte, mitad y todo.
- Teclado propio a la derecha, con 00 y borrar. Siempre arriba de la barra del iPhone.
- El mismo teclado sale en cualquier campo de cantidad: banco, baúl, póker y «Darle a…». Nunca tapa el campo: la ventana se recorre.
- No depende del foco del campo: el iPhone se lo quita con cada toque. Sólo se cierra con «Listo», al tocar fuera o al cerrarse la ventana.
- Tocar un atajo o «Dar» no mueve la ventana bajo el dedo.
- En el baúl el teclado va dentro de la ventana y todo cabe sin deslizar.
- En computadora se escribe normal; la tecla que abre la ventana no cae en el campo.

## Dónde quedó
`src/cajaz.js`, `src/teclas.js`, `baul()` en `src/app.js`. Pruebas: `pruebas/caja.mjs <vp> <orilla>` y `pruebas/cambiomesa.mjs` y `pruebas/teclado.mjs` (con toques reales).
