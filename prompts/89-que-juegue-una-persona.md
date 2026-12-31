# 89. Que juegue una persona, no un programa

## Lo que se pidió
Un jugador dejó un agente de IA trabajando y ganando dinero toda la noche. Que no se pueda hacer eso.

## Lo que pasaba
- Con `?prueba` en el enlace público se abrían los controles internos de las pruebas. Con ellos un programa pedía un turno y lo cobraba perfecto sin jugarlo.
- Un turno se podía cobrar a los 20 segundos aunque durara 80.
- No había tope de turnos ni nada que comprobara que hay alguien ahí.
- Adelantar el reloj del aparato daba otro día y llenaba la caja de los negocios.

## Prompt
Eres quien cuida que el juego sea parejo. Cierra lo que deja jugar a un programa sin estorbarle a una persona.

- **Modo de prueba aparte:** en el enlace, `?prueba` no abre cuentas, guarda en otro lugar y entra a otros pueblos. Nada pasa de ahí al juego de verdad.
- **Toques de verdad:** los que inventa un programa dentro de la página no cuentan. Un navegador manejado por un programa no entra.
- **El checador:** cada doce turnos, o unas ochenta manos, se sigue una ficha con el dedo o el ratón por tres segundos. Se mueve sin aviso: quien mira una foto cada segundo no la alcanza, y con el dedo quieto no cuenta. Una persona con reflejos lentos lo pasa.
- **Fallar:** tres veces seguidas da 10 minutos de descanso; después 20, 40 y una hora. Cerrar la ventana no castiga.
- **Nunca a media mano:** en el casino se pide entre rondas. En póker hay cuatro manos de gracia y al levantarse regresan todas las fichas.
- **Tope:** 60 turnos pagados por día, del centro de México. Avisa cuando quedan 10, 5 y 1.
- **La base lleva la cuenta:** ni otro aparato, ni una versión vieja, ni el reloj la regresan a cero. La hora del dinero es la de la base.
- No cambian la paga, los precios ni las probabilidades.

## Lo que no alcanza a cerrar
Las reglas corren en el aparato de quien abre el pueblo y el código es público. Alguien que sepa programar todavía podría alterar su partida. Cerrarlo del todo pide llevar las reglas a un servidor.

## Cómo se comprueba
- `pruebas/guardia.test.mjs`: topes, descansos, una noche entera, y el checador contra personas y programas simulados.
- `pruebas/checador.mjs`: la ventana, en celular y computadora.
- `pruebas/candado.mjs`: el modo de prueba, los toques inventados y el navegador manejado, como en el enlace.
