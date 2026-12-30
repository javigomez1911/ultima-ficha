# Interior del Casino Mirador: pasillo al centro, mesas en pares, barra y sala a los lados, Crazy Time al fondo
X0, X1, Z0, Z1, H = -18, 18, -27, 10, 6.2; SA = PL['SALON']; VA, VB = SA['van']; AR = SA['arco']; FO = PL['FORO']; ZP = -10.2
suelo(X0, ZP, -3, Z1, 0, 'alfombra', '#7a2230'); suelo(3, ZP, X1, Z1, 0, 'alfombra', '#7a2230')
suelo(-3, ZP, 3, Z1, 0, 'marmol'); suelo(X0, Z0, X1, ZP, 0, 'parquet')
for x in (-3, 3): caja(x - .03, 0, ZP, x + .03, .006, Z1, 'laton', peso=.5)
caja(X0, 0, ZP - .03, X1, .006, ZP + .03, 'laton', peso=.5)
for i in range(8): z = 7.8 - i * 2.2; caja(-3, 0, z - .014, 3, .004, z + .014, 'laton', peso=.4)
# muros: zoclo, lambrín de nogal con tableros, tapiz, cornisa y pilastras con luz
for d, (x, z, W) in {'S': (X0, Z0, 36), 'N': (X1, Z1, 36), 'E': (X0, Z1, 37), 'W': (X1, Z0, 37)}.items():
    f = Fren(x, z, d); pu = {'N': [(16.6, 19.4)], 'E': [(Z1 - VB, Z1 - VA)], 'W': [(VA - Z0, VB - Z0)]}.get(d, []); hv = 2.9 if d == 'N' else AR
    f.muro(W, 1.25, [(a, 0, b, 1.25) for a, b in pu], 'nogal', '#ffffff'); f.muro(W, H, [(a, 1.25, b, hv) for a, b in pu], 'tapiz', '#ffffff', h0=1.25)
    f.c(0, H - .46, 0, W, H - .32, .1, 'yeso'); f.c(0, H - .32, 0, W, H - .12, .22, 'yeso'); f.c(0, H - .52, 0, W, H - .46, .06, 'laton')
    if d == 'S': continue
    for a, b in [(0, pu[0][0]), (pu[0][1], W)]:
        f.c(a, 0, 0, b, .16, .03, 'nogal', '#9a8a80'); f.c(a, 1.22, 0, b, 1.3, .05, 'nogal'); n = round((b - a) / 1.35); s = (b - a) / n
        for i in range(n): u = a + i * s; f.c(u + .1, .26, 0, u + s - .1, 1.12, .018, 'nogal', '#efe0d4'); f.c(u + .17, .33, .018, u + s - .17, 1.05, .03, 'nogal')
    for u in {'N': [3, 7, 11, 14.6, 21.4, 25, 29], 'E': [3, 7, 15, 19.2], 'W': [8.5, 13, 17.8, 22, 30]}[d]:
        f.c(u - .24, 0, 0, u + .24, H - .46, .09, 'nogal'); f.c(u - .31, 0, 0, u + .31, .3, .13, 'nogal'); f.c(u - .3, H - .68, 0, u + .3, H - .46, .14, 'laton')
        for k in (-.15, .15): f.c(u + k - .02, 1.45, .09, u + k + .02, H - .74, .11, 'laton')
        a = f.p(u, 2.35, .2); f.c(u - .05, 2.05, .09, u + .05, 2.2, .2, 'laton'); torno(a[0], 2.22, a[2], [(.02, 0), (.07, .01), (.1, .32)], 'e_lampara', n=16); b = f.p(u, 2.45, .36); luz(b[0], 2.5, b[2], 27, (1, .7, .42), .07)
for d, x, z, us in (('E', X0, Z1, [5]), ('W', X1, Z0, [15.4, 19.9]), ('N', X1, Z1, [23.2, 27, 9])):
    f = Fren(x, z, d)
    for i, u in enumerate(us): a = f.p(u, 1.75, .04); pon('fancy_picture_frame_0' + str(1 + i % 2), a[0], a[1], a[2], {'E': PI / 2, 'W': -PI / 2, 'N': PI}[d], 1.5)
