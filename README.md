# La Última Ficha

Un casino en 3D dentro de un pueblo chico y abierto, para jugar con amigos (hasta ocho por pueblo). Dos mesas de ruleta, blackjack con Pares y 21+3, baccarat y Texas Hold'em contra el dealer con Trips y jackpot progresivo, una de límite bajo y otra de límite alto, y Crazy Time con sus cuatro shows. En el pueblo hay ocho trabajos (taquería, autolavado, la banda de la paquetería, taxi, eléctrica en noche de tormenta, taller Los Pits, nevería y pesca), cada uno con reto y estrellas, un puesto de hot dogs y once negocios que ganan pesos solos, también con el juego cerrado. El pueblo tiene día, atardecer, noche y lluvia, iguales para todos. Hay barra abierta, mesero que lleva la comida a la mesa y propinas. En celular se juega siempre en horizontal.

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
| `src/reglas.js`, `src/sim.js` | Reglas y partida completa |
| `src/negocios.js`, `src/negociosz.js` | Negocios que ganan solos y su ventana |
| `src/dinero.js`, `src/platas.js` | Regalo del día, encargos, monedas de plata y Bolsa |
| `src/poker.js`, `src/salap.js`, `src/npc.js`, `src/mesap.js`, `src/panelp.js` | Póker de seis: reglas, turnos, NPCs, mesa y controles |
| `src/dragon.js`, `src/dados.js`, `src/mesad.js` | Dragón Tigre y Dados |
| `src/dia.js` | Sol, luna, nubes, lluvia y charcos. La hora sale del reloj, sin red |
| `src/servicio.js`, `src/mesero.js`, `src/bocado.js` | Pedidos, propinas, asientos, mesero y platos |
| `src/vida.js` | Perro, gaviotas y telescopios |
| `src/dogos.js` | El puesto de hot dogs |
| `src/amigos.js` | Ventana de Amigos |
| `src/fama.js` | Reputación: qué abre cada rango |
| `src/banda.js` | El trabajo de la paquetería |
| `src/taqueria.js`, `src/trabajos.js`, `src/moto.js`, `src/nieve.js`, `src/pesca.js`, `src/taxi.js`, `src/luz.js`, `src/pits.js` | Los ocho trabajos; `src/piezas.js` trae el turno, los retos y las estrellas |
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

Pruebas: `node --test pruebas/*.test.mjs` y `node pruebas/reglas.mjs`. Con el servidor encendido: `nuevas.mjs` (póker, Dragón Tigre y Dados), `dinero.mjs`, `poker2.mjs` (dos personas en el póker), `invitado.mjs` (dos personas con clics), `cuentas.mjs` (una cuenta en dos aparatos), `show.mjs` (Crazy Time) y `trabajos.mjs tacos|autos|cajas|taxi|nieve|pesca`, `luz.mjs`, `pits.mjs`, `pitsver.mjs` y `birlos.mjs` (taller), `fiebre.mjs` (nevería), `manejar.mjs` (volante y pedales), `encima.mjs` (nada encimado en ningún trabajo), `asientos.mjs` (monitos y tachas en cada mesa), `horizontal.mjs` (girar el teléfono, calidad y negocios) y `tope.mjs` (Crazy Time sin límite).

## Barra de apuestas, historial y sonido de la ruleta

- **Barra:** `Deshacer`, fichas y `×2 Doblar` (o `Repetir` si no has apostado). En el celular se ve una ficha y al tocarla se abren las demás. Cada cambio llega a la partida como una sola petición (`apuestas`): se aplica completa o no toca nada.
- **Baccarat:** `src/caminos.js` lleva las cuentas y los cinco caminos (plato, grande, ojo grande, chico y cucaracha). El historial se borra al cambiar de zapato.
- **Ruleta:** la bola sólo suena cuando golpea: juntas de la pista, rombo y separadores, en el momento en que se ven. No hay ruido continuo.
- **Crazy Time:** el retorno de cada casilla es el que se publica del juego real (94.3 % a 96.1 %) y una prueba lo calcula.
- **Probar la barra:** `node pruebas/barra.mjs`, `node pruebas/barra.mjs 844x390`.
