// Los setenta autos del catálogo grande. Diseños y nombres propios: cada renglón es una carrocería distinta.
// De aquí salen el modelo (herramientas/coches.py lee herramientas/autos.json), el precio, el manejo y los adornos.
export const CLASES = { cl: 'De diario', mu: 'Muscle', de: 'Deportivo', gt: 'Gran turismo', su: 'Superdeportivo', hi: 'Hiperdeportivo', lu: 'Sedán de lujo', ca: 'Camioneta de lujo', to: 'Todoterreno', tr: 'Troca', el: 'Eléctrico' };
/** De qué molde parte cada uno. yb: altura de la cintura, de ahí para arriba es cabina */
export const MOLDE = { sedan: { L: 2.28, W: .895, yb: .96, bot: .19, R: .335, bf: .74, bt: 1 }, pickup: { L: 2.66, W: .955, yb: 1.12, bot: .36, R: .4, bf: 1.04, bt: 1.15 }, familiar: { L: 2.42, W: .94, yb: 1.07, bot: .25, R: .375, bf: .90, bt: 1.08 }, deportivo: { L: 2.27, W: .955, yb: .80, bot: .13, R: .345, bf: .53, bt: .88 }, troca: { L: 2.72, W: .985, yb: 1.35, bot: .56, R: .485, bf: 1.29, bt: 1.38 }, muscle: { L: 2.42, W: .965, yb: .93, bot: .2, R: .36, bf: .86, bt: .96 }, suv: { L: 2.36, W: .965, yb: 1.225, bot: .44, R: .445, bf: 1.18, bt: 1.24 }, lujo: { L: 2.72, W: .975, yb: 1.03, bot: .2, R: .385, bf: .95, bt: 1.01 }, super: { L: 2.3, W: .99, yb: .74, bot: .115, R: .36, bf: .47, bt: .85 } };
/** m: molde; s: largo; y: alto del cuerpo; c: alto de la cabina; d: cuánto se levanta; r: radio de la llanta; w: ancho; h: cabina hacia adelante (+) o atrás; o: redondez y demás
 *  f: faros + boca; t: calaveras + defensa; a: adornos. Números: velocidad, empuje, agarre */
