# Interior del Casino Mirador
X0, X1, Z0, Z1, H = -13, 13, -10, 10, 5.0
# pisos: alfombra bajo las mesas, pasillo de mármol, duela en la barra
suelo(X0, -6.2, -2.3, Z1, 0, 'alfombra', '#7a2230'); suelo(2.3, -6.2, X1, Z1, 0, 'alfombra', '#7a2230'); suelo(-2.3, -6.2, 2.3, Z1, 0, 'marmol'); suelo(X0, Z0, X1, -6.2, 0, 'parquet')
for x in (-2.3, 2.3): caja(x - .03, 0, -6.2, x + .03, .006, Z1, 'laton', peso=.5)
caja(X0, 0, -6.23, X1, .006, -6.17, 'laton', peso=.5)
# muros: zoclo, lambrín de nogal con tableros, tapiz y cornisa
PU = {'S': [(11.6, 0, 14.4, 2.9)], 'N': [], 'E': [], 'W': []}
for d, (x, z, W) in {'S': (X0, Z0, 26), 'N': (X1, Z1, 26), 'E': (X0, Z1, 20), 'W': (X1, Z0, 20)}.items():
    f = Fren(x, z, d); pu = [(11.6, 14.4)] if d == 'N' else []
    f.muro(W, 1.25, [(a, 0, b, 1.25) for a, b in pu], 'nogal', '#ffffff'); f.muro(W, H, [(a, 1.25, b, 2.9) for a, b in pu], 'tapiz', '#ffffff', h0=1.25)
    for a, b in ([(0, 11.6), (14.4, 26)] if pu else [(0, W)]):
        f.c(a, 0, 0, b, .16, .03, 'nogal', '#9a8a80'); f.c(a, 1.22, 0, b, 1.3, .05, 'nogal'); n = round((b - a) / 1.3); s = (b - a) / n
        for i in range(n): u = a + i * s; f.c(u + .1, .26, 0, u + s - .1, 1.12, .018, 'nogal', '#efe0d4'); f.c(u + .17, .33, .018, u + s - .17, 1.05, .03, 'nogal')
    f.c(0, H - .42, 0, W, H - .3, .1, 'yeso'); f.c(0, H - .3, 0, W, H - .12, .2, 'yeso'); f.c(0, H - .47, 0, W, H - .42, .06, 'laton')
    # pilastras y arbotantes
    m = {'S': [2.6, 6.2, 19.8, 23.4], 'N': [2.6, 6.4, 10.2, 15.8, 19.6], 'E': [4, 8, 12, 16], 'W': [4, 8, 12, 16]}[d]
    for u in m:
        if d == 'W' and u > 14: continue
        f.c(u - .22, 0, 0, u + .22, H - .42, .09, 'nogal'); f.c(u - .3, 0, 0, u + .3, .3, .13, 'nogal'); f.c(u - .28, H - .6, 0, u + .28, H - .42, .14, 'laton')
        a = f.p(u, 2.35, .2); f.c(u - .05, 2.05, .09, u + .05, 2.2, .2, 'laton'); torno(a[0], 2.2, a[2], [(.05, 0), (.075, .02), (.085, .34), (.082, .345)], 'laton', n=16) if 0 else None
        torno(a[0], 2.22, a[2], [(.02, 0), (.07, .01), (.095, .3)], 'e_lampara', n=16); b = f.p(u, 2.42, .34); luz(b[0], 2.5, b[2], 16, (1, .68, .38), .07)
# cuadros
for d, x, z, us in (('E', X0, Z1, [6, 10, 14]), ('W', X1, Z0, [6, 10]), ('N', X1, Z1, [4.5, 8.3])):
    f = Fren(x, z, d)
    for i, u in enumerate(us): a = f.p(u, 1.75, .04); pon('fancy_picture_frame_0' + str(1 + i % 2), a[0], a[1], a[2], {'E': PI / 2, 'W': -PI / 2, 'N': PI}[d], 1.5)