# techo artesonado con luz escondida
nx, nz = 8, 8; sx, sz = 36 / nx, 37 / nz; alto_ = H + .38
for i in range(nx):
    for k in range(nz):
        a, b = X0 + i * sx + .3, Z0 + k * sz + .3; c, d = a + sx - .6, b + sz - .6; techo(a - .2, b - .2, c + .2, d + .2, alto_, 'yeso', '#e8d4b4')
        for (p, q, r, s) in ((a, b, c, b), (c, b, c, d), (c, d, a, d), (a, d, a, b)): L = math.hypot(r - p, s - q); cuad((p, H, q), ((r - p) / L, 0, (s - q) / L), (0, 1, 0), L, .2, 'yeso')
        for q, dz in ((b + .02, .25), (d - .02, -.25)):
            if k > 0: luz((a + c) / 2, H + .24, q, 34, (1, .83, .64), tipo='AREA', tam=(c - a - .6, .05), dir=(0, 1, dz), viva=0)
        for (p, q, r, s) in ((a, b, c, b + .05), (a, d - .05, c, d)): caja(p, H + .17, q, r, H + .2, s, 'laton', peso=.4)
for i in range(nx + 1): x = X0 + i * sx; techo(max(X0, x - .3), Z0, min(X1, x + .3), Z1, H, 'yeso')
for i in range(nx):
    for k in range(nz + 1): z = Z0 + k * sz; techo(X0 + i * sx + .3, max(Z0, z - .3), X0 + (i + 1) * sx - .3, min(Z1, z + .3), H, 'yeso')
# columnas de mármol
for x in (-3.6, 3.6):
    for z in (6.9, -1.2, -9.6):
        caja(x - .42, 0, z - .42, x + .42, .22, z + .42, 'marmolN'); torno(x, .22, z, [(.38, 0), (.39, .05), (.32, .1), (.31, .16)], 'laton'); torno(x, .38, z, [(.285 - .032 * (i / 15) ** 2, i / 15 * 5.05) for i in range(16)], 'marmol'); torno(x, 5.42, z, [(.25, 0), (.28, .04), (.27, .1), (.32, .24), (.43, .44)], 'laton'); caja(x - .45, 5.86, z - .45, x + .45, H, z + .45, 'yeso'); COL.append([x - .38, z - .38, x + .38, z + .38, 6])
for z in (5.6, -1.4, -8.4): pon('Chandelier_03', 0, 3.86, z, 0, 1.45, meta=14000); luz(0, 4.65, z, 560, (1, .84, .66), .4)
for x in (-11, 11):
    for z in (-1.3, -10.6): luz(x, 5.6, z, 380, (1, .82, .62), .5)
mesas()
# barra sobre el muro poniente. u corre hacia el fondo, n sale del muro
f = Fren(X0, -10.6, 'E'); U = 8.6; f.c(0, 0, 2.1, U, 1.06, 2.7, 'nogal'); f.c(-.12, 1.06, 1.98, U + .12, 1.12, 2.88, 'marmolN'); COL.append([X0, -10.6 - U, X0 + 2.78, -10.6, 1.1])
for i in range(7): u = i * U / 7; f.c(u + .1, .2, 2.7, u + U / 7 - .1, .95, 2.72, 'nogal', '#efe0d4'); f.c(u + .19, .29, 2.72, u + U / 7 - .19, .86, 2.735, 'tapiz')
tubo([f.p(0, .2, 2.88), f.p(U, .2, 2.88)], .022, 'laton')
for i in range(6): u = .7 + i * 1.44; tubo([f.p(u - .5, .2, 2.7), f.p(u - .5, .2, 2.88)], .012, 'laton', n=6); a = f.p(u, 0, 3.3); pon('bar_chair_round_01', a[0], 0, a[2], -PI / 2, .95, meta=2600)
f.c(0, 0, 0, U, .95, .5, 'nogal'); f.c(-.05, .95, 0, U + .05, 1, .55, 'marmolN')
for y in (1.42, 1.94, 2.46): f.c(.2, y, 0, U - .2, y + .035, .32, 'nogal'); f.c(.2, y + .035, .01, U - .2, y + .06, .04, 'e_dorado'); a = f.p(U / 2, y + .1, .1); luz(a[0], a[1], a[2], 34, (1, .66, .32), tipo='AREA', tam=(.04, U - .6), dir=(1, .6, 0), viva=0)
VS = [.2, U / 3, 2 * U / 3, U - .2]
for u in VS: f.c(u - .05, 1, 0, u + .05, 2.95, .34, 'nogal')
f.c(.05, 2.95, 0, U - .05, 3.12, .4, 'nogal'); f.c(0, 3.12, 0, U, 3.17, .45, 'laton')
BO = ['#5b2a12', '#1d3b22', '#7a4a16', '#30222a', '#a86a24', '#274a5a', '#6d1a1a', '#c9b07a']
for y in (1.455, 1.975, 2.495, 1.0):
    u = .4
    while u < U - .4:
        if min(abs(u - q) for q in VS) > .11:
            h, r = rg.uniform(.24, .33), rg.uniform(.033, .045); a = f.p(u, y, .2 + rg.uniform(-.03, .03)); torno(a[0], a[1], a[2], [(1e-3, 0), (r, .003), (r, h * .58), (r * .4, h * .74), (r * .36, h * .95), (r * .42, h * .955), (r * .42, h), (1e-3, h)], 'vidrio', BO[rg.integers(8)], n=9)
        u += rg.uniform(.12, .2)
