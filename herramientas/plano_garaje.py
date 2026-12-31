# Garage del departamento y de la casa: cuatro lugares contra la pared del norte, banco de trabajo, repisas y la cortina por donde salen los carros
H = 2.9; X0, X1, Z0, Z1 = -6.8, 6.8, -4.6, 4.6; LUG = [-4.95, -1.65, 1.65, 4.95]
cuarto(X0, Z0, X1, Z1, 'concreto', '#f1efe9')
muro(X0, Z0, X1, Z0); muro(X0, Z1, X1, Z1, [(4.4, 9.2, 0, 2.5, 'a')]); muro(X0, Z0, X0, Z1); muro(X1, Z0, X1, Z1, [(7.12, 8.07, 0, 2.15, 'p')])
entrada(X1, 3.0, -PI / 2, tin='#6c7f86'); losa(X0 - .1, Z0 - .1, X1 + .1, Z1 + .1)
# franja de color a media altura, como en los talleres
def franja(x0, z0, x1, z1, col):
    for y0, y1, c in ((.1, 1.02, col), (1.02, 1.07, '#e9b949')): caja(x0, y0, z0, x1, y1, z1, 'pintura', c)
e = .012; g = G / 2; AZ = '#27455a'
franja(X0 + g, Z0 + g, X1 - g, Z0 + g + e, AZ); franja(X0 + g, Z0 + g + e, X0 + g + e, Z1 - g, AZ); franja(X1 - g - e, Z0 + g + e, X1 - g, 2.45, AZ); franja(X0 + g + e, Z1 - g - e, -2.62, Z1 - g, AZ); franja(2.62, Z1 - g - e, X1 - g, Z1 - g, AZ)
# la cortina de los carros, con sus rieles y su cajón
caja(-2.4, 0, Z1 - .02, 2.4, 2.5, Z1 + .02, 'cortina', '#dfe4e6'); COL.append([-2.4, Z1 - .07, 2.4, Z1 + .07, 2.5])
for s in (-1, 1): caja(s * 2.4, 0, Z1 - g - .05, s * 2.52, 2.62, Z1 - g + .02, 'acero', '#aab0b4')
caja(-2.6, 2.5, Z1 - g - .3, 2.6, 2.84, Z1 - g - .001, 'acero', '#c3c8cb'); caja(-2.4, 0, Z1 - .06, 2.4, .1, Z1 - .021, 'acero', '#8b9196')
# rayas amarillas entre lugares, topes y lámparas
for x in (-6.6, -3.3, 0, 3.3, 6.6): caja(x - .05, 0, -4.4, x + .05, .006, .85, 'pintura', '#e9b949')
for x in LUG:
    rb(x - .75, 0, -4.32, x + .75, .11, -4.12, 'pintura', '#e9b949', .02)
    for z in (-2.4, 1.0): rb(x - .75, H - .07, z - .09, x + .75, H - .01, z + .09, 'pintura', '#d8dadb', .01); caja(x - .7, H - .085, z - .06, x + .7, H - .071, z + .06, 'e_blanco'); luz(x, H - .16, z, 62, (1, .97, .92), .1, 'AREA', (1.3, .14), (0, -1, 0))
for x in (-4.3, 4.3): rb(x - .6, H - .07, 3.2, x + .6, H - .01, 3.36, 'pintura', '#d8dadb', .01); caja(x - .55, H - .085, 3.22, x + .55, H - .071, 3.34, 'e_blanco'); luz(x, H - .16, 3.28, 58, (1, .95, .88), .1, 'AREA', (1.1, .14), (0, -1, 0))
# banco de trabajo con su tablero de herramientas
with En(X0 + g + e, 2.75, PI / 2):
    cs(-1.2, 0, 1.2, .64, .92); rb(-1.2, .86, .02, 1.2, .92, .64, 'tabla', '#d9a66e', .012, giro=True)
    for x0, x1 in ((-1.15, -.45), (.45, 1.15)):
        rb(x0, .06, .06, x1, .855, .6, 'pintura', '#a3322c', .014)
        for i in range(4): rb(x0 + .03, .1 + i * .188, .6, x1 - .03, .27 + i * .188, .615, 'pintura', '#b83b33', .006); tb([(x0 + .18, .2 + i * .188, .635), (x1 - .18, .2 + i * .188, .635)], .009, 'acero')
    rb(-1.15, 1.16, 0, 1.15, 1.98, .03, 'tabla', '#c89b6a', .006, giro=True)
    for i, x in enumerate((-.95, -.8, -.66, -.53)): tb([(x, 1.85 - i * .02, .045), (x, 1.45 + i * .05, .045)], .011 - i * .001, 'acero'); cil(x, 1.82, 1.88, .045, .024, .024, 'acero', '#ffffff', 10)
    for x, c in ((-.3, '#c23a30'), (-.17, '#e0a52c'), (-.04, '#2f6d8a')): cil(x, 1.62, 1.78, .05, .018, .016, 'pintura', c, 10); tb([(x, 1.62, .05), (x, 1.38, .05)], .006, 'acero')
    tb([(.3, 1.35, .05), (.3, 1.78, .05)], .016, 'tabla', '#c89b6a'); rb(.19, 1.76, .03, .41, 1.84, .075, 'acero', '#8b9196', .01)
    rb(.62, 1.5, .032, 1.02, 1.56, .046, 'acero', '#c9ccd0', .004); rb(.62, 1.44, .032, .74, 1.6, .06, 'tabla', '#c89b6a', .01)
    pz('desk_lamp_arm_01', -.9, .92, .3, .5, 1., 2600); pz('plastic_bottle_gallon', .75, .92, .3, .4, 1., 1200); rb(-.15, .92, .16, .32, 1.1, .42, 'pintura', '#a3322c', .02); tb([(-.02, 1.1, .29), (-.02, 1.16, .29), (.19, 1.16, .29), (.19, 1.1, .29)], .012, 'acero')
luz(X0 + .7, 1.75, 2.75, 14, (1, .82, .58), .08)
# repisas y cosas guardadas
with En(4.3, Z1 - g - e - .01, PI):
    pz('steel_frame_shelves_01', -.56, 0, .3, 0, .092, 3200); pz('steel_frame_shelves_01', .56, 0, .3, 0, .092, 3200); cs(-1.1, 0, 1.1, .58, 1.9)
with En(-4.4, Z1 - g - e - .01, PI):
    pz('cardboard_box_01', -.9, 0, .34, .2, 1., 900); pz('plastic_crate_01', .1, 0, .34, -.1, 1., 1400); pz('plastic_crate_02', .85, 0, .34, .15, 1., 1400); cs(-1.35, 0, 1.3, .62, .6)
pz('metal_trash_can', 6.3, 0, 1.75, .4, .82, 2200); cs(6.0, 1.45, 6.6, 2.05, .8)
SPOT['lugar'] = [[x, -1.72, 0] for x in LUG]; SPOT['cortina'] = [0, Z1 - g, round(PI, 3)]
