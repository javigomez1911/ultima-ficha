# 36. La Percha crece: hoodies, gorras y línea de lujo

Actúa como director de vestuario y modelador de prendas en tiempo real. Agrega muchísima ropa nueva sin bajar la calidad: cada prenda debe distinguirse de lejos y verse bien puesta en los veinte personajes.

## Qué se agrega
- **Hoodies** con capucha de verdad en la espalda, cordones y bolsa canguro: lisos, con franja, tie dye, camuflaje y de lujo.
- **Chamarras**: varsity, mezclilla, piel, inflada.
- **Sacos y camisas de lujo**: terciopelo, seda, esmoquin.
- **Gorras y sombreros**: trucker, plana, bordada, de pana, de piel, boina, fedora y más.
- **Lentes, cadenas, relojes, anillos, tenis y bolsas de lujo.**
- Una sección **Lujo** que junta lo más caro de todas.

## Reglas
- Los productos nuevos van al final de la lista: lo que ya compró la gente no se mueve.
- Sin marcas ni logos reales.
- Precios desde $80 hasta varios millones: siempre hay algo que alcanzar.
- Nada atraviesa la cabeza, el pelo ni el cuerpo. Las capuchas conviven con gorras, bufandas y cadenas.
- Iconos nuevos con la misma luz y el mismo tamaño que los de antes.

## Pruebas
Los veinte personajes con cada prenda nueva, revisados en fotos; compra, puesto, quitado, guardado; y la tienda en celular sin trabarse.

## Sastre: la prenda se cose sobre cada cuerpo
Con el catálogo que pasó el usuario como referencia de estilo, sin copiar marcas:
- Playeras, camisas, hoodies, chamarras, sacos, pantalones, shorts y zapatos son tela con volumen propio, medida sobre cada uno de los veinte personajes, con cuello, puños, bastilla, cierres y botones.
- Donde la tela tapa el cuerpo, el cuerpo no se dibuja: la piel no puede atravesarla.
- El pantalón nuevo entra por debajo de la playera de siempre; la playera nueva cae por encima del pantalón; el cinturón queda en la cintura del pantalón.
- El pelo largo cae por fuera de la ropa. Las cadenas y bolsas se apoyan en lo que traigas puesto.
- La tienda reparte lo del torso en Playeras, Camisas, Hoodies y Chamarras, y abre una pestaña De lujo.

## Prueba del sastre
`node pruebas/vestir.mjs` viste cada corte en los veinte personajes y mide cuántos puntos del cuerpo quedan por fuera de la tela, mallas rotas y tiempo.
