# Garage de la suite y de la mansión: ocho lugares en dos filas, muros de nogal con luz escondida y una sala para sentarse a verlos
H = 3.2; X0, X1, Z0, Z1 = -9.6, 11.4, -7.4, 7.4; LUG = [-7.2, -3.2, .8, 4.8]
cuarto(X0, Z0, X1, Z1, 'granito', '#8f9398')
muro(X0, Z0, X1, Z0); muro(X0, Z1, X1, Z1); muro(X0, Z0, X0, Z1, [(4.6, 10.2, 0, 2.7, 'a')]); muro(X1, Z0, X1, Z1, [(6.925, 7.875, 0, 2.15, 'p')])
entrada(X1, 0, -PI / 2, tin='#7a5236'); losa(X0 - .1, Z0 - .1, X1 + .1, Z1 + .1); g = G / 2
# la cortina de los carros
caja(X0 - .02, 0, -2.8, X0 + .02, 2.7, 2.8, 'cortina', '#5a6166'); COL.append([X0 - .07, -2.8, X0 + .07, 2.8, 2.7])
for s in (-1, 1): caja(X0 + g - .02, 0, s * 2.8, X0 + g + .05, 2.84, s * 2.94, 'negro')
caja(X0 + g + .001, 2.7, -3.0, X0 + g + .32, 3.06, 3.0, 'negro'); caja(X0 + .021, 0, -2.8, X0 + .06, .1, 2.8, 'negro')
# muros de nogal en tableros, con una línea de luz arriba
for s, z in ((1, Z0 + g), (-1, Z1 - g)):
    n = 10; a = (X1 - X0 - 2 * g - .2) / n
    for i in range(n): x = X0 + g + .1 + i * a; caja(x + .012, .1, z, x + a - .012, 2.5, z + s * .03, 'nogal', '#ffffff', giro=True)
    caja(X0 + g + .1, 2.56, z, X1 - g - .1, 2.6, z + s * .12, 'negro'); caja(X0 + g + .12, 2.601, z + s * .02, X1 - g - .12, 2.63, z + s * .1, 'e_calido')
    for x in LUG: luz(x, 2.78, z + s * .3, 30, (1, .8, .55), .1, 'AREA', (3.4, .1), (0, .5, s * .2), viva=0)
# cada lugar: su tapete oscuro con orilla clara y su luz
for s in (-1, 1):
    for x in LUG:
        z = s * 4.55; rb(x - 1.45, 0, z - 2.6, x + 1.45, .012, z + 2.6, 'pintura', '#c9ccce', .004); rb(x - 1.4, .012, z - 2.55, x + 1.4, .018, z + 2.55, 'pintura', '#2e3236', .003)
        for d in (-1.0, 1.0): rb(x + d - .05, H - .07, z - 1.7, x + d + .05, H - .01, z + 1.7, 'negro', '#ffffff', .01); caja(x + d - .03, H - .082, z - 1.66, x + d + .03, H - .071, z + 1.66, 'e_blanco'); luz(x + d, H - .15, z, 74, (1, .97, .93), .1, 'AREA', (.12, 3.2), (0, -1, 0))
for x in (-8, -4, 0, 4): plafon(x, 0, .17, 60)
# la sala
rb(7.2, 0, -5.9, 11.1, .014, -1.5, 'tela', '#6f2a2a', .005); rb(7.35, .014, -5.75, 10.95, .02, -1.65, 'tela', '#b08a5a', .004)
with En(X1 - g - .35, -3.7, -PI / 2): pz('sofa_02', 0, 0, .3, 0, 1., 6000); cs(-1.15, -.3, 1.15, .75, .8)
pz('modern_coffee_table_01', 9.1, 0, -3.7, 0, .9, 3000); cs(8.55, -4.2, 9.65, -3.2, .4); pz('modern_arm_chair_01', 8.0, 0, -5.4, .5, 1., 4200); cs(7.6, -5.8, 8.4, -5.0, .8)
for z in (-6.6, 6.6): macetero(10.7, z, 'pachira_aquatica_01', 1.05, .26, .44, 'marmol', '#ffffff', 5200)
plafon(9.2, -3.7, .22, 80); plafon(9.2, 3.8, .22, 80)
# barra con llaves y trofeos
with En(X1 - g, 4.2, -PI / 2):
    cs(-1.5, 0, 1.5, .5, .95); rb(-1.5, .08, .02, 1.5, .9, .48, 'nogal', '#ffffff', .012, giro=True); rb(-1.55, .9, 0, 1.55, .94, .52, 'marmolN', '#ffffff', .008); [rb(-1.46 + i * .98, .13, .48, -.52 + i * .98, .86, .492, 'nogal', '#e8d2bd', .006, giro=True) for i in range(3)]
    for x, h in ((-1.05, .34), (-.6, .44), (-.15, .3)): loft([(.94, x, .25, .07, .07), (.98, x, .25, .06, .06), (.99, x, .25, .018, .018), (.94 + h * .45, x, .25, .014, .014), (.94 + h * .6, x, .25, .05, .05), (.94 + h, x, .25, .085, .085)], 'laton', '#ffffff', 20)
    pz('wine_bottles_01', .75, .94, .26, .3, 1., 2600)
SPOT['lugar'] = [[x, s * 4.55, 0 if s < 0 else round(PI, 3)] for s in (-1, 1) for x in LUG]; SPOT['cortina'] = [X0 + g, 0, round(PI / 2, 3)]
