# La Última Ficha

Un casino en 3D dentro de un pueblo chico y abierto, para jugar con amigos (hasta ocho por pueblo). Dos mesas de ruleta, blackjack con Pares y 21+3, baccarat y Texas Hold'em contra el dealer con Trips y jackpot progresivo, una de límite bajo y otra de límite alto, y Crazy Time con sus cuatro shows. En el pueblo hay cinco trabajos: taquería, autolavado, paquetería, taxi y electricista.

**Jugar:** https://javigomez1911.github.io/ultima-ficha/ o doble clic en `JUGAR.cmd`, que abre una ventana aparte con la tarjeta gráfica potente.

**Entrar al pueblo** lleva siempre al mismo mundo y con tus mismas fichas. Para estar sólo con conocidos, inventa un nombre de pueblo y comparte el enlace. Las fichas son de juguete: no se compran ni se cambian por dinero.

## Azar

Cada carta y cada giro salen de `crypto.getRandomValues`. Nada de lo que hagas, ganes o trabajes cambia las probabilidades. `node pruebas/reglas.mjs` compara la ventaja de la casa con la teórica.

## Dónde se guardan las fichas

Sin cuenta, en el navegador de ese aparato. Con cuenta (usuario y contraseña), en una base de datos de Supabase, y te siguen a cualquier aparato. Sólo un aparato a la vez puede guardar, para que no se dupliquen fichas. La base está en `base/cuentas.sql`: las tablas no se pueden leer desde la API, las contraseñas van cifradas con bcrypt y los intentos están limitados.

Las partidas corren entre los aparatos de quienes juegan, así que el servidor no comprueba cómo se ganó cada ficha: quien sepa programar puede inflar su propia cuenta.

## Cómo está hecho

| Archivo | Qué hace |
|---|---|
| `src/sidebets.js` | Pares y 21+3; los pagos se cambian en `SIDE_BET_PAYOUTS` |
| `src/holdem.js` | Mejor mano de siete, Trips y jackpot, por asiento |
| `src/crazymath.js` | Rueda de 54, Top Slot y los cuatro shows, sin gráficos |
| `src/reglas.js`, `src/sim.js`, `src/bots.js` | Reglas, partida completa y clientes del casino |
| `src/red.js`, `src/sala.js` | Conexión directa entre aparatos; si se va quien reparte, sigue otra persona |
| `src/mundo.js`, `src/panos.js`, `src/mesas.js`, `src/crazy.js`, `src/gente.js`, `src/trabajos.js` | Lo que se ve |
| `src/app.js`, `src/panelz.js` | Interfaz y controles |
| `herramientas/` | Construcción del pueblo y el casino en Blender, con la luz horneada |
| `prompts/` | El encargo detallado de cada cambio |

```
npm install
node herramientas/construye.mjs
node herramientas/servidor.mjs 8140 publico
```

Pruebas: `node --test pruebas/*.test.mjs` y `node pruebas/reglas.mjs`. Con el servidor encendido: `invitado.mjs` (dos personas con clics), `cuentas.mjs` (una cuenta en dos aparatos), `show.mjs` (Crazy Time) y `trabajos.mjs tacos|autos|cajas|taxi|luz`.