# techo artesonado con luz escondida
nx, nz = 6, 5; sx, sz = 26 / nx, 20 / nz; suelo_ = H + .35
for i in range(nx):
    for k in range(nz):
        a, b = X0 + i * sx + .28, Z0 + k * sz + .28; c, d = a + sx - .56, b + sz - .56; techo(a - .2, b - .2, c + .2, d + .2, suelo_, 'yeso', '#e8d4b4')
        for (p, q, r, s) in ((a, b, c, b), (c, b, c, d), (c, d, a, d), (a, d, a, b)): L = math.hypot(r - p, s - q); cuad((p, H, q), ((r - p) / L, 0, (s - q) / L), (0, 1, 0), L, .2, 'yeso')
        for (p, q, r, s) in ((a + .3, b + .02, c - .3, b + .02), (c - .3, d - .02, a + .3, d - .02)): luz((p + r) / 2, H + .22, q, 13, (1, .83, .64), tipo='AREA', tam=(abs(r - p), .05), dir=(0, 1, .25 if q < (b + d) / 2 else -.25), viva=0)
        for (p, q, r, s) in ((a, b, c, b + .05), (a, d - .05, c, d)): caja(p, H + .17, q, r, H + .2, s, 'laton', peso=.4)
for i in range(nx + 1): x = X0 + i * sx; techo(max(X0, x - .28), Z0, min(X1, x + .28), Z1, H, 'yeso')
for i in range(nx):
    for k in range(nz + 1): z = Z0 + k * sz; techo(X0 + i * sx + .28, max(Z0, z - .28), X0 + (i + 1) * sx - .28, min(Z1, z + .28), H, 'yeso')
# columnas de mármol con base y capitel de latón
for x in (-2.75, 2.75):
    for z in (7.4, -.4, -5.9):
        caja(x - .4, 0, z - .4, x + .4, .22, z + .4, 'marmolN'); torno(x, .22, z, [(.36, 0), (.37, .05), (.31, .1), (.3, .16)], 'laton'); torno(x, .38, z, [(.27 - .032 * (i / 15) ** 2, i / 15 * 3.93) for i in range(16)], 'marmol'); torno(x, 4.3, z, [(.24, 0), (.27, .04), (.26, .1), (.3, .22), (.4, .4)], 'laton'); caja(x - .42, 4.7, z - .42, x + .42, H, z + .42, 'yeso'); COL.append([x - .36, z - .36, x + .36, z + .36, 5])
# candiles
for z in (4.6, -3): t = pon('Chandelier_03', 0, 3.05, z, 0, 1.25, meta=16000); luz(0, 3.75, z, 380, (1, .84, .66), .4)
# lámparas sobre las mesas: caja verde con borde de latón, luz hacia abajo
for k, m in PL['MESA'].items():
    x, z = m['x'], m['z'] + (0 if k == 'r' else .1); w = 1.5 if k == 'r' else .95; y = 2.62
    if k == 'r': x += .1
    caja(x - w, y, z - .3, x + w, y + .2, z + .3, 'tapiz', '#7fae9a', sin='B'); caja(x - w - .015, y - .012, z - .315, x + w + .015, y + .02, z + .315, 'laton', sin='AB'); techo(x - w + .02, z - .28, x + w - .02, z + .28, y + .06, 'e_lampara'); caja(x - w * .72, y + .2, z - .015, x - w * .7, H, z + .015, 'laton', peso=.3); caja(x + w * .7, y + .2, z - .015, x + w * .72, H, z + .015, 'laton', peso=.3)
    luz(x, y - .02, z, 62, (1, .88, .7), tipo='AREA', tam=(w * 2 - .1, .5), dir=(0, -1, 0), viva=0)
    # cuerpo de la mesa (sólo sombra) y bancos
    X, Z = m['x'], m['z']
    if m['forma'] == 'r': bulto(X + m['x0'], .84, Z + m['z0'], X + m['x1'], .95, Z + m['z1']); bulto(X - 1.5, 0, Z - .35, X - .7, .84, Z + .35); bulto(X + .9, 0, Z - .35, X + 1.7, .84, Z + .35); COL.append([X + m['x0'], Z + m['z0'], X + m['x1'], Z + m['z1'], 1])
    else:
        for i in range(8): s = (i + .5) / 8; a = m['a'] * math.sqrt(1 - s * s * .96); bulto(X - a, .84, Z + m['z0'] + s * m['b'] - m['b'] / 16, X + a, .95, Z + m['z0'] + s * m['b'] + m['b'] / 16)
        bulto(X - .5, 0, Z - .25, X + .5, .84, Z + .25); COL.append([X - m['a'], Z + m['z0'], X + m['a'], Z + m['z0'] + m['b'] * .8, 1])
    for (sx_, sz_, g) in m['as']: pon('bar_chair_round_01', X + sx_, 0, Z + sz_, g, .92, meta=2600)
