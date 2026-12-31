# 87. Precios de la vida real

## Lo que se pidió
«Un poco menos fácil la economía y lo que se gana en objetivos y lo que valen las casas, mejorar muebles, etc., que cueste como en la vida real.»

Ajusta los números de `86-cortesia-y-economia-amable.md`. Las fichas de cortesía, la bienvenida y la paga de los turnos **no cambian**: el pedido es «un poco», y los amigos acababan de pedir que fuera más accesible.

## Prompt
Eres quien diseña la economía de un juego de pueblo y casino. Quien juega debe ver un precio y pensar «sí, eso cuesta». Nada de macetas de veinte mil ni departamentos al precio de un sillón.

### 1. Casas
| Propiedad | Precio |
|---|---|
| Departamento | $950,000 |
| Casa con patio | $3,200,000 |
| Suite del Hotel Bahía | $14,000,000 |
| Mansión Mirador | $68,000,000 |

### 2. Muebles y arreglos
- Cada cosa tiene **su propio precio de tienda**, no un porcentaje de la casa: un espejo cuesta como espejo y una alberca como obra.
- En un departamento: maceta $450, un cuadro $950, sillón y mesita $8,500, cama matrimonial $16,000, cocina de madera $72,000, cocina de mármol $240,000.
- En una casa más grande se compra más y más fino: casa ×1.6, suite ×3, mansión ×7. Lo chico (cuadros, espejo, plantas) sube mucho menos.
- Pintar o tapizar: $6,500 en el departamento, con la misma escala.
- Perro $12,000, gato $8,000, noche de hotel $350. Dormir en una banca sigue siendo gratis.

### 3. Carros
- Los de diario suben a precio de calle: vocho $56,000, sedán $170,000, pickup $390,000. Los de lujo casi no se mueven: ya valían de más.

### 4. Objetivos
- Regalo del día $300 a $1,800; encargos $200 a $350; cofre $600 a $2,800; monedas $25 y $300 por juntarlas todas.
- Metas de una vez: cerca de la mitad. Los premios siguen creciendo con los negocios, pero más despacio.

### 5. Negocios
- Cuestan cerca de 40 % más y ganan cerca de 10 % menos. Los dos primeros ganan igual para que el arranque no se sienta pesado.
- Ritmo con 45 minutos al día y sin apostar: segundo negocio en la primera hora, seis en la primera semana, los once en menos de tres semanas, todo al máximo en unos cuatro meses.

### 6. Lo que no se toca
- Lo ya comprado se respeta: casas, muebles, carros, negocios y niveles.
- Las probabilidades del casino.

## Cómo se comprueba
- `pruebas/ritmo.test.mjs`: los plazos de arriba, también jugando el triple.
- `pruebas/casas.test.mjs`: cada nivel cuesta más que el anterior y amueblar todo queda en proporción con la casa.
- `pruebas/hogar.mjs`, `pruebas/dinero.mjs` y `pruebas/carros.mjs`: que los precios quepan y se cobren bien, en celular y computadora.
