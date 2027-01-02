# 123. El X2 ayuda, pero no se salta el pueblo

## Lo que se pidió
«Lo que quiero es que los eventos del X2 y eso no cambie la economía, es obvio que se ganará más dinero y se avanzará más rápido pero que igual esté difícil subir de negocios. No quites lo que ya tenemos, sólo a lo mejor dificúltalo más lo que sigue.»

## Causa
Abrir una sucursal (niveles 11, 21, 31 y 41) duplica lo que gana el negocio, pero costaba lo mismo que una mejora cualquiera y no pedía nada más. Era la mejor compra del juego: se pagaba sola en unas horas. Con una buena noche de casino X2 se abrían varias de golpe.

## Prompt
Eres quien diseña la economía de un juego de pueblo y casino. El casino puede pagar mucho en una noche; el pueblo tiene que seguir siendo un camino largo.

- **Nada se quita.** Dinero, fichas, negocios, niveles y sucursales ya abiertas se quedan. Sólo cambia lo que falta por comprar.
- **El evento no se toca.** Sigue sin máximo y en todas las mesas.
- **Una sucursal es un local nuevo, no una mejora.** Cuesta 3 veces lo de su nivel (`ABRIR`).
- **Cada sucursal encarece las mejoras de ese negocio:** ×1, ×1.25, ×1.5, ×1.75 y ×2 (`CARO`).
- **También pide reputación:** rango 3, 5, 7 y 9 (`pideS`). La reputación sale de trabajar y de los objetivos, no del dinero. Quien ya pasó ese nivel sigue mejorando dentro de su sucursal.
- **Los seis negocios más grandes** cuestan cerca de 30 % más.
- **El arranque queda igual:** los niveles 1 a 10 de los nueve primeros negocios cuestan lo mismo que antes.
- «De 10 en 10» y «Lo que alcance» se detienen en la sucursal que aún no toca. El botón dice «Falta reputación» y el renglón dice qué rango.
- Ritmo con 45 minutos al día y sin apostar: seis negocios en los primeros días, los quince en poco más de tres semanas y todo al máximo en unos nueve meses (antes, unos cuatro).

## Dónde quedó
`src/negocios.js` (`costo`, `CARO`, `ABRIR`, `pideS`, `compraN`), `src/fama.js` (`faltaR`), `src/sim.js` (acción `negocio`), `src/negociosz.js`, `src/dichos.js`. Pruebas: `pruebas/negocios.test.mjs`, `pruebas/ritmo.test.mjs`, `pruebas/sucursal.mjs`.
