# 103. Banco Mirador: préstamos que se pagan

## Lo que se pidió
Un banco grande donde, si te quedas sin dinero, puedas pedir un préstamo para pagar cosas o seguir apostando, pero que tengas que pagarlo. Muy bien hecho y realista.

## Prompt
Construye un banco de verdad en el pueblo y un crédito que se entienda en una mirada.

**El edificio**
- En la Calle Mirador: pórtico de seis columnas acanaladas, escalinata, balaustrada, letras de bronce y dos hojas corredizas de latón que abren al acercarte.
- Adentro: piso de mármol con rosa de los vientos, ventanillas con barrotes, escritorio de crédito, sala de espera y una bóveda redonda abierta al fondo. Hay cajero y asesora, todos de traje. Adentro no flotan los letreros de la calle.
- Nunca cierra. De noche se ilumina el pórtico.
- Piedra clara. El concreto manchado se ve negro bajo techo; no usarlo en la fachada.

**El préstamo**
- Seis escalones de historial, de Nuevo ($10,000, 5 % al día) a Platino ($1,000,000, 2.5 %). El límite también depende de lo que tengas.
- Eliges cantidad y plazo de 3, 5 o 10 días del pueblo. Antes de firmar ves lo que recibes, la cuota, el interés y el total.
- Un préstamo a la vez. Se firma dentro del banco; se paga desde cualquier lado.
- La cuota se cobra sola al amanecer, de la cartera y del baúl. Pagar antes ahorra el interés que falta.
- Si no alcanza: recargo de 5 % con tope, baja el historial y el banco toma el 40 % de lo que entre hasta ponerse al corriente. Nunca quita casas, carros, negocios ni fichas.
- Cumplir con un préstamo que sea en serio sube un escalón. Pedir poquito muchas veces no cuenta.
- Te presta dinero, no fichas. Quien quiera apostar lo cambia en la caja.

**En pantalla**
- La ventana se abre y se calcula desde cualquier lado: Mi dinero, al quedarte sin fichas y en el banco. Si no estás ahí, el botón te lleva a firmar.
- Firmar se ve: la firma se escribe en el contrato, cae el sello de Aprobado y entonces llega el dinero. Mientras tanto la ventana queda quieta; si el banco dice que no, se suelta sola.
- Al pagar sale el calendario: cada día con su cuota, cuál está pagada, atrasada, cubierta o sigue, y en cuántos minutos cobran. Lo que falta siempre suma la deuda.
- Nada se encima ni se parte en celulares chicos (667x375) ni con muesca; la prueba lo mide.
- El cobro de un turno con atraso explica cuánto se fue al banco.

## Dónde quedó
Reglas en `src/banco.js`, ventana en `src/bancoz.js`, edificio en `src/sede.js` y `herramientas/zona_banco.py`, base en `base/v19-banco.sql`. Pruebas: `pruebas/banco.test.mjs` y `pruebas/prestamo.mjs`.