# barra
caja(-5.5, 0, -7.9, 5.5, 1.06, -7.3, 'nogal', col=True); caja(-5.62, 1.06, -8.02, 5.62, 1.12, -7.12, 'marmolN')
for i in range(9): u = -5.5 + i * 11 / 9; caja(u + .1, .2, -7.3, u + 11 / 9 - .1, .95, -7.28, 'nogal', '#efe0d4'); caja(u + .19, .29, -7.28, u + 11 / 9 - .19, .86, -7.265, 'tapiz')
tubo([(-5.5, .2, -7.12), (5.5, .2, -7.12)], .022, 'laton')
for i in range(7): x = -4.8 + i * 1.6; tubo([(x, .2, -7.3), (x, .2, -7.12)], .012, 'laton', n=6); pon('bar_chair_round_01', x + .4, 0, -6.72, PI, .95, meta=2600)
caja(-5.2, 0, -10, 5.2, .95, -9.5, 'nogal', col=True); caja(-5.25, .95, -10, 5.25, 1, -9.45, 'marmolN')
for y in (1.38, 1.86, 2.34): caja(-4.6, y, -10, 4.6, y + .035, -9.68, 'nogal'); caja(-4.6, y + .035, -9.99, 4.6, y + .06, -9.96, 'e_dorado'); luz(0, y + .1, -9.9, 34, (1, .66, .32), tipo='AREA', tam=(9, .04), dir=(0, .6, 1), viva=0)
for x in (-4.6, -1.53, 1.53, 4.6): caja(x - .05, 1, -10, x + .05, 2.8, -9.66, 'nogal')
caja(-4.75, 2.8, -10, 4.75, 2.95, -9.6, 'nogal'); caja(-4.8, 2.95, -10, 4.8, 3, -9.55, 'laton')
BO = ['#5b2a12', '#1d3b22', '#7a4a16', '#30222a', '#a86a24', '#274a5a', '#6d1a1a', '#c9b07a']
for y in (1.415, 1.895, 2.375, 1.0):
    x = -4.4
    while x < 4.4:
        if min(abs(x - q) for q in (-4.6, -1.53, 1.53, 4.6)) > .11:
            h, r = rg.uniform(.24, .33), rg.uniform(.033, .045); torno(x, y, -9.8 + rg.uniform(-.03, .03), [(1e-3, 0), (r, .003), (r, h * .58), (r * .4, h * .74), (r * .36, h * .95), (r * .42, h * .955), (r * .42, h), (1e-3, h)], 'vidrio', BO[rg.integers(8)], n=10)
        x += rg.uniform(.1, .17)
for x in (-3.6, 3.7): pon('wine_bottles_01', x, 1.12, -7.55, 0, 1, meta=3000)
# caja: mostrador con barrotes de latón
CX, CZ = 10.75, 5.9; caja(CX, 0, CZ, CX + .55, 1.05, 10, 'nogal', col=True); caja(CX - .08, 1.05, CZ - .05, CX + .62, 1.1, 10, 'marmolN'); caja(CX, 0, CZ, 13, 1.05, CZ + .16, 'nogal', col=True)
for i in range(3): z = CZ + .1 + i * 1.35; caja(CX - .02, .15, z + .08, CX, .92, z + 1.2, 'nogal', '#efe0d4'); caja(CX - .035, .25, z + .19, CX - .02, .82, z + 1.09, 'tapiz')
for i in range(21):
    z = CZ + .1 + i * .2
    if not 1.55 < z - CZ < 2.5: tubo([(CX + .1, 1.1, z), (CX + .1, 2.5, z)], .012, 'laton', n=8)
