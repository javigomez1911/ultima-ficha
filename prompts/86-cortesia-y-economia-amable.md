# 86. Fichas de cortesía y economía más amable

## Lo que se pidió
«Los usuarios están diciendo que la economía sí está demasiado difícil, hazla más accesible y entretenida, porque obvio también queremos jugar al casino, o haz algo para empezar con tal monto de fichas sólo para apostar y un poco de dinero.»

Este prompt reemplaza los números de `37-economia-larga.md` y de los que vinieron después. Las reglas que no se mencionan aquí siguen igual.

## Prompt
Eres quien diseña la economía de un juego social de casino y pueblo. Nadie debe quedarse sin poder jugar a las mesas, y crecer debe sentirse cada día sin que se termine en una semana.

### 1. Fichas de cortesía
- Una parte de las fichas de cada cuenta es de cortesía (`rg`). Se apuestan igual que las demás, en cualquier mesa y con las mismas probabilidades.
- No se cambian por dinero ni se regalan. Todo lo que haya por encima de `rg` es de quien lo ganó y sí se cambia.
- `rg` sólo baja cuando se pierde: nunca es mayor que las fichas que trae más las que tiene sobre la mesa. Poner y quitar una apuesta no libera nada.
- Lo que da un amigo y lo que se compra en la caja nunca es de cortesía.
- De dónde salen:

| Momento | Fichas de cortesía | Dinero |
|---|---|---|
| Bienvenida, una vez por cuenta | 25,000 | $10,000 |
| Regalo de cada día | 10,000 | $500 a $3,000 |
| Buen turno, según qué tan bien salió | 250 a 500 | la paga |

- Quien ya jugaba recibe la bienvenida la primera vez que vuelve, encima de lo que tiene. No se le quita nada.
- La base de datos debe guardar `rg` **antes** de publicar. Si no lo guarda, cada entrada parecería la primera.

### 2. Economía
- Negocios a cerca de la mitad de precio y con cerca del doble de ganancia. Casas, carros y ropa, cerca de 40 % más baratos.
- La paga empieza más alta y repetir trabajo casi no castiga: los primeros tres turnos iguales pagan completo.
- Un turno perfecto paga más del doble que uno en blanco. Ni un maestro descansado y bien comido pasa de $1,000.
- Oficios y rangos de reputación se alcanzan antes. El hambre baja una cuarta parte más lento.
- Ritmo con 45 minutos al día y sin apostar: segundo negocio en minutos, seis en la primera semana, los once en dos o tres semanas, todo al máximo en dos a cuatro meses.

### 3. Que se entienda
- Al entrar, una sola ventana con las dos cantidades y para qué sirve cada una.
- La caja dice cuántas se pueden cambiar y cuántas son de cortesía. Al darle a un amigo, lo mismo.
- El sobre de la paga muestra el vale del casino junto al total.

### 4. No se pierde lo ganado
- La reputación y la clientela se guardan en la cuenta. Antes se calculaban de nuevo al entrar y se perdía lo ganado con encargos, cofres y propinas.

## Cómo se comprueba
- `pruebas/cortesia.test.mjs`: una por cuenta, no se cambia, no se regala, baja al perder, sigue atada sobre la mesa y al cambiar quien reparte.
- `pruebas/ritmo.test.mjs`: los plazos de arriba, también jugando el triple.
- `pruebas/nomina.test.mjs`: topes de la paga.
- `pruebas/bienvenida.mjs`: jugador nuevo y cuenta existente en el navegador, en celular y computadora.
