# 88. Una paga pareja: ni tantísimo ni muy poco

## Lo que se pidió
«Que los turnos no sigan pagando tantísimo pero tampoco muy poco.»

Reemplaza la paga de `86-cortesia-y-economia-amable.md`. Lo demás sigue igual.

## Lo que pasaba
El sueldo no era lo único alto. A quien ya tenía negocios, un buen turno le dejaba además seis minutos de lo que ganan **todos**: con los once negocios a medias eran más de $36,000 por turno.

## Prompt
Eres quien diseña la paga de los trabajos. Trabajar debe sentirse justo al empezar y seguir valiendo la pena después, sin volverse la mina de oro.

- Sueldo cerca de 22 % más bajo: un turno normal deja unos $300 a $400, uno perfecto $400 a $520 y un maestro descansado, comido y acompañado, hasta unos $800.
- Un turno en blanco paga algo, pero menos de la mitad que uno perfecto.
- Tu parte, si el negocio es tuyo: tres minutos de lo que ganan todos, **sin pasar del sueldo de ese turno**. Nunca más del doble por ser dueño.
- Propinas: tope de $60 y nunca más de la cuarta parte del sueldo.
- La pantalla explica cada renglón, también ese límite.
- No cambian: el vale de fichas, la clientela, el lleno, el oficio, ni la bienvenida.

## Cómo se comprueba
- `pruebas/nomina.test.mjs`: los topes de arriba y que lo cobrado sea la suma de lo explicado.
- `pruebas/imperio.test.mjs`: la parte del dueño nunca pasa del sueldo.
- `pruebas/ritmo.test.mjs`: segundo negocio en la primera hora, seis en la primera semana, todo al máximo en unos cuatro meses.
- `pruebas/sobre.mjs`: la ventana de cobro, en celular y computadora.
