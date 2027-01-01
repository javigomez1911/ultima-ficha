# 121. Al pueblo sólo con cuenta

## Lo que se pidió
Que una persona (o programa) que nadie conoce deje de entrar.

## Causa
Jugaba sin cuenta. Bloquear su nombre no bastaba: lo cambiaba y volvía en minutos.

## Prompt
Cerrar la entrada de raíz, sin estorbar a quienes ya juegan.

- Al pueblo con los demás sólo se entra con cuenta. Jugar solo sigue abierto.
- Para abrir una cuenta hace falta la clave de invitación. Las cuentas de antes entran igual.
- La clave nunca va en el código ni en la base: sólo su huella. Diez intentos por hora desde la misma red.
- Quien reparte comprueba el pase de quien llega; no confía en lo que diga el menú del otro.
- El pase sólo sirve para esa persona en ese pueblo.
- Si las cuentas no contestan, quien reparte deja pasar: no es culpa de quien llega.
- Una cuenta se puede cerrar: pierde la sesión en todos sus aparatos.
- Los mensajes dicen qué falta y abren la ventana de la cuenta.

## Dónde quedó
`base/v24-entrada.sql`, `PIDE` en `src/candado.js`, `pase` y `ve` en `src/nube.js`, `revisa` en `src/sala.js`, `arranca` en `src/app.js`, `src/cuentaz.js`. Prueba: `pruebas/entrada.mjs`.
