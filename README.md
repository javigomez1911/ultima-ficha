# La Última Ficha

Un casino en 3D dentro de un pueblo chico, para jugar con amigos (hasta ocho). Ruleta, blackjack con Pares y 21+3, baccarat y Texas Hold'em contra el dealer. Si te quedas sin fichas, trabajas en la taquería, el autolavado o la paquetería y regresas.

**Jugar:** https://javigomez1911.github.io/ultima-ficha/ o doble clic en `JUGAR.cmd`, que abre una ventana aparte con la tarjeta gráfica potente.

Una persona pulsa **Crear sala** y comparte el código de cinco letras. Las demás lo escriben y pulsan **Entrar**. Las fichas son de juguete: no se compran ni se cambian por dinero.

## Azar

Cada carta y cada giro salen de `crypto.getRandomValues`. Nada de lo que hagas, ganes o trabajes cambia las probabilidades. `node pruebas/reglas.mjs` compara la ventaja de la casa con la teórica.

## Cómo está hecho

| Archivo | Qué hace |
|---|---|
| `src/sidebets.js` | Pares y 21+3; los pagos se cambian en `SIDE_BET_PAYOUTS` |
| `src/reglas.js`, `src/sim.js` | Reglas y partida completa, sin gráficos |
| `src/red.js`, `src/sala.js` | Conexión directa entre computadoras; si se va quien reparte, sigue otra persona |
| `src/mundo.js`, `src/mesas.js`, `src/gente.js`, `src/trabajos.js` | Lo que se ve |
| `src/app.js` | Interfaz y controles |
| `herramientas/` | Construcción del pueblo y el casino en Blender, con la luz horneada |

```
npm install
node herramientas/construye.mjs
node herramientas/servidor.mjs 8140 publico
```

Pruebas: `node --test pruebas/*.test.mjs`, `node pruebas/reglas.mjs` y, con el servidor encendido, `solo.mjs`, `trabajos.mjs` y `varios.mjs`.
