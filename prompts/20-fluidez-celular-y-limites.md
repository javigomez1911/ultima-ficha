# 20. Correr, fluidez en celular y límites altos

**Pedido:** poder prender o apagar *Correr* sin dejar de caminar, que el juego no se trabe en celular y se vea mejor, y que en las mesas altas se pueda apostar más.

## Correr
- El botón responde al tocarlo (`pointerdown`), no con `click`: el teléfono no manda `click` de un segundo dedo mientras el primero sigue en la palanca.
- `pruebas/correr.mjs` lo prueba con dos dedos a la vez.

## Fluidez
- Nada de `transmission` en celular: obliga a dibujar toda la escena dos veces. El cristal es transparente normal.
- `herramientas/ligero.mjs zonas` aligera los muebles (error de 9 mm) y corta lo grande en cuadros de 18 m. Correrlo después de cada horneado.
- Lo que no sale en pantalla no se dibuja ni se calcula (`Mundo.recorta`): gente, mesas y la zona donde no estás.
- Quien no cambió de pose conserva sus huesos del cuadro anterior.
- Cada valor de ficha se dibuja de una vez, no de tres.
- La resolución sólo baja si eso de verdad lo hace más fluido; si no, regresa (`Mundo.afina`). La calidad que escogió la persona no se toca.
- Medir con `pruebas/fluidez.mjs`, `pruebas/peso.mjs` y `pruebas/perfil.mjs`.

## Límites
| Mesas altas | Antes | Ahora |
|---|---|---|
| Ruleta, blackjack, baccarat, Dragón Tigre, Dados | 100,000 | 10,000,000 |
| Hold'em | 50,000 | 10,000,000 |
| Apuestas de lado | 10,000 | 1,000,000 |
| Entrada al póker alto | 400,000 | 1,000,000 |

Hay fichas de 100 mil, 500 mil y un millón; la charola enseña cinco según lo que traigas. Los mínimos no cambian.

## Entrar siempre
- El pueblo vive en el teléfono de quien lo abre. Si ese teléfono se congela, el nombre queda ocupado hasta minuto y medio y nadie podía entrar.
- Ahora, si no contesta en 9 segundos, todos se juntan en un relevo con el mismo nombre; quien lo abre recupera el nombre en cuanto se libera (`Red.mundo`, `Red.recupera`).
- `pruebas/dormido.mjs` imita el teléfono congelado.

## Negocios
- La caja no tiene límite de horas: junta hasta que se cobre.

## Cambios del 27 de diciembre de 2026
- El personaje siempre corre; no hay botón de correr ni tecla para eso.
- Blackjack y Baccarat no muestran la mano en grande en un panel: las cartas se leen en el paño. Las demás mesas sí la muestran en celular.
- La cámara se acerca a las cartas del dealer: Blackjack (turno del dealer y resultado), Baccarat y Dragón Tigre (reparto y resultado), Hold'em (cartas comunitarias, final y resultado). Regresa sola a la mesa completa. En Blackjack el aviso de arriba dice cuánto tienes mientras juega el dealer.
- El aviso de ganancia va pegado abajo: nunca tapa cartas.
- Pruebas: `pruebas/dealer.mjs`, `pruebas/cerca.mjs`, `pruebas/altas.mjs`, `pruebas/correr.mjs`.
- Límites altos nuevos: 50,000,000 por apuesta y 5,000,000 de lado; póker alto igual, 1,000,000. Fichas nuevas de 5 y 10 millones.
- Blackjack con más personas: la cámara encuadra siempre las manos de todos y las del dealer. El acercamiento sólo al dealer queda para quien juega solo. Prueba: `pruebas/manos.mjs`.

## Mesas altas sin límite
- Ruleta, Blackjack, Baccarat, Hold'em, Dragón Tigre, Dados y Póker altos: sin tope, tampoco en las apuestas de lado. El único límite es lo que traigas. Los mínimos no cambian.
- El jackpot de Hold'em sigue siendo una apuesta fija.
- Fichas nuevas de 100 millones, y de mil, 10 mil y 100 mil millones. La barra del póker avanza por proporción cuando la cantidad es enorme.
- Una cuenta guarda hasta 1,000,000,000,000,000 fichas (`TOPE` en `src/sim.js` y `base/v5-tope.sql`).

## Actualización automática
- Quien abre el pueblo reparte con sus propias reglas. Si trae una versión vieja, todos juegan con las reglas viejas (así seguía saliendo el tope de 50,000,000).
- `herramientas/construye.mjs` pone una marca en `publico/version.json` y en los enlaces de `index.html`. `src/version.js` la revisa al entrar, cada 45 segundos y al volver a la pestaña.
- Si hay otra versión, avisa, espera a que termine la ronda o el trabajo, recarga y regresa a la persona al mismo pueblo.
- Si cambian las reglas de forma incompatible, también hay que subir `PRE` en `src/red.js`.
- En celular, el letrero de la mesa alta dice "sin límite". Prueba: `node pruebas/actualiza.mjs`.