for u in (1.6, 7): a = f.p(u, 1.12, 2.35); pon('wine_bottles_01', a[0], 1.12, a[2], PI / 2, 1, meta=3000)
# lámparas colgantes, llaves de cerveza y charolas de la barra
for i in range(5):
    u = .86 + i * 1.72; a = f.p(u, 0, 2.42); tubo([(a[0], 2.62, a[2]), (a[0], H, a[2])], .008, 'negro', n=6); torno(a[0], 2.26, a[2], [(.2, 0), (.205, .012), (.19, .07), (.12, .2), (.045, .29), (.03, .36), (1e-3, .37)], 'laton', n=32); torno(a[0], 2.262, a[2], [(1e-3, .02), (.11, .02), (.185, .012)], 'e_lampara', n=24); luz(a[0], 2.2, a[2], 62, (1, .8, .56), .14)
a = f.p(5.2, 1.12, 2.28); torno(a[0], 1.12, a[2], [(.085, 0), (.085, .02), (.04, .05), (.036, .3), (.05, .33)], 'laton', n=24); caja(a[0] - .05, 1.45, a[2] - .3, a[0] + .05, 1.55, a[2] + .3, 'laton')
for k, c in enumerate(('#8e1f2e', '#1f4a6e', '#d9a441', '#23312c')): z = a[2] - .225 + k * .15; tubo([(a[0] - .05, 1.5, z), (a[0] - .12, 1.49, z), (a[0] - .13, 1.42, z)], .011, 'laton', n=8); torno(a[0] - .03, 1.55, z, [(.012, 0), (.02, .03), (.026, .12), (.018, .17), (1e-3, .18)], 'pintura', c, n=14)
f.c(4.7, 1.12, 2.06, 5.7, 1.135, 2.2, 'acero')
for i in range(6): a = f.p(.55 + i * 1.44 + .3, 1.12, 2.16); [torno(a[0] + (k % 2) * .085, 1.12, a[2] + (k // 2) * .085, [(1e-3, 0), (.03, 0), (.036, .1), (.033, .1), (.028, .008), (1e-3, .008)], 'vidrio', '#cfd8da', n=12) for k in range(4)]
# la rocola
RX, RZ = -17.98, -8.4; caja(RX, 0, RZ - .46, RX + .52, .14, RZ + .46, 'negro'); caja(RX, .14, RZ - .44, RX + .5, 1.02, RZ + .44, 'nogal'); torno(RX, 1.02, RZ, [(.44, 0), (.44, .5), (1e-3, .5)], 'nogal', n=30, eje='x', ang=PI, a0=0); COL.append([RX, RZ - .46, RX + .54, RZ + .46, 1.45])
torno(RX + .5, 1.02, RZ, [(.41, 0), (.41, .02), (.35, .03), (.35, 0)], 'e_dorado', n=30, eje='x', ang=PI, a0=0); torno(RX + .501, 1.02, RZ, [(.33, .004), (1e-3, .004)], 'negro', n=30, eje='x', ang=PI, a0=0); caja(RX + .5, .2, RZ - .41, RX + .515, 1.0, RZ - .35, 'e_dorado'); caja(RX + .5, .2, RZ + .35, RX + .515, 1.0, RZ + .41, 'e_dorado')
caja(RX + .5, .24, RZ - .3, RX + .51, .66, RZ + .3, 'tapiz')
for k in range(5): caja(RX + .51, .28 + k * .08, RZ - .28, RX + .518, .295 + k * .08, RZ + .28, 'laton')
caja(RX + .5, .72, RZ - .32, RX + .56, .78, RZ + .32, 'laton'); [caja(RX + .505, .82, RZ - .27 + k * .092, RX + .525, .88, RZ - .2 + k * .092, 'pintura', '#f3e6c8' if k % 2 else '#8e1f2e') for k in range(6)]; luz(RX + .75, 1.1, RZ, 7, (1, .6, .28), .1)
# caja junto a la entrada
CX, CZ = 15.7, 5.9; caja(CX, 0, CZ, CX + .55, 1.05, Z1, 'nogal', col=True); caja(CX - .08, 1.05, CZ - .05, CX + .62, 1.1, Z1, 'marmolN'); caja(CX, 0, CZ, X1, 1.05, CZ + .16, 'nogal', col=True)
for i in range(3): z = CZ + .1 + i * 1.35; caja(CX - .02, .15, z + .08, CX, .92, z + 1.2, 'nogal', '#efe0d4'); caja(CX - .035, .25, z + .19, CX - .02, .82, z + 1.09, 'tapiz')
for i in range(21):
    z = CZ + .1 + i * .2
    if not 1.55 < z - CZ < 2.5: tubo([(CX + .1, 1.1, z), (CX + .1, 2.5, z)], .012, 'laton', n=8)
for i in range(11): x = CX + .1 + i * .215; tubo([(x, 1.05, CZ + .08), (x, 2.5, CZ + .08)], .012, 'laton', n=8)
caja(CX - .02, 2.5, CZ - .04, CX + .22, 3.05, Z1, 'nogal'); caja(CX - .02, 2.5, CZ - .04, X1, 3.05, CZ + .2, 'nogal'); caja(CX - .05, 2.46, CZ - .07, CX + .25, 2.5, Z1, 'laton'); caja(CX - .05, 3.05, CZ - .07, CX + .25, 3.1, Z1, 'laton')
tubo([(CX + .1, 1.85, CZ + 1.55), (CX + .1, 1.85, CZ + 2.5)], .012, 'laton'); luz(17, 2.9, 8, 60, (1, .82, .6), .15); caja(17.6, 0, CZ + .5, X1, 2.1, 9.6, 'nogal')
# salas: a la entrada y frente a la barra
pon('sofa_02', -16.9, 0, 7.6, PI / 2, 1, True); pon('modern_arm_chair_01', -14.6, 0, 9, PI, 1, True); pon('modern_arm_chair_01', -14.6, 0, 6.7, 0, 1, True); pon('coffee_table_round_01', -15.2, 0, 7.9, 0, .9, True); pon('brass_vase_01', -15.2, .45, 7.9, 0, .8)
for z in (-12.4, -16.6): pon('sofa_02', 17, 0, z, -PI / 2, 1, True); pon('coffee_table_round_01', 15.2, 0, z, 0, .9, True); pon('modern_arm_chair_01', 13.6, 0, z + .75, PI / 2 + .3, 1, True); pon('modern_arm_chair_01', 13.6, 0, z - .75, PI / 2 - .3, 1, True)
pon('side_table_01', 17.3, 0, -14.5, 0, 1, True); pon('brass_vase_01', 15.2, .45, -12.4, 0, .8); pon('horse_statue_01', -17.3, .9, 4.4, 1.2, 1.6); caja(-17.75, 0, 4.0, -16.95, .9, 4.8, 'marmolN', col=True)
for m_, x, z, e in (('potted_plant_01', -17.3, 9.3, 1.2), ('potted_plant_01', 17.3, 5, 1.1), ('potted_plant_02', -17.2, -9.9, 1.4), ('potted_plant_02', 17.2, -9.9, 1.4), ('potted_plant_01', -3.6, 9.4, 1.2), ('potted_plant_01', 3.6, 9.4, 1.2), ('potted_plant_01', -11, -9.6, 1.1), ('potted_plant_01', 11, -9.6, 1.1), ('potted_plant_02', 17.2, -18.9, 1.4)): pon(m_, x, 0, z, x, e, True, 7000)
# mesas altas con veladora en la pista, para ver el show de pie
for x, z in ((-6.2, -12.7), (6.2, -12.7), (-9.4, -14.6), (9.4, -14.6), (-3.2, -14.2), (3.2, -14.2)):
    torno(x, 0, z, [(1e-3, 0), (.25, 0), (.25, .025), (.05, .05), (.028, .1), (.028, .98), (.09, 1.03), (.09, 1.04)], 'laton', n=20); torno(x, 1.04, z, [(1e-3, 0), (.33, 0), (.345, .015), (.33, .03), (1e-3, .03)], 'marmolN', n=36); torno(x, 1.07, z, [(1e-3, 0), (.045, 0), (.052, .04), (.045, .1), (.03, .11)], 'e_lampara', n=14); luz(x, 1.35, z, 12, (1, .62, .3), .05); COL.append([x - .28, z - .28, x + .28, z + .28, 1.1])
# postes con cordón: entrada y fila del foro
def fila(P):
    for x, z in P: torno(x, 0, z, [(.15, 0), (.15, .02), (.03, .05), (.024, .1), (.024, .9), (.04, .93), (.045, .97), (.001, 1.01)], 'laton', n=16); COL.append([x - .08, z - .08, x + .08, z + .08, 1])
    for (x, a), (y, b) in zip(P, P[1:]): tubo([(x + (y - x) * t / 10, .88 - .2 * math.sin(PI * t / 10), a + (b - a) * t / 10) for t in range(11)], .024, 'terciopelo')
for s in (-1, 1): fila([(s * 1.9, 6.3), (s * 1.9, 7.6), (s * 1.9, 8.9)]); fila([(s * 7.4, -16.4), (s * 7.8, -18.1), (s * 7.9, -19.8)])
# puertas de salida
f = Fren(X1, Z1, 'N')
for a, b in ((16.6, 17.98), (18.02, 19.4)):
    f.c(a, 0, -.08, b, 2.9, -.02, 'puerta'); f.c(a + .16, .25, -.02, b - .16, 1.1, .0, 'nogal'); f.c(a + .16, 1.3, -.02, b - .16, 2.65, .0, 'vidrio'); u = b - .1 if b < 18 else a + .1; g = [f.p(u, y, .07) for y in (.95, 1.65)]; tubo(g, .016, 'laton')
for a, b, y0, y1 in ((16.45, 16.6, 0, 3.05), (19.4, 19.55, 0, 3.05), (16.45, 19.55, 2.9, 3.05)): f.c(a, y0, 0, b, y1, .1, 'laton' if y0 else 'nogal')
# foro de Crazy Time: tarima, telones, arcos dorados con focos
T0 = -22.3; caja(-8, 0, Z0, 8, .16, T0 + .35, 'marmolN'); caja(-7.6, .16, Z0, 7.6, .34, T0, 'marmolN'); caja(-7.62, .3, T0 - .02, 7.62, .345, T0 + .015, 'laton', peso=.4); caja(-8.02, .12, T0 + .33, 8.02, .165, T0 + .365, 'laton', peso=.4); COL.append([-8, Z0, 8, T0 + .35, 1])
telon(-17.9, -.05, Z0 + .42, .02, H - .1, 'cortinaV'); telon(.05, 17.9, Z0 + .42, .02, H - .1, 'cortinaM')
for s, mt in ((-1, 'cortinaV'), (1, 'cortinaM')):
    x = s * 8.1; telon(min(x, x + s * 3.4), max(x, x + s * 3.4), -23.6, .02, H - .1, mt, .12, .42); telon(min(x + s * 5, s * 17.9), max(x + s * 5, s * 17.9), -21.4, .02, H - .1, mt, .12, .42); COL.append([min(x, s * 18), -23.8, max(x, s * 18), -21.3, 6])
    for u, z in ((x, -23.4), (x + s * 3.5, -23.4), (x + s * 4.9, -21.2)):
        torno(u, 0, z, [(.2, 0), (.2, .3), (.13, .36), (.12, 5.5), (.2, 5.6), (.24, 5.85)], 'laton', n=16)
        for i in range(14): foco(u, .7 + i * .36, z + .14, .042)
for R0, dz in ((2.62, .9), (3.05, .55)):
    P = [(math.cos(PI * t / 40) * R0, FO['y'] + math.sin(PI * t / 40) * R0 * .98, Z0 + dz) for t in range(41)]; tubo([(R0, .34, Z0 + dz)] + P + [(-R0, .34, Z0 + dz)], .075, 'laton', n=10)
    for t in range(0, 41, 2): foco(P[t][0], P[t][1], Z0 + dz + .09, .04)
    for y in (.8, 1.3, 1.8, 2.3, 2.75): foco(R0, y, Z0 + dz + .09, .04); foco(-R0, y, Z0 + dz + .09, .04)
for s in (-1, 1): pon('potted_plant_02', s * 6.7, .34, -25.4, s, 1.5, False, 7000)
for x in (-5.5, -2, 2, 5.5): luz(x, H - .5, -20.6, 230, (1, .9, .78), .12, 'SPOT', 1.0, (-x * .09, -.58, -.76), viva=.4)
for x, c in ((-6.5, (.4, 1, .75)), (6.5, (1, .35, .65)), (-13, (.4, 1, .75)), (13, (1, .35, .65))): luz(x, H - .4, -20.4 if abs(x) > 10 else -22.6, 150, c, .2, 'SPOT', 1.3, (0, -.6, -.7), viva=.12)
for (sx_, sz_, g) in FO['as']: pon('bar_chair_round_01', sx_, 0, sz_, g, .92, meta=2600)
COL += [[X0 - .3, Z0 - 1, X0 + .12, VA, 6], [X0 - .3, VB, X0 + .12, Z1 + 1, 6], [X1 - .12, Z0 - 1, X1 + .3, VA, 6], [X1 - .12, VB, X1 + .3, Z1 + 1, 6], [X0, Z0 - 1, X1, Z0 + .3, 6], [X0, Z1 - .12, X1, Z1 + 1, 6]]
# salones a los lados: póker al poniente, Dragón Tigre y Dados al oriente
def salon(s):
    a0, a1, c0, c1, h = SA['x0'], SA['x1'], SA['z0'], SA['z1'], SA['alto']; A, B = (a0, a1) if s > 0 else (-a1, -a0); W, L = B - A, c1 - c0; ta = '#ffffff'
    suelo(A, c0, B, c1, 0, 'alfombra' if s > 0 else 'parquet', '#7a2230' if s > 0 else '#ffffff'); xa, xb = sorted((s * 18, s * a0)); suelo(xa, VA, xb, VB, 0, 'marmol'); caja(xa, 0, VA, xb, .006, VA + .03, 'laton', peso=.4); caja(xa, 0, VB - .03, xb, .006, VB, 'laton', peso=.4)
    # arco de paso: caras de nogal, moldura dorada de los dos lados
    cuad((xa, 0, VA), (1, 0, 0), (0, 1, 0), xb - xa, AR, 'nogal'); cuad((xb, 0, VB), (-1, 0, 0), (0, 1, 0), xb - xa, AR, 'nogal'); techo(xa, VA, xb, VB, AR, 'nogal')
    for x, k in ((s * 18, -s), (s * a0, s)):
        p, q = sorted((x, x + k * .07)); caja(p, 0, VA - .2, q, AR + .2, VA, 'nogal'); caja(p, 0, VB, q, AR + .2, VB + .2, 'nogal'); caja(p, AR, VA, q, AR + .2, VB, 'nogal'); p, q = sorted((x, x + k * .09)); caja(p, 0, VA - .03, q, AR + .03, VA, 'laton', peso=.5); caja(p, 0, VB, q, AR + .03, VB + .03, 'laton', peso=.5); caja(p, AR, VA, q, AR + .03, VB, 'laton', peso=.5)
    ID, OD = ('E', 'W') if s > 0 else ('W', 'E'); org = {'S': (A, c0, W), 'N': (B, c1, W), 'E': (A, c1, L), 'W': (B, c0, L)}
    for d in 'SN' + ID + OD:
        x, z, w_ = org[d]; f = Fren(x, z, d); pu = ([(c1 - VB, c1 - VA)] if d == 'E' else [(VA - c0, VB - c0)]) if d == ID else []
        f.muro(w_, 1.25, [(a, 0, b, 1.25) for a, b in pu], 'nogal', '#ffffff'); f.muro(w_, h, [(a, 1.25, b, AR) for a, b in pu], 'tapiz', '#ffffff', h0=1.25)
        f.c(0, h - .4, 0, w_, h - .26, .1, 'yeso'); f.c(0, h - .26, 0, w_, h - .08, .2, 'yeso'); f.c(0, h - .46, 0, w_, h - .4, .06, 'laton')
        for a, b in ([(0, pu[0][0] - .2), (pu[0][1] + .2, w_)] if pu else [(0, w_)]):
            f.c(a, 0, 0, b, .16, .03, 'nogal', '#9a8a80'); f.c(a, 1.22, 0, b, 1.3, .05, 'nogal'); n = round((b - a) / 1.35); t = (b - a) / n
            for i in range(n): u = a + i * t; f.c(u + .1, .26, 0, u + t - .1, 1.12, .018, 'nogal', '#efe0d4'); f.c(u + .17, .33, .018, u + t - .17, 1.05, .03, 'nogal')
        for u in ([1.6, 5, 7.7, 11.1] if d in 'SN' else [1.6, 5.3, 8.9, 12.6] if d == OD else [1.6, 12.6]):
            f.c(u - .2, 0, 0, u + .2, h - .4, .08, 'nogal'); f.c(u - .26, h - .6, 0, u + .26, h - .4, .12, 'laton'); a = f.p(u, 2.35, .2); f.c(u - .05, 2.05, .08, u + .05, 2.2, .2, 'laton'); torno(a[0], 2.22, a[2], [(.02, 0), (.07, .01), (.1, .32)], 'e_lampara', n=16); b = f.p(u, 2.45, .36); luz(b[0], 2.5, b[2], 24, (1, .7, .42), .07)
        if d in 'SN':
            for i, u in enumerate((3.3, 9.4)): a = f.p(u, 1.75, .04); pon('fancy_picture_frame_0' + str(1 + i % 2), a[0], a[1], a[2], {'S': 0, 'N': PI}[d], 1.5)
    # techo artesonado
    nx, nz = 3, 3; sx, sz = W / nx, L / nz
    for i in range(nx):
        for k in range(nz):
            a, b = A + i * sx + .28, c0 + k * sz + .28; c, e = a + sx - .56, b + sz - .56; techo(a - .2, b - .2, c + .2, e + .2, h + .34, 'yeso', '#e8d4b4')
            for (p, q, r, t) in ((a, b, c, b), (c, b, c, e), (c, e, a, e), (a, e, a, b)): l_ = math.hypot(r - p, t - q); cuad((p, h, q), ((r - p) / l_, 0, (t - q) / l_), (0, 1, 0), l_, .2, 'yeso')
            for q, dz in ((b + .02, .25), (e - .02, -.25)): luz((a + c) / 2, h + .22, q, 40, (1, .83, .64), tipo='AREA', tam=(c - a - .6, .05), dir=(0, 1, dz), viva=0)
            for (p, q, r, t) in ((a, b, c, b + .05), (a, e - .05, c, e)): caja(p, h + .15, q, r, h + .18, t, 'laton', peso=.4)
    for i in range(nx + 1): x = A + i * sx; techo(max(A, x - .28), c0, min(B, x + .28), c1, h, 'yeso')
    for i in range(nx):
        for k in range(nz + 1): z = c0 + k * sz; techo(A + i * sx + .28, max(c0, z - .28), A + (i + 1) * sx - .28, min(c1, z + .28), h, 'yeso')
    for z in (-6.6, -.9, 4.9): luz((A + B) / 2, 4.5, z, 210, (1, .83, .64), .4)
    o = s * 30.2
    for z in (-6.9, 5.2): pon('potted_plant_02', o, 0, z, 1, 1.35, True, 7000)
    pon('sofa_02', s * 30, 0, -.9, -s * PI / 2, 1, True); pon('coffee_table_round_01', s * 28.5, 0, -.9, 0, .8, True); pon('brass_vase_01', s * 28.5, .4, -.9, 0, .75)
    if s < 0:
        for z in (-6.2, 4.4): pon('modern_arm_chair_01', -19.5, 0, z, PI / 2, 1, True)
    COL.extend([[A - .5, c0 - 1, B + .3, c0 + .12, 6], [A - .5, c1 - .12, B + .3, c1 + 1, 6], [min(s * (a1 + 1), s * (a1 - .12)), c0 - 1, max(s * (a1 + 1), s * (a1 - .12)), c1 + 1, 6]])
salon(-1); salon(1)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