const F = [
  // --- de diario, bien arreglados
  ['a01', 'Cometa', 'cl', 32000, 'sedan', { s: .93, c: 1.04, r: .33, o: { ny: 3.4, nz: 3.6 } }, 'c1 n3', 'r2 a3', '', 22, 7, 7.4, 'Compacto y juguetón.'],
  ['a02', 'Brisa', 'cl', 38000, 'sedan', { s: 1.02, y: .97, c: .95, h: -.08 }, 'c8 n1', 'r1 a3', '', 23, 7.2, 7.3, 'Ligero de llevar y de mantener.'],
  ['a03', 'Potro', 'cl', 60000, 'sedan', { s: .97, y: .95, c: .92, r: .35, w: .02, o: { ny: 5, px: 13 } }, 'c2 n6', 'r5 a1', 'ab ec', 26, 9.2, 7.8, 'El que todos arreglan primero.'],
  ['a04', 'Mapache', 'cl', 72000, 'familiar', { s: .9, y: .96, c: .94, r: .37 }, 'c3 n10', 'r2 a3', 'ba', 24, 7.4, 7, 'Chaparro, mañoso y cabe en todos lados.'],
  ['a05', 'Garita', 'cl', 85000, 'sedan', { s: 1.04, y: 1.02, o: { ny: 6.5, nz: 6.5, px: 18, tum: .24, cur: .06 } }, 'c4 n10', 'r3 a3', 'ph', 25, 8, 7, 'Cuadrado como los de antes.'],
  ['a06', 'Colibrí', 'cl', 95000, 'deportivo', { s: .86, y: 1, c: 1.02, r: .325, w: -.05, o: { nz: 3.2, hom: 0, toma: null } }, 'c3 n3', 'r4 a3', 'ab', 27, 9.8, 8.8, 'Pesa poquito y da vuelta en una moneda.'],
  // --- muscle
  ['b01', 'Centauro', 'mu', 260000, 'muscle', { s: 1.03, c: .94, r: .37 }, 'c4 n7', 'r9 a2', 'fj cf ab e2', 32, 12.4, 5.6, 'Cofre largo y poca paciencia.'],
  ['b02', 'Búfalo', 'mu', 310000, 'muscle', { s: 1.06, y: 1.04, w: .02, r: .375, o: { ny: 5.6, px: 17 } }, 'c5 n8', 'r1 a2', 'cf al2 e2', 33, 13, 5.5, 'Ancho, pesado y con prisa.'],
  ['b03', 'Garañón', 'mu', 380000, 'muscle', { s: .98, y: .97, c: .92, r: .375, w: .015 }, 'c1 n3', 'r9 a1', 'fj sp al2 e4', 35, 14, 6.2, 'El de las carreras de los domingos.'],
  ['b04', 'Coyote', 'mu', 450000, 'muscle', { s: 1.01, y: .95, c: .88, r: .38, w: .03, h: -.08 }, 'c8 n6', 'r6 a2', 'cf sp al1 e4', 36, 15, 6.6, 'Aúlla en cada cambio.'],
  ['b05', 'Trueno', 'mu', 520000, 'muscle', { s: 1.08, y: 1, c: .9, r: .385, w: .02, o: { ny: 6, px: 18, nz: 5.6 } }, 'c2 n10', 'r3 a2', 'fj cf cc e2', 37, 15.4, 5.8, 'Se oye antes de verse.'],
  // --- deportivos
  ['d01', 'Navaja', 'de', 480000, 'deportivo', { s: .95, y: 1.02, c: 1.02, r: .35 }, 'c7 n5', 'r8 a1', 'al2 e2', 34, 13.2, 8.4, 'Corta las curvas.'],
  ['d02', 'Azor', 'de', 560000, 'deportivo', { s: .97, y: 1.1, c: 1.08, h: -.16, r: .355, o: { tum: .5, ny: 3, px: 7, toma: null } }, 'c3 n6', 'r1 a1', 'al2 ec', 35, 13.8, 8.9, 'Redondo, puro y con el motor atrás.'],
  ['d03', 'Azor RS', 'de', 1150000, 'deportivo', { s: .985, y: 1.08, c: 1.06, h: -.16, r: .36, w: .03, o: { tum: .5, ny: 3, px: 7 } }, 'c3 n6', 'r1 a2', 'al3 sp al ec', 37, 16, 10, 'El Azor, listo para la pista.'],
  ['d04', 'Vendaval', 'de', 690000, 'muscle', { s: .95, y: .9, c: .84, r: .37, w: .02, o: { ny: 3.8, px: 9, nz: 3.8 } }, 'c1 n3', 'r4 a1', 'al2 e4', 36, 14, 8.6, 'Cofre largo y cola corta.'],
  ['d05', 'Cascabel', 'de', 760000, 'deportivo', { s: 1, y: .98, c: .96, r: .355, w: .01 }, 'c10 n5', 'r6 a1', 'sp al2 e2', 36, 14.6, 8.8, 'Avisa una sola vez.'],
  ['d06', 'Corsario', 'de', 840000, 'muscle', { s: .98, y: .92, c: .82, r: .375, w: .03, h: -.14, o: { ny: 4, px: 10 } }, 'c8 n9', 'r7 a1', 'cf al1 sp e4', 38, 15.4, 9, 'Todo cofre, todo ruido.'],
  ['d07', 'Fénix', 'de', 980000, 'deportivo', { s: 1.03, y: 1, c: .97, r: .36, w: .02 }, 'c9 n6', 'r1 a2', 'al4 sp ec', 38, 15.8, 9.2, 'Vuelve de cualquier derrape.'],
  ['d08', 'Lumbre', 'de', 1050000, 'sedan', { s: 1.02, y: .93, c: .88, r: .37, w: .05, o: { hom: 0, ny: 3.8, px: 10 } }, 'c1 n4', 'r7 a1', 'al2 sp e4', 38, 15.6, 9, 'Cuatro puertas y ninguna vergüenza.'],
  // --- gran turismo
  ['g01', 'Marejada', 'gt', 1200000, 'muscle', { s: 1.04, y: .95, c: .87, r: .385, w: .03, o: { ny: 3.8, px: 9, nz: 3.8 } }, 'c1 n9', 'r1 a1', 'cc e2', 37, 14.6, 8.6, 'Para cruzar el país sin despeinarse.'],
  ['g02', 'Condesa', 'gt', 1400000, 'lujo', { s: .92, y: .95, c: .84, r: .39, w: .01, o: { ny: 4, px: 10 } }, 'c4 n2', 'r8 a3', 'pm cc e2', 36, 13.8, 8.3, 'Elegante hasta estacionada.'],
  ['g03', 'Bucanero', 'gt', 1650000, 'muscle', { s: 1.07, y: .93, c: .82, r: .39, w: .035, h: -.12, o: { ny: 3.6, px: 8, nz: 3.6 } }, 'c7 n6', 'r6 a1', 'sp cc e4', 39, 15.6, 8.8, 'Doce cilindros bajo un cofre eterno.'],
  ['g04', 'Zafiro', 'gt', 1850000, 'lujo', { s: .9, y: .92, c: .8, r: .39, w: .02, o: { ny: 3.6, px: 9 } }, 'c10 n3', 'r1 a1', 'cc al2 e2', 38, 15, 9, 'Línea de barco y corazón de pista.'],
  ['g05', 'Perla Negra', 'gt', 2200000, 'muscle', { s: 1.1, y: .94, c: .84, r: .4, w: .04, h: -.18, o: { ny: 3.8, px: 9 } }, 'c5 n2', 'r7 a1', 'pv cc e4', 40, 16, 8.9, 'Aparece, brilla y se va.'],
  ['g06', 'Cenzontle', 'gt', 1550000, 'deportivo', { s: 1.08, y: 1.08, c: .98, r: .375, h: -.1, o: { toma: null, ny: 3.2 } }, 'c1 n9', 'r8 a3', 'cc e2', 38, 15, 8.9, 'Canta distinto en cada cambio.'],
  // --- superdeportivos
  ['s01', 'Alacrán', 'su', 2400000, 'super', { s: .97, y: 1.03, r: .36 }, 'c7 n5', 'r8 a2', 'al2 sp dc e2', 42, 17.6, 9.6, 'Chaparro y con veneno en la cola.'],
  ['s02', 'Alacrán R', 'su', 3300000, 'super', { s: .985, y: 1.02, r: .365, w: .03 }, 'c7 n6', 'r8 a2', 'al3 sp tt dc e2', 43, 18.8, 10.6, 'El mismo veneno, con alerón.'],
  ['s03', 'Meteoro', 'su', 2800000, 'super', { s: 1.01, y: 1.05, c: .96, o: { nz: 4.4, ny: 4.6, px: 11, tum: .6 } }, 'c10 n6', 'r6 a2', 'sp al dc ec', 43, 18, 9.6, 'Puros ángulos.'],
  ['s04', 'Meteoro SV', 'su', 4200000, 'super', { s: 1.03, y: 1.03, c: .93, w: .02, r: .37, o: { nz: 4.8, ny: 5, px: 12 } }, 'c9 n6', 'r6 a2', 'al1 sp al tt dc ec', 45, 19.4, 10.4, 'Más ángulos y más ruido.'],
  ['s05', 'Mantarraya', 'su', 3000000, 'deportivo', { s: 1.03, y: .94, c: .92, r: .37, w: .035, o: { nz: 3, ny: 2.9, px: 6 } }, 'c1 n5', 'r1 a2', 'sp dc e4', 43, 18, 9.8, 'Plana, ancha y silenciosa hasta que acelera.'],
  ['s06', 'Quetzal', 'su', 3600000, 'super', { s: 1, y: 1.06, c: 1.02, h: .08, o: { ny: 2.9, nz: 3 } }, 'c8 n8', 'r4 a2', 'al4 sp dc ec', 44, 18.6, 10, 'Verde, ligera y difícil de ver dos veces.'],
  ['s07', 'Obsidiana', 'su', 3900000, 'super', { s: 1.02, y: 1, c: .95, w: .02, o: { nz: 4, ny: 4 } }, 'c5 n5', 'r1 a2', 'sp al dc e4', 44, 19, 10, 'Vidrio volcánico con placas.'],
  ['s08', 'Lince', 'su', 2700000, 'deportivo', { s: 1, y: .97, c: .93, r: .365, w: .025, h: .12 }, 'c2 n5', 'r5 a2', 'al2 sp dc e2', 42, 17.4, 9.7, 'Ve en lo oscuro y no perdona.'],
  ['s09', 'Vórtice', 'su', 4600000, 'super', { s: 1.04, y: .99, c: .94, r: .375, w: .03 }, 'c6 n6', 'r7 a2', 'al4 sp tt dc ec', 45, 19.6, 10.2, 'Se traga el aire y lo devuelve en velocidad.'],
  ['s10', 'Coralillo', 'su', 3400000, 'super', { s: .95, y: 1.08, c: 1, r: .355, o: { ny: 3, px: 6 } }, 'c3 n5', 'r5 a2', 'al2 sp dc ec', 43, 18.4, 10.2, 'Pequeño, rojo y peligroso.'],
  // --- hiperdeportivos
  ['h01', 'Kukulkán', 'hi', 9000000, 'super', { s: 1.05, y: 1, c: .93, r: .38, w: .04, o: { nz: 3.2, ny: 3.1 } }, 'c10 n6', 'r1 a2', 'al3 sp tt al dc ec', 50, 22, 11.2, 'La serpiente que baja por la recta.'],
  ['h02', 'Xibalbá', 'hi', 12000000, 'super', { s: 1.07, y: .97, c: .9, r: .385, w: .05, o: { nz: 4.4, ny: 4.4, px: 10 } }, 'c9 n5', 'r6 a2', 'al1 sp tt al dc e4', 52, 23, 11.4, 'El que entra no sale igual.'],
  ['h03', 'Leviatán', 'hi', 15000000, 'deportivo', { s: 1.09, y: 1.06, c: .94, r: .39, w: .06, o: { ny: 3.6, nz: 3.8 } }, 'c2 n9', 'r1 a2', 'sp dc dt ec', 54, 22.6, 10.6, 'Mil quinientos caballos y cuatro turbos.'],
  ['h04', 'Leviatán Noche', 'hi', 19000000, 'deportivo', { s: 1.1, y: 1.05, c: .92, r: .395, w: .07, o: { ny: 3.6, nz: 3.8 } }, 'c5 n9', 'r6 a2', 'al1 sp dc dt tt ec', 56, 23.6, 10.8, 'Hecho para una sola cosa: la recta.'],
  ['h05', 'Tláloc', 'hi', 14000000, 'super', { s: 1.03, y: 1.03, c: .95, h: .1, r: .38, w: .04 }, 'c4 n5', 'r5 a2', 'al4 sp tt al dc e4', 52, 23, 11.6, 'Truena y llueve humo.'],
  ['h06', 'Ciclón', 'hi', 11000000, 'super', { s: 1.09, y: .96, c: .9, r: .385, w: .035, o: { ny: 2.9, px: 6 } }, 'c1 n8', 'r8 a2', 'al2 sp dc ec', 55, 21.8, 10.4, 'Cola larga para ir más rápido que nadie.'],
  ['h07', 'Alquimista', 'hi', 17000000, 'super', { s: 1.02, y: 1.05, c: .98, r: .38, w: .04, o: { ny: 3, nz: 3.1 } }, 'c4 n3', 'r9 a2', 'al4 sp tt dc ec cc', 52, 23, 11.8, 'Cada tornillo parece joya.'],
  ['h08', 'Popocatépetl', 'hi', 22000000, 'super', { s: 1.06, y: .98, c: .92, r: .39, w: .06, o: { nz: 4, ny: 3.8 } }, 'c6 n6', 'r7 a2', 'al3 sp tt al dc e4', 57, 24.4, 11.8, 'Siempre a punto de hacer erupción.'],
  ['h09', 'Halcón Cero', 'hi', 28000000, 'super', { s: 1, y: .94, c: .9, h: .12, r: .385, w: .05, o: { ny: 3, px: 6 } }, 'c10 n5', 'r6 a2', 'al3 sp tt al dc fj ec', 58, 25.6, 13, 'Un avión al que le quitaron las alas.'],
  ['h10', 'La Última', 'hi', 60000000, 'super', { s: 1.08, y: .97, c: .9, r: .395, w: .07, o: { nz: 3.6, ny: 3.4 } }, 'c5 n9', 'r1 a2', 'al3 sp tt al dc dt cc ec', 62, 27, 13, 'Sólo existe una. Podría ser tuya.'],
  // --- sedanes de lujo
  ['l01', 'Embajador', 'lu', 920000, 'lujo', { s: .93, y: .97, c: .96, r: .38 }, 'c8 n1', 'r1 a3', 'ph cc e2', 31, 11, 7.9, 'Llega siempre a tiempo.'],
  ['l02', 'Marqués', 'lu', 1100000, 'lujo', { s: .95, y: .95, c: .9, r: .385, o: { ny: 4.2, px: 12 } }, 'c1 n4', 'r7 a3', 'cc e2', 33, 12.4, 8.2, 'Dos parrillas y mucho carácter.'],
  ['l03', 'Virrey', 'lu', 2000000, 'lujo', { s: 1.02, y: 1.03, r: .4, o: { ny: 5.6, nz: 5.6, px: 17 } }, 'c2 n2', 'r2 a3', 'pv cc dt', 31, 11.6, 7.6, 'Puertas largas y alfombra de lana.'],
  ['l04', 'Soberano', 'lu', 3800000, 'lujo', { s: 1.09, y: 1.09, c: 1.04, r: .42, w: .03, o: { ny: 7, nz: 7, px: 22, cur: .08 } }, 'c2 n2', 'r2 a3', 'pv cc dt ge', 32, 12, 7.6, 'No hace ruido: hace silencio.'],
  ['l05', 'Regente', 'lu', 2600000, 'lujo', { s: 1.05, y: 1, c: .97, r: .4, w: .01 }, 'c4 n2', 'r4 a3', 'pm cc e2', 34, 13, 8, 'Hecho a mano, puntada por puntada.'],
  ['l06', 'Magnate', 'lu', 1700000, 'lujo', { s: .97, y: .96, c: .93, r: .395, w: .03 }, 'c8 n6', 'r1 a1', 'sp al2 e4', 38, 15.6, 8.8, 'Traje sastre con guantes de box.'],
  ['l07', 'Limusina Real', 'lu', 5500000, 'lujo', { s: 1.34, y: 1.02, r: .4 }, 'c1 n2', 'r1 a3', 'pv cc', 29, 10, 7, 'Caben todos tus amigos y sobra lugar.'],
  // --- camionetas de lujo
  ['c01', 'Palacio', 'ca', 780000, 'familiar', { s: 1.04, y: 1.06, c: 1.02, r: .43, d: .05, w: .02 }, 'c8 n1', 'r1 a3', 'ba ph', 29, 10.4, 7.2, 'Tres filas y techo de cristal.'],
  ['c02', 'Cacique', 'ca', 1250000, 'familiar', { s: 1.1, y: 1.12, c: 1.06, r: .46, d: .06, w: .04, o: { ny: 7, nz: 7, px: 20, tum: .18 } }, 'c6 n2', 'r2 a3', 'ba ph cc es', 29, 11, 7, 'Se estaciona donde quiere.'],
  ['c03', 'Marfil', 'ca', 1480000, 'familiar', { s: .99, y: 1.04, c: .92, r: .44, d: .04, w: .03, o: { ny: 4, px: 10 } }, 'c1 n3', 'r1 a1', 'al2 e4', 34, 13.4, 8, 'Camioneta con alma de deportivo.'],
  ['c04', 'Relicario', 'ca', 4400000, 'familiar', { s: 1.12, y: 1.17, c: 1.06, r: .47, d: .07, w: .05, o: { ny: 8, nz: 8, px: 24, tum: .16, cur: .05 } }, 'c2 n2', 'r2 a3', 'pv cc dt ge', 31, 12, 7.4, 'La más alta de la fila del valet.'],
  ['c05', 'Tormenta', 'ca', 1900000, 'familiar', { s: 1, y: 1, c: .84, r: .45, d: .05, w: .05, o: { ny: 4.2, px: 11, tum: .34 } }, 'c10 n6', 'r6 a1', 'sp al2 e4', 38, 15.8, 8.6, 'Alta por fuera, súper por dentro.'],
  ['c06', 'Almirante', 'ca', 1350000, 'familiar', { s: 1.07, y: 1.08, c: 1.02, r: .45, d: .05, w: .02, o: { ny: 5.6, px: 15 } }, 'c4 n10', 'r9 a3', 'ba cc es', 30, 11.4, 7.3, 'Para llegar al muelle en gala.'],
  // --- todoterreno
  ['t01', 'Fortín', 'to', 420000, 'suv', { s: .88, y: 1, r: .45 }, 'c3 n10', 'r2 a3', 'lr es', 26, 9.6, 6.6, 'Chico, terco y para donde sea.', 1],
  ['t02', 'Peñasco', 'to', 590000, 'suv', { s: .97, y: 1.03, c: .98, r: .47, d: .05, w: .02 }, 'c2 n1', 'r2 a3', 'ba lz es sn', 27, 10, 6.8, 'Sube lo que le pongas enfrente.', 1],
  ['t03', 'Fortaleza AMX', 'to', 1600000, 'suv', { s: 1.01, y: 1, r: .47, w: .05, d: .02 }, 'c3 n10', 'r2 a1', 'lr sp es e4', 34, 13.6, 7.4, 'La Fortaleza después del gimnasio.', 1],
  ['t04', 'Búnker', 'to', 2900000, 'suv', { s: 1.06, y: 1.08, c: 1, r: .5, d: .1, w: .06, o: { ny: 11, nz: 10, px: 30 } }, 'c5 n10', 'r2 a3', 'lz es lr dt', 29, 11.6, 7, 'Si se acaba el mundo, ahí nos vemos.', 1],
  ['t05', 'Dunas', 'to', 740000, 'suv', { s: 1.02, y: .98, c: .94, r: .48, d: .08, o: { ny: 6, px: 16, tum: .16 } }, 'c1 n8', 'r1 a3', 'ba lz es', 29, 11, 7.2, 'Nació en la arena.', 1],
  // --- trocas
  ['p01', 'Barranca', 'tr', 190000, 'pickup', { s: 1.04, y: 1.04, r: .43, d: .04, w: .02 }, 'c4 n1', 'r2 a3', 'ph es', 25, 8.6, 6.4, 'De la obra a la boda.', 1],
  ['p02', 'Patrón', 'tr', 430000, 'pickup', { s: 1.1, y: 1.08, c: 1.02, r: .46, d: .06, w: .05, o: { ny: 7, px: 22 } }, 'c6 n2', 'r3 a3', 'ph cc es', 28, 10.4, 6.5, 'Cromo, piel y caja sin rayones.', 1],
  ['p03', 'Huizache', 'tr', 570000, 'troca', { s: 1, y: .98, r: .52, d: .06, w: .06 }, 'c2 n10', 'r3 a3', 'lz es sn e2', 31, 12.4, 7, 'Suspensión de carreras y ganas de brincar.', 1],
  ['p04', 'Mamut', 'tr', 990000, 'troca', { s: 1.12, y: 1.08, c: 1.04, r: .58, d: .12, w: .08, o: { ny: 8, nz: 8, px: 26 } }, 'c5 n1', 'r2 a3', 'lz es ph sn', 28, 11.4, 6.4, 'Para verlo a los ojos necesitas escalera.', 1],
  // --- eléctricos
  ['e01', 'Pulso', 'el', 340000, 'sedan', { s: 1.03, y: .98, c: .96, r: .37, h: .1, o: { ny: 3.4, nz: 3.6, px: 8 } }, 'c1 n8', 'r1 a3', '', 32, 13.6, 7.8, 'Sale antes de que digas ya.'],
  ['e02', 'Amperio', 'el', 880000, 'sedan', { s: 1.08, y: .94, c: .88, r: .385, w: .05, h: .08, o: { ny: 3.4, px: 8 } }, 'c5 n8', 'r1 a1', 'al2 sp', 40, 18.6, 9, 'Callado y brutal.'],
  ['e03', 'Litio', 'el', 1300000, 'familiar', { s: 1, y: .98, c: .9, r: .42, d: .02, w: .03, h: .1, o: { ny: 3.6, px: 8 } }, 'c5 n8', 'r6 a3', '', 36, 16, 8, 'La camioneta que no gasta gasolina.'],
  ['e04', 'Relámpago E', 'el', 2300000, 'muscle', { s: 1.01, y: .92, c: .86, r: .385, w: .05, o: { ny: 5.6, px: 15, nz: 5.4 } }, 'c5 n8', 'r9 a1', 'sp al2', 42, 19.6, 8.8, 'Clásico de lejos, futuro de cerca.'],
  ['e05', 'Silencio', 'el', 7500000, 'super', { s: 1.02, y: 1.02, c: .96, r: .38, w: .04, o: { ny: 3, nz: 3.2 } }, 'c5 n8', 'r1 a2', 'al4 sp dc', 54, 25, 11, 'No lo oyes venir.'],
];
export const NUEVOS = F.map(([id, n, cl, v, m, f, fr, tr, a, vm, ac, ag, d, pa]) => ({ id, n, cl, v, m, f, fr: fr.split(' '), tr: tr.split(' '), a: a ? a.split(' ') : [], vm, ac, ag, d, pa }));
/** Lleva un punto del molde al auto: largo, cabina corrida, alto de cuerpo y de cabina */
export const mapa = q => { const M = MOLDE[q.m], { s = 1, y: sy = 1, c = 1, d = 0, h = 0 } = q.f; return { x: x => s * x + h * Math.exp(-(((x + .4) / 1.25) ** 2)), y: y => (y <= M.yb ? y * sy : M.yb * sy + (y - M.yb) * c) + d }; };
/** Medidas del auto ya transformado, para llantas, líneas de puertas, cámara y adornos */
export function medida(q, B) { const M = MOLDE[q.m], k = mapa(q), s = q.f.s || 1; return { nom: q.n, L: M.L * s, W: M.W + (q.f.w || 0), te: k.y(B.te), xc: k.x(B.xc), xt: k.x(B.xt), yt: k.y(B.yt), yc: k.y(B.yc), R: q.f.r || M.R, wx: B.wx.map(x => x * s), caja: B.caja, mo: B.mo && 1, seg: B.seg.map(g => [k.x(g[0]), k.y(g[1]), k.x(g[2]), k.y(g[3])]), co: B.co && [k.x(B.co[0]), B.co[1], k.y(B.co[2])], ca: B.ca && [k.x(B.ca[0]), B.ca[1], k.y(B.ca[2])], fj: q.a.includes('fj') && 1, dt: q.a.includes('dt') ? k.y(M.yb) - .02 : 0, bot: k.y(M.bot), yb: k.y(M.yb), bf: k.y(M.bf), bt: k.y(M.bt), a: q.a, fr: q.fr }; }
