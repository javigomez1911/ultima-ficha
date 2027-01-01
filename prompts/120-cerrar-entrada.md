# 120. Cerrarle la entrada a alguien

## Lo que se pidió
Que una persona que nadie conoce ya no pueda jugar.

## Causa
Juega sin cuenta: no hay nada suyo en la base que se pueda cerrar.

## Prompt
Cerrar la entrada a una persona sin estorbar a nadie más.

- El nombre va en clave en el código.
- El aparato que ya jugaba con ese nombre queda fuera, aunque lo cambie o abra una cuenta.
- Quien lleva el pueblo tampoco deja pasar ese nombre.
- Se revisa una vez por aparato: quien lo escriba después, por casualidad, sólo debe escoger otro.
- Mensaje corto y sin insultos.

Límite: si borra los datos de su navegador y usa otro nombre, el juego no puede saber que es la misma persona.

## Dónde quedó
`src/veto.js`, `src/sala.js`, `lista_()` en `src/app.js`. Prueba: `pruebas/veto.test.mjs`. Para cerrar a otra persona: agregar su clave (`huellaN`) a `q` y subir `n`.