for i in range(11): x = CX + .1 + i * .215; tubo([(x, 1.05, CZ + .08), (x, 2.5, CZ + .08)], .012, 'laton', n=8)
caja(CX - .02, 2.5, CZ - .04, CX + .22, 3.05, 10, 'nogal'); caja(CX - .02, 2.5, CZ - .04, 13, 3.05, CZ + .2, 'nogal'); caja(CX - .05, 2.46, CZ - .07, CX + .25, 2.5, 10, 'laton'); caja(CX - .05, 3.05, CZ - .07, CX + .25, 3.1, 10, 'laton')
tubo([(CX + .1, 1.85, CZ + 1.55), (CX + .1, 1.85, CZ + 2.5)], .012, 'laton'); luz(12, 2.9, 8, 60, (1, .82, .6), .15); caja(12.6, 0, CZ + .5, 13, 2.1, 9.6, 'nogal')
# sala de sillones
pon('sofa_02', -11.9, 0, 7.4, PI / 2, 1, True); pon('modern_arm_chair_01', -9.6, 0, 9, PI, 1, True); pon('modern_arm_chair_01', -9.6, 0, 6.6, 0, 1, True); pon('coffee_table_round_01', -10.2, 0, 7.8, 0, .9, True); pon('brass_vase_01', -10.2, .45, 7.8, 0, .8); pon('potted_plant_01', -12.3, 0, 9.3, 0, 1.2, True, 9000); pon('potted_plant_01', 12.2, 0, 5.2, 2, 1.1, True, 9000); pon('potted_plant_02', -12.2, 0, -9.2, 0, 1.4, True, 9000); pon('potted_plant_02', 12.2, 0, -9.2, 1, 1.4, True, 9000)
pon('horse_statue_01', -9.5, .9, -9.55, .4, 1.6); caja(-9.9, 0, -9.85, -9.1, .9, -9.25, 'marmolN', col=True); pon('sofa_02', 9.6, 0, -9.35, 0, 1, True); pon('side_table_01', 11.2, 0, -9.4, 0, 1, True)
# postes con cordón de terciopelo en la entrada
for s in (-1, 1):
    P = [(s * 1.75, 6.3), (s * 1.75, 7.6), (s * 1.75, 8.9)]
    for x, z in P: torno(x, 0, z, [(.15, 0), (.15, .02), (.03, .05), (.024, .1), (.024, .9), (.04, .93), (.045, .97), (.001, 1.01)], 'laton', n=18); COL.append([x - .08, z - .08, x + .08, z + .08, 1])
    for (x, a), (_, b) in zip(P, P[1:]): tubo([(x, .88 - .22 * math.sin(PI * t / 10), a + (b - a) * t / 10) for t in range(11)], .024, 'terciopelo')
# puertas de salida
f = Fren(X1, Z1, 'N')
for a, b in ((11.6, 12.98), (13.02, 14.4)):
    f.c(a, 0, -.08, b, 2.9, -.02, 'puerta'); f.c(a + .16, .25, -.02, b - .16, 1.1, .0, 'nogal'); f.c(a + .16, 1.3, -.02, b - .16, 2.65, .0, 'vidrio'); u = b - .1 if b < 13 else a + .1; g = [f.p(u, y, .07) for y in (.95, 1.65)]; tubo(g, .016, 'laton')
for a, b, y0, y1 in ((11.45, 11.6, 0, 3.05), (14.4, 14.55, 0, 3.05), (11.45, 14.55, 2.9, 3.05)): f.c(a, y0, 0, b, y1, .1, 'laton' if y0 else 'nogal')
COL += [[X0 - 1, Z0 - 1, X0 + .12, Z1 + 1, 5], [X1 - .12, Z0 - 1, X1 + 1, Z1 + 1, 5], [X0, Z0 - 1, X1, Z0 + .12, 5], [X0, Z1 - .12, X1, Z1 + 1, 5]]
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
