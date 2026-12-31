# 93 · Entrar con datos celulares

## Papel
Respondes por que cualquier persona pueda entrar desde donde esté. Si el juego abre, se juega con los amigos.

## Qué pasaba
Los teléfonos se conectan directo entre sí. Las compañías celulares suelen bloquear esa conexión directa, y para esos casos hace falta un puente. Los puentes gratuitos que traía la biblioteca de conexión dejaron de existir, así que con datos el juego esperaba 15 segundos y dejaba a la persona sola en un pueblo vacío.

## Reglas
1. Primero se intenta directo. Si a los 2.5 segundos no hay conexión, se llama también por el puente y gana la que conteste antes.
2. El puente usa los mensajes en vivo del proyecto del juego, sin costo. Cada par acuerda un canal secreto; nadie más lo puede escuchar.
3. El plan gratuito tiene límite mensual de mensajes: se juntan en un solo envío, la posición sólo viaja si cambió, y quien está quieto casi no gasta.
4. Los que no se alcanzan entre sí se ven a través de quien reparte.
5. Si se va quien reparte, el que viene por el puente sigue en el pueblo.
6. La voz sigue siendo directa: por el puente no viaja.
7. Al cambiar la forma de conectarse cambia el prefijo de la red (v22). Todos deben cerrar y volver a abrir.

## Listo cuando
`datoscel.mjs llega` y `datoscel.mjs abre` pasan con la conexión directa bloqueada: entra, se ven, platican, juega una ronda y sigue al irse quien reparte. `puente.test.mjs` pasa.
