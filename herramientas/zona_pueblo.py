# Puerto Escaso: calle principal (x), avenida al sur (z), casino al fondo de la avenida
SILLAS = []; pon_ = pon
def pon(k, x, y, z, giro=0, *r, **q):  # cada banca y cada silla queda anotada para que la gente se siente
    if k == 'painted_wooden_bench': SILLAS.extend([[x + math.cos(giro) * s, y + .45, z - math.sin(giro) * s, giro] for s in (-.34, .34)])
    if k == 'plastic_monobloc_chair_01': SILLAS.append([x, y + .43, z, giro])
    return pon_(k, x, y, z, giro, *r, **q)
AB = .13; tonos = lambda h, k: '#%02x%02x%02x' % tuple(int(max(0, min(255, int(h[i:i + 2], 16) * k))) for i in (1, 3, 5))
suelo(-60, -5, 60, 5, 0, 'asfalto'); suelo(-3.6, 5, 3.6, 57, 0, 'asfalto')
for a, b in ((-60, -90), (60, 90)): suelo(min(a, b), -5, max(a, b), 5, 0, 'asfalto')
def acera(x0, z0, x1, z1, m='banqueta'): caja(x0, 0, z0, x1, AB, z1, m, sin='B'); PISO.append([x0, z0, x1, z1, AB])
acera(-60, -8.5, -15, -5); acera(15, -8.5, 22, -5); acera(42, -8.5, 60, -5); acera(-60, 5, -3.6, 8.5); acera(3.6, 5, 60, 8.5); acera(-6.5, 8.5, -3.6, 57); acera(3.6, 8.5, 6.5, 57)
caja(-15, 0, -14, 15, AB, -5, 'adoquin', sin='B'); PISO.append([-15, -14, 15, -5, AB]); caja(22, 0, -20, 42, .05, -5, 'concreto', sin='B'); PISO.append([22, -20, 42, -5, .05])
for x0, x1, z in ((-60, -15, -5), (15, 22, -5), (42, 60, -5), (-60, -3.6, 5), (3.6, 60, 5), (-15, 15, -5)): s = .16 if z < 0 else -.16; caja(x0, AB, z - s, x1, AB + .015, z, 'granito', peso=.6)
# rayas
for x in range(-88, 88, 5): (caja(x, 0, -.07, x + 2.6, .004, .07, 'pintura', '#d8b24a', sin='B') if not -6 < x < 5 else 0)
for z in range(14, 78, 5): caja(-.06, 0, z, .06, .004, z + 2.4, 'pintura', '#d9d6cc', sin='B')
for i in range(9): caja(-3.4 + i * .8, 0, 5.6, -3.0 + i * .8, .004, 8.2, 'pintura', '#d9d6cc', sin='B')
for i in range(12): caja(-3.8 + i * .7, 0, -4.7, -3.45 + i * .7, .004, 4.7, 'pintura', '#c9c5ba', sin='B') if i % 2 == 0 else 0
for x0, z0, x1, z1 in ((-90, -40, -60, -5), (60, -40, 90, -5), (-90, 5, -60, 60), (60, 5, 90, 60), (-60, -40, 60, -20), (-60, 18.5, -16.5, 57), (16.5, 18.5, 60, 57), (42, -20, 43, -8.5)): suelo(x0, z0, x1, z1, .01, 'pasto')
suelo(-8, 8.5, -6.5, 20.5, .02, 'concreto'); suelo(6.5, 8.5, 8, 20.5, .02, 'concreto'); suelo(-20, 8.5, -18, 18.5, .02, 'pasto'); suelo(18, 8.5, 20, 18.5, .02, 'pasto')
# --- faroles
exec(open('herramientas/plantas.py', encoding='utf-8').read())
FAR = [(x, -6) for x in (-52, -39, -27, 14.2, 49)] + [(x, 6) for x in (-46, -33, -20, -6.2, 6.2, 20, 33, 46)] + [(s * 4.4, z) for z in (17, 29, 41, 53) for s in ((-1) ** int(z // 12),)]
for x, z in FAR: farol(x, z)
# --- casas
def ventana(f, u0, h0, u1, h1, luz_, reja, marco='#ffffff'):
    f.vano(u0, h0, u1, h1, .16, 'pintura', marco); f.q(u0, h0, u1, h1, -.16, 'e_ventana' if luz_ else 'vidrio')
    for a, b, c, d in ((u0, h0, u0 + .06, h1), (u1 - .06, h0, u1, h1), (u0, h0, u1, h0 + .06), (u0, h1 - .06, u1, h1), ((u0 + u1) / 2 - .025, h0, (u0 + u1) / 2 + .025, h1), (u0, h0 + (h1 - h0) * .68, u1, h0 + (h1 - h0) * .68 + .04)): f.c(a, b, -.15, c, d, -.1, 'tabla', '#c8a888')
    f.c(u0 - .1, h0 - .1, 0, u1 + .1, h0, .12, 'pintura', marco)
    if reja:
        n = int((u1 - u0) / .13)
        for i in range(n + 1): u = u0 + (u1 - u0) * i / n; f.c(u - .009, h0 + .02, .06, u + .009, h1 - .02, .078, 'hierro', peso=.5)
        for h in (h0 + .08, (h0 + h1) / 2, h1 - .08): f.c(u0, h - .012, .05, u1, h + .012, .09, 'hierro', peso=.5)
def puerta(f, u0, u1, h, tin, h0=0):
    f.vano(u0, h0, u1, h, .2, 'pintura', '#efe6d2'); f.c(u0, h0, -.26, u1, h, -.2, 'puerta', tin); n = 2
    for i in range(2):
        a = u0 + .1 + i * (u1 - u0 - .1) / 2
        for y0, y1 in ((h0 + .15, h0 + .85), (h0 + 1, h - .15)): f.c(a, y0, -.2, a + (u1 - u0 - .3) / 2, y1, -.175, 'puerta', tonos(tin, 1.15))
    f.c(u1 - .13, h0 + .95, -.2, u1 - .08, h0 + 1.15, -.13, 'laton'); f.c(u0 - .14, h0, 0, u0, h + .14, .04, 'pintura', '#efe6d2'); f.c(u1, h0, 0, u1 + .14, h + .14, .04, 'pintura', '#efe6d2'); f.c(u0, h, 0, u1, h + .14, .04, 'pintura', '#efe6d2')
TP = ['#7a4a2c', '#2f5d50', '#3a4c6b', '#7d2f2a', '#57402e']; NUMS = []
def tinaco(x, y, z): torno(x, y, z, [(.55, 0), (.55, .85), (.5, 1), (.2, 1.12), (.18, 1.2), (.001, 1.21)], 'negro', n=20)
# --- La Percha: la boutique de la avenida
def camisa(x, y, z, col, eje='z', w=.44, h=.68):
    """Una playera en su gancho; eje: hacia dónde queda de ancho"""
    P = [(-.5, .82), (-.17, 1), (-.08, .95), (.08, .95), (.17, 1), (.5, .82), (.42, .62), (.29, .7), (.3, 0), (-.3, 0), (-.29, .7), (-.42, .62)]; V, U, F = [], [], []; e = .028
    for s in (-1, 1):
        for a, b in P: d = s * e * (1.5 if b < .1 else 1); V.append((x + (d if eje == 'z' else a * w), y - h + b * h, z + (a * w if eje == 'z' else d))); U.append((a, b))
    T_ = [(2, 3, 8, 9), (1, 2, 9, 10), (3, 4, 7, 8), (0, 1, 10, 11), (4, 5, 6, 7)]
    for q in T_: F.append(q); F.append(tuple(12 + i for i in reversed(q)))
    for i in range(12): j = (i + 1) % 12; F.append((i, i + 12, j + 12, j))
    malla('ropa', V, [tuple(reversed(q)) for q in F] if eje == 'z' else F, U, 'pintura', col, suave=False); tubo([(x, y + .01, z), (x, y + .07, z)], .006, 'acero', n=5)
def perchero(x0, z0, x1, z1, cols, y=.06, h=1.42):
    """Barra con ropa colgada, de un punto a otro"""
    L = math.hypot(x1 - x0, z1 - z0); ux, uz = (x1 - x0) / L, (z1 - z0) / L; tubo([(x0, y + h, z0), (x1, y + h, z1)], .017, 'laton')
    for x, z in ((x0, z0), (x1, z1)): tubo([(x, y, z), (x, y + h, z)], .017, 'laton'); caja(x - (.03 if abs(ux) > .5 else .24), y, z - (.24 if abs(ux) > .5 else .03), x + (.03 if abs(ux) > .5 else .24), y + .025, z + (.24 if abs(ux) > .5 else .03), 'laton')
    n = len(cols)
    for i, c in enumerate(cols): t = L * (i + .7) / (n + .4); camisa(x0 + ux * t, y + h - .07, z0 + uz * t, c, 'z' if abs(ux) > .5 else 'x', h=.62 + .1 * ((i * 7) % 3))
def copa(x, y, z, c, c2, e=1, ala=.16):
    torno(x, y, z, [(.001, .0), (ala * e, .006), (ala * e, .014), (.09 * e, .018), (.088 * e, .05)], 'pintura', c, n=24); torno(x, y + .018, z, [(.092 * e, 0), (.092 * e, .03)], 'pintura', c2, n=24); torno(x, y + .048, z, [(.09 * e, 0), (.082 * e, .07), (.06 * e, .085), (.001, .078)], 'pintura', c, n=24)
def busto(x, y, z, c, c2):
    """Maniquí de costura con saco de color"""
    torno(x, y, z, [(.19, 0), (.19, .02), (.03, .05), (.02, .1), (.02, .74)], 'laton', n=18); V, U, F = [], [], []; R = [(.72, .155, .115), (.8, .17, .125), (.95, .135, .1), (1.08, .15, .115), (1.22, .185, .13), (1.33, .2, .115), (1.4, .15, .085), (1.44, .065, .06), (1.5, .055, .055), (1.52, .001, .001)]; n = 24
    for h, a, b in R:
        for k in range(n + 1): g = k / n * 2 * PI; V.append((x + math.sin(g) * b, y + h, z + math.cos(g) * a)); U.append((k / n * 2, h * 2))
    for j in range(len(R) - 1):
        for k in range(n): q = j * (n + 1) + k; F.append((q, q + 1, q + n + 2, q + n + 1))
    m = 6 * n; malla('busto', V, F[:m], U, 'pintura', c); malla('busto', V, F[m:], U, 'pintura', c2)
def percha():
    f = Fren(-6.5, 28.5, 'E'); W, H = 8, 6.7; VE, CR, CO = '#1f5f57', '#f1e4c8', '#c9573b'; X0, X1, Z0, Z1 = -12.0, -6.5, 20.5, 28.5
    al = [(u - .5, 4.45, u + .5, 5.95) for u in (1.5, 4, 6.5)]; f.muro(W, H, [(.5, .12, 2.4, 2.85), (2.95, .6, 7.5, 2.85), *al], 'pared', VE); f.vano(.5, .12, 2.4, 2.85, .25, 'pintura', CR); f.vano(2.95, .6, 7.5, 2.85, .25, 'pintura', CR)
    for q, a in enumerate(al):
        ventana(f, *a, q != 1, False, CR); f.c(a[0] - .06, 4.12, .02, a[2] + .06, 4.34, .24, 'tabla', '#8a5a38')
        for k in range(7): esfera(*f.p(a[0] + .04 + k * .155, 4.4 + .03 * (k % 2), .13), .085, 'pintura', ('#3f7d46', '#c9573b', '#4c8f52', '#e4a93c')[(k + q) % 4], n=8)
    for a, b in ((0, .36), (2.54, 2.81), (7.64, W)): f.c(a, 0, 0, b, 3.0, .06, 'pintura', CR)
    f.c(2.81, 0, 0, 7.64, .52, .05, 'pintura', VE); f.c(2.9, .52, -.3, 7.55, .6, .14, 'tabla', '#a5713f')
    for k in range(5): f.c(3.05 + k * .9, .1, .05, 3.8 + k * .9, .42, .068, 'pintura', tonos(VE, 1.25))
    f.c(0, 3.0, 0, W, 3.1, .1, 'pintura', CR); f.c(0, 3.95, 0, W, 4.03, .1, 'pintura', CR); f.c(-.03, H - .06, -.02, W + .03, H + .04, .14, 'pintura', CR); f.c(0, H, -.18, W, H + .55, 0, 'pared', VE); f.c(-.03, H + .55, -.22, W + .03, H + .62, .06, 'pintura', CR)
    for i in range(16):  # toldo a rayas
        a, b = i * .5, (i + 1) * .5; V = [f.p(a, 3.0, .1), f.p(b, 3.0, .1), f.p(b, 2.62, 1.15), f.p(a, 2.62, 1.15), f.p(b, 2.44, 1.17), f.p(a, 2.44, 1.17)]; c = CO if i % 2 else CR
        malla('toldo', [tuple(v) for v in V], [(3, 2, 1, 0), (5, 4, 2, 3)], [(0, 1), (1, 1), (1, 0), (0, 0), (1, 0), (0, 0)], 'pintura', c, suave=False); malla('toldo', [(v[0], v[1] - .012, v[2]) for v in V], [(0, 1, 2, 3), (3, 2, 4, 5)], [(0, 1), (1, 1), (1, 0), (0, 0), (1, 0), (0, 0)], 'pintura', tonos(c, .8), suave=False)
    # adentro
    caja(X0, 0, Z0, X1, .06, Z1, 'parquet', sin='B'); PISO.append([X0, Z0, X1 + .1, Z1, .06]); f.c(.5, .06, -.3, 2.4, .12, .12, 'granito')
    b = Fren(X0, Z1, 'E'); b.muro(W, 3.45, [], 'pared', '#ecdcbd'); b.c(0, .06, 0, W, .2, .02, 'pintura', CR); s_ = Fren(X0, Z0, 'S'); s_.muro(5.5, 3.45, [], 'pared', '#2b6b62'); s_.c(0, .06, 0, 5.5, .2, .02, 'pintura', CR); n_ = Fren(X1, Z1, 'N'); n_.muro(5.5, 3.45, [], 'pared', '#ecdcbd'); techo(X0, Z0, X1, Z1, 3.45, 'yeso')
    # repisas con sombreros en la pared del probador
    HC = ['#7a4a2c', '#23252b', '#c8a368', '#8e2530', '#3a5a7d', '#e8dcc0', '#4a6b46', '#c9573b']
    for j, y in enumerate((1.72, 2.2, 2.68)):
        s_.c(.35, y, .02, 5.1, y + .035, .36, 'tabla', '#a5713f')
        for k in range(9): c = HC[(k * 3 + j * 5) % 8]; copa(X0 + .65 + k * .53, y + .035, Z0 + .2, c, tonos(c, .45) if c != '#23252b' else '#8e2530', 1, (.16, .19, .13)[(k + j) % 3])
    RC = ['#8e2530', '#e8dcc0', '#2f5d8a', '#23252b', '#c99a2e', '#4a6b46', '#d98a86', '#5b4a78', '#f1e4c8', '#c9573b', '#3f8f8c']
    perchero(X0 + .5, Z0 + .42, X0 + 2.35, Z0 + .42, [RC[(i * 4) % 11] for i in range(14)]); perchero(X0 + 3.1, Z0 + .42, X0 + 4.95, Z0 + .42, [RC[(i * 3 + 2) % 11] for i in range(14)])
    # pared del fondo: dos barras, cajones y espejo
    for z0, z1, k in ((23.7, 25.2, 5), (25.7, 27.2, 7)): perchero(X0 + .42, z0, X0 + .42, z1, [RC[(i * k + 1) % 11] for i in range(11)])
    for z in (24.4, 26.4):
        b_ = Z1 - z; b.c(b_ - .8, 1.9, .02, b_ + .8, 1.935, .34, 'tabla', '#a5713f')
        for k in range(5): caja(X0 + .06, 1.935, z - .74 + k * .3, X0 + .3, 1.935 + .1, z - .5 + k * .3, 'pintura', RC[(k * 5 + int(z)) % 11]); caja(X0 + .06, 2.04, z - .73 + k * .3, X0 + .29, 2.12, z - .51 + k * .3, 'pintura', RC[(k * 7 + 3) % 11])
    # tarima, tapete y lámpara del probador
    px, pz, _ = PL['PUEBLO']['ropa']['pr']; torno(px, .06, pz, [(.85, 0), (.85, .1), (.82, .12), (.001, .12)], 'tabla', '#8a5a38', n=48); torno(px, .18, pz, [(.72, 0), (.72, .008), (.70, .012)], 'laton', '#ffffff', n=48); malla('tapete', [(px + math.sin(k / 48 * 2 * PI) * .705, .192, pz + math.cos(k / 48 * 2 * PI) * .705) for k in range(48)], [tuple(range(48))], [(math.sin(k / 48 * 2 * PI) * .7, math.cos(k / 48 * 2 * PI) * .7) for k in range(48)], 'pintura', '#54171f', suave=False); torno(px, 2.95, pz, [(.3, 0), (.24, .2), (.03, .26), (.02, .5)], 'laton', n=28); torno(px, 2.955, pz, [(.001, 0), (.28, 0)], 'e_calido', n=24)
    # mostrador
    caja(-11.4, .06, 27.55, -9.9, 1.02, 28.05, 'nogal'); caja(-11.45, 1.02, 27.5, -9.85, 1.07, 28.1, 'marmol'); pon('CashRegister_01', -10.9, 1.07, 27.8, PI, .8, meta=3000)
    # vitrina
    for x, z, a, c in ((-6.95, 24.9, CO, CR), (-6.95, 23.4, '#2f4a6d', '#e8dcc0'), (-6.95, 21.9, '#c99a2e', '#23252b')): caja(x - .3, .06, z - .3, x + .3, .5, z + .3, 'pintura', CR); busto(x, .5, z, a, c)
    for z in (24.15, 22.65): caja(-7.12, .06, z - .17, -6.78, .82, z + .17, 'tabla', '#a5713f'); copa(-6.95, .82, z, '#7a4a2c' if z > 23 else '#23252b', '#e8dcc0', 1.05, .17)
    for z in (22, 24.6, 27.2): caja(-9.9, 3.36, z - .12, -8.5, 3.44, z + .12, 'blanco'); techo(-9.85, z - .1, -8.55, z + .1, 3.355, 'e_calido'); luz(-9.2, 3.3, z, 95, (1, .87, .68), tipo='AREA', tam=(1.35, .2), dir=(0, -1, 0))
    luz(-9.3, 3.0, 24.4, 70, (1, .92, .8), tipo='AREA', tam=(1.6, .6), dir=(0, -.5, -1)); luz(-6.0, 2.55, 24.6, 60, (1, .84, .6), tipo='AREA', tam=(.6, 5), dir=(-.3, -1, 0))
    caja(-16.5, 0, Z0, X0 - .02, H, Z1, 'pared', tonos(VE, .8), sin='O', peso=.3); suelo(-16.5, Z0, X1, Z1, H, 'concreto'); caja(-16.5, 0, Z1 - .02, X1 - .02, H, Z1, 'pared', tonos(VE, .8), sin='E', peso=.3); caja(-16.5, 0, Z0, X1 - .02, H, Z0 + .02, 'pared', tonos(VE, .8), sin='E', peso=.3); tinaco(-13.5, H, 24)
    COL.append([-16.5, Z0, X1 + .12, Z1, H]); pon('potted_plant_04', -6.1, AB, 28.0, 1, 2.8, meta=1500)
def pits():
    """Taller Los Pits: dos bahías abiertas a la avenida, pared de herramienta y piso con historia"""
    f = Fren(6.5, 20.5, 'W'); W, H = 9, 5.0; RO, CR, NE = '#a62a20', '#efe4cd', '#1c1c1e'; X0, X1, Z0, Z1 = 6.5, 14.6, 20.5, 29.5; BA = [(.5, 0, 4.2, 3.25), (4.8, 0, 8.5, 3.25)]
    f.muro(W, H, BA, 'pared', RO); [f.vano(*a, .3, 'pared', CR) for a in BA]
    for a, b in ((0, .5), (4.2, 4.8), (8.5, W)):
        f.c(a, 0, 0, b, 1.0, .05, 'pintura', NE); f.c(a, 1.0, 0, b, 1.08, .06, 'pintura', '#e9b32c')
    for a in BA:
        f.c(a[0] - .1, 3.25, 0, a[2] + .1, 3.62, .3, 'lamina', '#c9ced1'); f.c(a[0], 3.02, -.1, a[2], 3.25, -.05, 'cortina')
        for u in (a[0] + .02, a[2] - .08): f.c(u, 0, -.12, u + .06, 3.25, -.04, 'acero')
        for u in (a[0] - .06, a[2] - .02): f.c(u, 0, .05, u + .08, .95, .13, 'pintura', '#e9b32c')
    for k in range(36):  # franja de cuadros
        for j in range(2): f.c(k * .25, 3.72 + j * .13, 0, (k + 1) * .25, 3.85 + j * .13, .03, 'pintura', NE if (k + j) % 2 else '#f4f1e8')
    f.c(0, H, -.2, W, H + .4, 0, 'pared', RO); f.c(-.03, H + .4, -.24, W + .03, H + .48, .06, 'pintura', NE); f.c(0, 3.98, 0, W, 4.02, .05, 'pintura', NE); f.c(0, 3.68, 0, W, 3.72, .05, 'pintura', NE)
    # adentro: piso de concreto con manchas, líneas amarillas y guías de cada bahía
    caja(X0, 0, Z0, X1, .06, Z1, 'concreto', '#b9b7b1', sin='B'); PISO.append([X0 - .1, Z0, X1, Z1, .06]); f.c(.5, 0, 0, 4.2, .06, .02, 'acero'); f.c(4.8, 0, 0, 8.5, .06, .02, 'acero')
    for zc in (22.85, 27.15):
        for s in (-1, 1): suelo(7.0, zc + s * 1.72 - .05, 13.2, zc + s * 1.72 + .05, .064, 'pintura', '#e0ab28')
        suelo(13.1, zc - 1.77, 13.2, zc + 1.77, .064, 'pintura', '#e0ab28')
    for x, z, r, e in ((9.2, 22.6, .34, 1.4), (11.6, 23.2, .22, .8), (8.4, 27.5, .28, 1.2), (11.1, 26.7, .4, .7), (12.4, 25.0, .2, 1.6), (7.6, 25.1, .17, 1.1)): malla('mancha', [(x + math.cos(-k / 40 * 2 * PI) * r * e * (1 + .12 * math.sin(k / 40 * 6 * PI + x)), .0655, z + math.sin(-k / 40 * 2 * PI) * r * (1 + .1 * math.sin(k / 40 * 10 * PI + z))) for k in range(40)], [tuple(range(40))], [(math.cos(k / 40 * 2 * PI), math.sin(k / 40 * 2 * PI)) for k in range(40)], 'pintura', '#1a1713', suave=False)
    b = Fren(X1, Z0, 'W'); b.muro(W, 3.9, [], 'pared', CR); b.c(0, .06, 0, W, 1.1, .02, 'pintura', '#8d2a22'); b.c(0, 1.1, 0, W, 1.16, .03, 'pintura', NE)
    s_ = Fren(X0, Z0, 'S'); s_.muro(X1 - X0, 3.9, [], 'pared', CR); s_.c(0, .06, 0, X1 - X0, 1.1, .02, 'pintura', '#8d2a22'); s_.c(0, 1.1, 0, X1 - X0, 1.16, .03, 'pintura', NE)
    n_ = Fren(X1, Z1, 'N'); n_.muro(X1 - X0, 3.9, [], 'pared', CR); n_.c(0, .06, 0, X1 - X0, 1.1, .02, 'pintura', '#8d2a22'); n_.c(0, 1.1, 0, X1 - X0, 1.16, .03, 'pintura', NE); techo(X0, Z0, X1, Z1, 3.9, 'yeso', '#d9d6cf')
    for x in (8.6, 11.2, 13.4): caja(x - .06, 3.68, Z0, x + .06, 3.9, Z1, 'acero')
    # tablero de herramienta al fondo
    b.c(2.7, 1.32, .01, 6.3, 2.62, .05, 'tabla', '#a9794b')
    def llave(u, h, l, c='acero'): b.c(u - .014, h - l, .05, u + .014, h, .068, c); p = b.p(u, h, .06); torno(p[0] + .012, p[1] + .02, p[2], [(.022, -.009), (.046, -.009), (.046, .009), (.022, .009)], c, n=14, eje='x'); p = b.p(u, h - l, .06); torno(p[0] + .012, p[1] - .015, p[2], [(.016, -.009), (.036, -.009), (.036, .009), (.016, .009)], c, n=14, eje='x')
    for k in range(9): llave(2.95 + k * .16, 2.48, .52 - k * .038)
    for k in range(6): u = 4.6 + k * .15; b.c(u - .012, 2.05, .05, u + .012, 2.3, .07, 'acero'); b.c(u - .024, 2.3, .045, u + .024, 2.47, .085, 'pintura', ('#c8321f', '#e9b32c', '#2563a8')[k % 3])
    for k in range(3): u = 5.65 + k * .24; b.c(u - .018, 1.95, .05, u + .018, 2.32, .08, 'tabla', '#c99a5e'); b.c(u - .085, 2.32, .045, u + .075, 2.41, .1, 'acero')
    for k in range(7): b.c(2.95 + k * .17, 1.5, .05, 3.07 + k * .17, 1.62 + .03 * (k % 3), .1, 'acero')
    for k in range(4): p = b.p(4.75 + k * .35, 1.62, .06); torno(p[0], p[1], p[2], [(.075, -.012), (.11, -.012), (.11, .012), (.075, .012)], 'negro', n=20, eje='x')
    # banco de trabajo, prensa y gabinete rojo con ruedas
    caja(13.75, .86, 23.3, 14.55, .94, 26.7, 'tabla', '#8a5f3a', col=True); [caja(x, .06, z, x + .09, .86, z + .09, 'acero') for x in (13.8, 14.42) for z in (23.35, 24.95, 26.56)]; caja(13.85, .3, 23.4, 14.5, .34, 26.6, 'acero')
    caja(13.8, .94, 24.0, 14.1, 1.06, 24.2, 'pintura', '#2f4a63'); caja(13.72, 1.0, 24.02, 13.8, 1.12, 24.18, 'acero'); caja(13.94, 1.0, 24.02, 14.02, 1.12, 24.18, 'acero'); tubo([(13.6, 1.04, 24.1), (13.95, 1.04, 24.1)], .012, 'acero')
    for k, c in enumerate(('#c8321f', '#e9b32c', '#2563a8', '#3d7a45', '#c8321f')): torno(14.2, .94, 25.1 + k * .17, [(.058, 0), (.058, .19), (.03, .23), (.022, .27), (.001, .275)], 'pintura', c, n=16)
    for z0 in (20.62, 28.62):
        caja(13.7, .16, z0, 14.45, 1.12, z0 + .78, 'pintura', '#b3261c', col=True); caja(13.67, 1.12, z0 - .02, 14.48, 1.16, z0 + .8, 'negro')
        for j, h in enumerate((.2, .42, .62, .8, .96)): caja(13.675, h, z0 + .04, 13.7, h + (.2 if j < 1 else .18 if j < 2 else .15 if j < 4 else .13), z0 + .74, 'pintura', '#c93327'); caja(13.65, h + .06, z0 + .2, 13.675, h + .08, z0 + .58, 'acero')
        for x in (13.8, 14.35):
            for z in (z0 + .1, z0 + .68): torno(x, .11, z, [(.001, -.02), (.05, -.02), (.05, .02), (.001, .02)], 'negro', n=14, eje='z')
    # llantas apiladas y colgadas
    LL = [(.17, -.1), (.27, -.1), (.315, -.075), (.325, -.03), (.325, .03), (.315, .075), (.27, .1), (.17, .1)]
    for x, z, n in ((7.35, 24.72, 4), (7.35, 25.3, 3), (12.9, 20.95, 4)): 
        for k in range(n): torno(x + .02 * (k % 2), .17 + k * .205, z, LL, 'negro', n=30)
        COL.append([x - .3, z - .3, x + .3, z + .3, 1.0])
    for k in range(4):  # estante en la pared del sur
        torno(9.2 + k * .74, 2.75, Z1 - .2, LL, 'negro', n=30, eje='z')
    n_.c(2.0, 2.36, .02, 5.6, 2.42, .34, 'acero')
    # tambos de aceite y compresor
    for x, z, c in ((12.7, 29.1, '#2b5a86'), (12.05, 29.15, '#c08a22')): torno(x, .06, z, [(.001, 0), (.28, 0), (.29, .02), (.28, .28), (.295, .3), (.28, .32), (.28, .56), (.295, .58), (.28, .6), (.28, .86), (.29, .88), (.27, .88), (.27, .865), (.001, .865)], 'pintura', c, n=26); COL.append([x - .28, z - .28, x + .28, z + .28, 1.0])
    torno(9.6, .5, 20.95, [(.001, -.5), (.15, -.47), (.22, -.38), (.22, .38), (.15, .47), (.001, .5)], 'pintura', '#d0451f', n=26, eje='x'); caja(9.4, .7, 20.82, 9.9, .98, 21.08, 'acero'); [caja(x, .06, 20.85, x + .06, .34, 21.05, 'negro') for x in (9.25, 9.9)]; COL.append([9.05, 20.6, 10.15, 21.2, 1.1])
    for q, (zc, c) in enumerate(((22.85, '#c8321f'), (27.15, '#2563a8'))): P_ = [(9.8 + math.sin(t * .9) * .05, 3.55 - t * .16, zc + 1.35 * (-1 if q else 1) + math.cos(t * .9) * .05) for t in range(9)]; tubo(P_, .012, 'pintura', c, n=6)
    # carteles, reloj y luces
    for u, w, h, c in ((1.0, .62, .86, '#2a4a6b'), (7.35, .62, .86, '#c08a22')): b.c(u, 1.5, .01, u + w, 1.5 + h, .03, 'pintura', '#f4f1e8'); b.c(u + .05, 1.55, .03, u + w - .05, 1.45 + h, .035, 'pintura', c)
    p = b.p(4.5, 3.05, .03); torno(p[0], p[1], p[2], [(.001, 0), (.2, 0), (.21, -.03), (.23, -.03), (.23, .01)], 'blanco', n=30, eje='x')
    for zc in (22.85, 27.15):
        for x in (8.9, 12.0): caja(x - .75, 3.56, zc - .09, x + .75, 3.63, zc + .09, 'blanco'); techo(x - .72, zc - .075, x + .72, zc + .075, 3.555, 'e_blanco'); luz(x, 3.5, zc, 135, (1, .96, .9), tipo='AREA', tam=(1.4, .16), dir=(0, -1, 0))
    luz(5.9, 2.9, 25, 70, (1, .85, .62), tipo='AREA', tam=(.6, 6), dir=(.3, -1, 0))
    caja(X1, 0, Z0, 16.5, H, Z1, 'pared', tonos(RO, .8), sin='O', peso=.3); caja(X0 + .02, 3.9, Z0, X1, H, Z0 + .02, 'pared', tonos(RO, .8), sin='S', peso=.3); caja(X0 + .02, 0, Z0, X1, H, Z0 + .02, 'pared', tonos(RO, .8), sin='S', peso=.3); caja(X0 + .02, 0, Z1 - .02, X1, H, Z1, 'pared', tonos(RO, .8), sin='N', peso=.3); suelo(X0, Z0, 16.5, Z1, H, 'concreto'); tinaco(14.8, H, 27)
    COL.extend([[X0 - .1, Z0 - .02, X0 + .3, Z0 + .5, H], [X0 - .1, 24.7, X0 + .3, 25.3, H], [X0 - .1, 29.0, X0 + .3, Z1, H], [X0, Z0 - .02, X1, Z0 + .1, H], [X0, Z1 - .1, X1, Z1 + .02, H], [X1 - .02, Z0, 16.5, Z1, H]])
for i, (x, z, W, d, pisos, col, num, _) in enumerate(PL['CASAS']):
    if num == PL['LOCAL']: rg.random(8); percha(); continue
    if num == PL['TALLER']: rg.random(8); pits(); continue
    f = Fren(x, z, d); H = 3.7 + (pisos - 1) * 3.1; PR = 10; du = W * .24; van = [(du - .55, .12, du + .55, 2.45)]; v0 = W * .52; v1 = min(W - .7, v0 + 1.9 if W > 8 else v0 + 1.6); van.append((v0, 1.0, v1, 2.45)); alt = []
    if pisos > 1:
        if i % 2: alt = [(du - .5, 3.95, du + .5, 6.0), (v0, 4.5, v1, 5.9)]
        else: alt = [(du - .55, 4.5, du + .55, 5.9), (v0, 4.5, v1, 5.9)]
        if pisos > 2: alt = [(u - .5, y, u + .5, y + 1.95) for y in (3.95, 7.05) for u in (W * .17, W * .5, W * .83)]
    f.muro(W, H, van + alt, 'pared', col); zc = tonos(col, .55)
    for a, b in ((0, du - .69), (du + .69, W)): f.c(a, 0, 0, b, .85, .035, 'pared', zc)
    puerta(f, du - .55, du + .55, 2.45, TP[i % 5], .12); f.c(du - .75, 0, 0, du + .75, .12, .35, 'granito'); lz = rg.random(8) < .62; ventana(f, v0, 1.0, v1, 2.45, lz[0], True)
    for q, a in enumerate(alt):
        ventana(f, *a, lz[1 + q], False)
        if a[1] < 4.2 or pisos > 2:
            y0 = a[1]; f.c(a[0] - .4, y0 - .13, 0, a[2] + .4, y0, .8, 'pintura', '#e9dfca')
            for k in range(14): u = a[0] - .36 + k * (a[2] - a[0] + .72) / 13; f.c(u - .01, y0, .74, u + .01, y0 + .9, .76, 'hierro', peso=.5)
            f.c(a[0] - .4, y0 + .9, .72, a[2] + .4, y0 + .94, .78, 'hierro', peso=.5)
            for u in (a[0] - .38, a[2] + .38): f.c(u - .012, y0 + .9, 0, u + .012, y0 + .94, .76, 'hierro', peso=.5); [f.c(u - .01, y0, n - .01, u + .01, y0 + .9, n + .01, 'hierro', peso=.5) for n in (.15, .35, .55)]
    # remate: teja o pretil
    if i % 3 == 0 and pisos < 3:
        n = f.N; a = f.p(-.15, H + .42, -.5); v = n * .95 + np.array((0, -.42, 0)); L = np.linalg.norm(v); cuad(a + n * .95 + np.array((0, -.42, 0)), f.U, -v / L, W + .3, L, 'teja'); f.c(-.15, H - .1, 0, W + .15, H - .02, .42, 'tabla', '#a08060'); f.muro(W, H + .45, [], 'pared', col, n=-.5, h0=H)
        for k in range(int(W / .6) + 1): f.c(k * .6 - .04 + .05, H - .18, 0, k * .6 + .04 + .05, H - .08, .38, 'tabla', '#8a6a4c')
    else: f.c(-.02, H - .06, -.02, W + .02, H + .02, .1, 'pintura', '#efe6d2'); f.c(0, H, -.18, W, H + .55, 0, 'pared', col); f.c(-.03, H + .55, -.22, W + .03, H + .62, .05, 'pintura', '#efe6d2')
    # costados, techo y azotea
    a, b = f.p(0, 0, 0), f.p(W, 0, -PR); X = sorted((a[0], b[0])); Z = sorted((a[2], b[2])); caja(X[0], 0, Z[0], X[1], H, Z[1], 'pared', tonos(col, .9), sin={'S': 'S', 'N': 'N', 'E': 'E', 'W': 'O'}[d], peso=.35); COL.append([X[0], Z[0], X[1], Z[1], H]); t = f.p(W * .7, 0, -4); tinaco(t[0], H, t[2])
    if i % 2 == 0: g = f.p(min(W - .4, v1 + .55) if W > 8 else W - .45, 2.7, .02); pon('exterior_aircon_unit', g[0] + f.N[0] * .18, g[1], g[2] + f.N[2] * .18, math.atan2(f.N[0], f.N[2]), .8, meta=1500)
    g = f.p(du + .95, 1.25, .07); pon('power_box_01', g[0], g[1] - .2, g[2], math.atan2(f.N[0], f.N[2]), .8, meta=900)
    q = f.p(du, 2.75, .02); NUMS.append([*q, math.atan2(f.N[0], f.N[2]), num]); f.c(du - .06, 2.92, 0, du + .06, 3.0, .2, 'hierro'); f.c(du - .05, 2.82, .1, du + .05, 2.92, .2, 'e_calido'); g = f.p(du, 2.7, .3); luz(g[0], g[1], g[2], 14, (1, .7, .4), .05)
    if i % 2: g = f.p(du + 1.0, 0, .3); pon('potted_plant_04', g[0], AB, g[2], i, 2.8, meta=1800)
# --- Casino Mirador
f = Fren(-15, -14, 'S'); W, H = 30, 11.5; pu = (13.4, AB, 16.6, 3.4); ar = [(u - 1.0, 1.0, u + 1.0, 4.4) for u in (3, 6.6, 23.4, 27)]; f.muro(W, H, [pu, *ar], 'yeso', '#f2dfc0')
for a in ar:
    f.vano(*a, .35, 'yeso', '#e8d2ac'); f.q(*a, -.35, 'e_dorado'); [f.c(u - .03, a[1], -.34, u + .03, a[3], -.28, 'laton') for u in (a[0] + .65, a[0] + 1.35)]; [f.c(a[0], h - .03, -.34, a[2], h + .03, -.28, 'laton') for h in (2.1, 3.2)]
    f.c(a[0] - .2, a[1] - .2, 0, a[2] + .2, a[1], .2, 'yeso'); f.c(a[0] - .2, a[3], 0, a[2] + .2, a[3] + .3, .16, 'yeso'); g = f.p((a[0] + a[2]) / 2, 2.6, .5); luz(g[0], g[1], g[2], 60, (1, .66, .3), tipo='AREA', tam=(1.8, 3), dir=(0, 0, 1), viva=.5)
f.c(0, 0, 0, 13.4, .9, .12, 'marmolN'); f.c(16.6, 0, 0, W, .9, .12, 'marmolN'); f.vano(*pu, .5, 'marmol', '#ffffff')
for a, b in ((13.4, 14.98), (15.02, 16.6)): f.c(a, AB, -.5, b, 3.4, -.42, 'puerta'); f.q(a + .2, .5, b - .2, 3.1, -.415, 'e_dorado'); u = b - .1 if b < 15 else a + .1; tubo([f.p(u, y, -.34) for y in (1.0, 2.0)], .02, 'laton')
for u in (.4, 4.8, 8.6, 11.4, 18.6, 21.4, 25.2, 29.6): f.c(u - .35, .9, 0, u + .35, 9.6, .2, 'yeso', '#fff4e0'); f.c(u - .45, 9.3, 0, u + .45, 9.6, .3, 'laton')
f.c(-.2, 5.2, 0, W + .2, 5.45, .3, 'yeso'); f.c(-.3, 9.6, 0, W + .3, 9.95, .45, 'yeso'); f.c(-.3, 9.95, 0, W + .3, 10.05, .5, 'laton'); f.c(-.1, 10.05, -.4, W + .1, 11.5, .1, 'yeso', '#f2dfc0')
for i in range(5): u = [3, 6.6, 15, 23.4, 27][i]; (i != 2) and (f.c(u - .95, 6.2, 0, u + .95, 8.8, .06, 'vidrio'), f.c(u - 1.05, 6.05, 0, u + 1.05, 6.2, .15, 'yeso'), f.c(u - .03, 6.2, .06, u + .03, 8.8, .09, 'laton'))
# marquesina con focos
f.c(9.6, 4.25, 0, 20.4, 4.95, 3.6, 'marmolN'); f.c(9.5, 4.95, 0, 20.5, 5.05, 3.7, 'laton'); f.c(9.5, 4.17, 0, 20.5, 4.25, 3.7, 'laton'); a, b = f.p(9.8, 4.165, .2), f.p(20.2, 4.165, 3.4); techo(a[0], a[2], b[0], b[2], 4.165, 'e_calido'); luz(0, 4.1, -12.2, 250, (1, .74, .42), tipo='AREA', tam=(10, 3), dir=(0, -1, 0))
FOCOS = [[*f.p(9.75 + i * 10.5 / 27, h, 3.64)] for i in range(28) for h in (4.38, 4.82)] + [[*f.p(u, h, .3 + i * 3.1 / 8)] for i in range(9) for h in (4.38, 4.82) for u in (9.56, 20.44)]
for u in (10.2, 19.8): g = f.p(u, 0, 3.1); caja(g[0] - .4, AB, g[2] - .4, g[0] + .4, .7, g[2] + .4, 'marmolN'); torno(g[0], .7, g[2], [(.32, 0), (.33, .06), (.27, .12), (.26, 1.5), (.23, 3.2), (.34, 3.5)], 'marmol'); COL.append([g[0] - .4, g[2] - .4, g[0] + .4, g[2] + .4, 4])
caja(-1.3, AB, -13.9, 1.3, AB + .012, -6.2, 'terciopelo', sin='B'); luz(0, 7.7, -13.2, 900, (1, .42, .2), tipo='AREA', tam=(12, 2.4), dir=(0, -.15, 1), viva=.4)
caja(-15, 0, -26, 15, H, -14.5, 'yeso', '#d8c6a6', sin='S', peso=.3); COL.append([-15, -26, 15, -14, H])
for s in (-1, 1):
    for z in (-12.6, -10.4, -8.2): torno(s * 1.7, AB, z, [(.15, 0), (.15, .02), (.03, .05), (.024, .1), (.024, .9), (.045, .95), (.001, 1.01)], 'laton', n=16); COL.append([s * 1.7 - .06, z - .06, s * 1.7 + .06, z + .06, 1])
    for z in (-12.6, -10.4): tubo([(s * 1.7, 1.0 - .28 * math.sin(PI * t / 10), z + 2.2 * t / 10) for t in range(11)], .025, 'terciopelo')
    for x in (4.2, 8.4, 12.6): luz(s * x, .35, -13, 34, (1, .62, .3), tipo='SPOT', tam=1.2, dir=(0, 1, -.22), r=.05, viva=0)
# --- palmeras y árboles
for x in (-12, -7, 7, 12): palma(x, -7.2, rg.uniform(5.6, 6.8)); caja(x - .55, AB, -7.75, x + .55, AB + .3, -6.65, 'granito')
for x, z in ((-49, 6.1), (-29, -6.1), (31.5, 6.1), (52, -6.1), (-42, -6.1), (40, 6.1)): arbol(x, z)
for z in (18.7, 35, 47): arbol(-4.7 if z != 35 else 4.7, z)
for x, z in ((-70, 9), (-68, -10), (-78, -12), (-80, 14), (18.5, -17.5), (-24, 63), (24, 63), (-33, 61), (33, 61)): arbol(x, z, rg.uniform(5, 7.5), 0)
# --- Taquería El Compadre
f = Fren(18, 8.5, 'N'); W, H = 10, 4.3; f.muro(W, H, [(1, 1.0, 9, 3.1)], 'pared', '#d8472f'); f.vano(1, 1.0, 9, 3.1, .25, 'pared', '#f0e2c4'); f.c(0, 0, 0, W, .95, .03, 'azulejo'); f.c(.8, .95, -.6, 9.2, 1.02, .25, 'acero'); f.c(0, H, -.2, W, H + .5, 0, 'pared', '#d8472f'); f.c(-.03, H + .5, -.23, W + .03, H + .57, .04, 'pintura', '#efe6d2')
f.c(0, 3.12, 0, W, 3.17, 1.5, 'lamina', '#e04a34'); [f.c(u - .02, 2.75, .02, u + .02, 3.12, .06, 'hierro') for u in (.3, 5, 9.7)]
caja(8, 0, 8.75, 18, .06, 13.5, 'mosaico', sin='B'); PISO.append([8, 8.75, 18, 13.5, .06]); b = Fren(8, 13.5, 'N'); b.o = np.array((18, 0, 13.5), float); b.muro(10, 3.4, [], 'azulejo', '#ffffff'); caja(8, 0, 8.75, 8.15, 3.4, 13.5, 'azulejo'); caja(17.85, 0, 8.75, 18, 3.4, 13.5, 'azulejo'); techo(8, 8.5, 18, 13.5, 3.4, 'yeso'); caja(8, 0, 13.6, 18, H, 18.5, 'pared', '#b83c28', sin='N', peso=.3); suelo(8, 8.7, 18, 18.5, H, 'concreto')
for x in (11, 15): caja(x - 1.1, 3.3, 10.6, x + 1.1, 3.38, 10.85, 'blanco'); techo(x - 1.05, 10.62, x + 1.05, 10.83, 3.295, 'e_blanco'); luz(x, 3.25, 10.6, 120, (.93, .97, 1), tipo='AREA', tam=(2.1, .2), dir=(0, -1, -.1))
caja(8.6, 0, 12.7, 17.4, .92, 13.4, 'acero', col=True); pon('steel_frame_shelves_01', 17.3, .06, 11.4, -PI / 2, .1, meta=2500); [pon('pot_enamel_01', x, .92, 13, x, 1.1, meta=1200) for x in (9.4, 12, 16.2)]; pon('CashRegister_01', 13, 1.02, 8.9, 0, .8, meta=3500); [pon('plastic_crate_01', x, .06, 12.2, .2, 1, meta=1200) for x in (8.7, 17.3)]
COL += [[8, 8.0, 18, 9.15, 4], [7.9, 8.5, 8.2, 18.5, 4], [17.8, 8.5, 18.1, 18.5, 4], [8, 13.3, 18, 18.5, 4]]
for x, z in ((9.4, 6.5), (16.6, 6.5)): pon('round_wooden_table_01', x, AB, z, 0, .7, True, 1500); [pon('plastic_monobloc_chair_01', x + math.cos(a) * .75, AB, z + math.sin(a) * .62, PI / 2 - a + PI, 1, meta=1800) for a in (.3, 2.6)]
pon('propane_tank', 7.5, .02, 9.4, 0, 1, True, 1500)
# --- Paquetería Rápido
f = Fren(-8, 8.5, 'N'); f.muro(W, H, [(1, 1.0, 6.4, 3.1), (7.3, .12, 9.1, 2.9)], 'pared', '#e8b73a'); f.vano(1, 1, 6.4, 3.1, .25, 'pared', '#f4ead2'); f.vano(7.3, .12, 9.1, 2.9, .2, 'pared', '#f4ead2'); f.c(7.3, .12, -.24, 9.1, 2.9, -.18, 'cortina'); f.c(0, 0, 0, 7.2, .7, .03, 'pared', '#2a3d5c'); f.c(9.2, 0, 0, W, .7, .03, 'pared', '#2a3d5c'); f.c(.8, .95, -.6, 6.6, 1.03, .25, 'tabla'); f.c(0, H, -.2, W, H + .5, 0, 'pared', '#e8b73a'); f.c(-.03, H + .5, -.23, W + .03, H + .57, .04, 'pintura', '#efe6d2')
ZB = 15.6; caja(-18, 0, 8.75, -8, .06, ZB, 'concreto', '#c9c6bf', sin='B'); PISO.append([-18, 8.75, -8, ZB, .06]); b = Fren(-8, ZB, 'N'); AN_ = [(.75, 0, 3.05, 2.5), (3.85, 0, 6.15, 2.5), (6.95, 0, 9.25, 2.5)]; b.muro(10, 3.4, AN_, 'pared', '#e9e2d0'); caja(-18, 0, 8.75, -17.85, 3.4, ZB, 'pared', '#e9e2d0'); caja(-8.15, 0, 8.75, -8, 3.4, ZB, 'pared', '#e9e2d0'); techo(-18, 8.5, -8, ZB, 3.4, 'yeso'); caja(-18, 0, 8.76, -8, H, 18.5, 'pared', '#c89c30', sin='NAS', peso=.3); caja(-18, 0, 18.4, -8, H, 18.5, 'pared', '#c89c30', sin='N', peso=.3)
for k, ((u0, _, u1, h1), c) in enumerate(zip(AN_, ('#c8372d', '#1f7fb0', '#2f9150'))):  # los tres andenes: marco del color de su ruta y la caja de la camioneta adentro
    b.vano(u0, 0, u1, h1, .3, 'pared', '#d8d2c2')
    for a, d in ((u0 - .16, u0), (u1, u1 + .16)): b.c(a, .06, 0, d, h1 + .16, .05, 'pintura', c)
    b.c(u0 - .16, h1, 0, u1 + .16, h1 + .16, .05, 'pintura', c); b.c(u0, h1 - .16, -.24, u1, h1, -.06, 'acero')
    for q in range(6): b.c(u0 + .02 + q * .39, .06, -.02, u0 + .2 + q * .39, .2, .02, 'pintura', '#e9b32c' if q % 2 else '#1c1c1e')
    xa, xb = -8 - u1 + .06, -8 - u0 - .06; z0 = ZB + .32; caja(xa, .28, z0, xb, .34, 18.2, 'acero', '#b9bcc0'); caja(xa - .04, .3, z0, xa, 2.3, 18.2, 'lamina', '#e9ecee'); caja(xb, .3, z0, xb + .04, 2.3, 18.2, 'lamina', '#e9ecee'); caja(xa, .3, 18.2, xb, 2.3, 18.24, 'lamina', '#e9ecee'); techo(xa, z0, xb, 18.2, 2.3, 'lamina', '#dfe3e6')
    for y in (.75, 1.35, 1.95): caja(xa, y, z0, xa + .03, y + .06, 18.2, 'acero'); caja(xb - .03, y, z0, xb, y + .06, 18.2, 'acero')
    caja((xa + xb) / 2 - .5, 2.24, 16.9, (xa + xb) / 2 + .5, 2.29, 17.0, 'blanco'); techo((xa + xb) / 2 - .48, 16.91, (xa + xb) / 2 + .48, 16.99, 2.235, 'e_blanco'); luz((xa + xb) / 2, 2.2, 16.95, 38, (1, .97, .92), tipo='AREA', tam=(.95, .1), dir=(0, -1, 0))
    caja(xa - .06, .02, z0 - .28, xb + .06, .3, z0, 'negro')
# la banda: bastidor de acero, rodillos en las puntas y faldón a rayas
caja(-17.7, .72, 11.05, -8.3, .84, 11.15, 'acero'); caja(-17.7, .72, 11.95, -8.3, .84, 12.05, 'acero'); caja(-17.7, .66, 11.15, -8.3, .72, 11.95, 'negro'); COL.append([-17.8, 11, -8.2, 12.1, 1])
for x in np.arange(-17.5, -8.2, 1.52): [caja(x, .06, z, x + .07, .72, z + .07, 'acero') for z in (11.07, 11.96)]
for k in range(47): caja(-17.7 + k * .2, .73, 11.03, -17.6 + k * .2, .83, 11.05, 'pintura', '#e9b32c' if k % 2 else '#1c1c1e')
for x in (-15.6, -10.4): caja(x - 1.0, 3.3, 12.6, x + 1.0, 3.38, 12.85, 'blanco'); techo(x - .95, 12.62, x + .95, 12.83, 3.295, 'e_blanco'); luz(x, 3.25, 12.7, 130, (1, .95, .88), tipo='AREA', tam=(1.9, .2), dir=(0, -1, 0)); suelo(-18, 8.7, -8, 18.5, H, 'concreto'); caja(-13, 3.3, 10.6, -10, 3.38, 10.85, 'blanco'); techo(-12.95, 10.62, -10.05, 10.83, 3.295, 'e_blanco'); luz(-11.5, 3.25, 10.6, 190, (1, .93, .82), tipo='AREA', tam=(2.8, .2), dir=(0, -1, -.1))
for x, r in ((-17.4, PI / 2), (-8.6, -PI / 2)): pon('steel_frame_shelves_01', x, .06, 13.7, r, .1, meta=2200)
for k in range(26): rg.uniform(0, 8), rg.uniform(11.2, 12.4), rg.uniform(0, 3), rg.uniform(.7, 1.1)
for x, y, z, r, e in ((-17.3, .06, 10.2, .2, 1.1), (-17.25, .43, 10.2, .5, .9), (-8.7, .06, 10.3, .1, 1.1), (-8.75, .06, 9.7, 1.2, .9), (-8.7, .43, 10.25, .4, .8), (-14.55, .06, 15.2, .3, 1), (-11.45, .06, 15.25, 1.4, .95), (-14.5, .42, 15.2, .8, .75)): pon('cardboard_box_01', x, y, z, r, e, meta=500)
pon('hand_truck', -16.9, AB, 7.9, 2.6, 1, meta=2500); [pon('cardboard_box_01', -17.4 + a, AB + y, 7.6, r, 1, meta=500) for a, y, r in ((0, 0, .2), (.5, 0, .4), (.2, .4, .1))]; COL += [[-18, 8.0, -8, 9.15, 4], [-18, 8.5, -8, 18.5, 4]]
# --- Autolavado La Espuma
for x in (23.2, 32, 40.8):
    for z in (-9.2, -16.6): torno(x, .05, z, [(.12, 0), (.1, .06), (.075, .1), (.075, 3.5)], 'acero', n=14); caja(x - .22, .05, z - .22, x + .22, .5, z + .22, 'pared', '#2f7fb5'); COL.append([x - .2, z - .2, x + .2, z + .2, 4])
caja(22.6, 3.5, -17.2, 41.4, 3.72, -8.6, 'lamina', '#dfe9ee'); caja(22.5, 3.4, -8.62, 41.5, 4.35, -8.4, 'pared', '#2f7fb5'); caja(22.5, 3.52, -8.4, 41.5, 3.66, -8.38, 'pintura', '#f4f4ee'); f = Fren(22, -17.4, 'S'); f.muro(20, 3.5, [], 'azulejo', '#ffffff'); f.c(0, 1.2, 0, 20, 1.5, .01, 'pintura', '#2f7fb5'); f.c(0, 1.6, 0, 20, 1.68, .01, 'pintura', '#e2b13c'); caja(22, 0, -20, 42, 3.5, -17.4, 'pared', '#d9d4c6', sin='S', peso=.3); COL.append([22, -20, 42, -17.4, 4])
caja(31.92, .05, -16.5, 32.08, 1.9, -10.4, 'azulejo', '#dfeef6', col=True); caja(21.9, 0, -20, 22.05, 1.7, -8.8, 'pared', '#d9d4c6', col=True); caja(41.95, 0, -20, 42.1, 1.7, -8.8, 'pared', '#d9d4c6', col=True)
for x in (28, 36):
    for z in (-15.4, -11): caja(x - 1.6, 3.4, z - .1, x + 1.6, 3.48, z + .1, 'blanco'); techo(x - 1.55, z - .08, x + 1.55, z + .08, 3.395, 'e_blanco'); luz(x, 3.35, z, 130, (.92, .97, 1), tipo='AREA', tam=(3, .16), dir=(0, -1, 0))
    caja(x - 1.4, .052, -13.7, x + 1.4, .058, -13.3, 'hierro'); pon('garden_hose_wall_mounted_01', x + 2.6, 1.0, -17.3, 0, 1, meta=2500); pon('wooden_bucket_01', x - 2.7, .05, -16.3, 0, 1, meta=1200); pon('plastic_bottle_gallon', x - 2.3, .05, -16.6, 0, 1, meta=900)
pon('WetFloorSign_01', 32, .05, -9.7, .3, 1, meta=800); pon('utility_box_01', 22.6, .05, -15, PI / 2, 1, True, 1500)
# --- Sitio Mirador (taxis)
f = Fren(15.1, -8.5, 'S'); W, H = 6.7, 4.1; V_ = '#2c7d58'; f.muro(W, H, [(.5, 1.0, 3.5, 2.9), (4.1, .12, 6.3, 2.9)], 'pared', V_); f.vano(.5, 1.0, 3.5, 2.9, .25, 'pared', '#f4ead2'); f.vano(4.1, .12, 6.3, 2.9, .2, 'pared', '#f4ead2'); f.c(4.1, 1.75, -.24, 6.3, 2.9, -.18, 'cortina'); f.c(0, .0, 0, 4.0, .8, .03, 'pared', '#f4efdf'); f.c(6.4, 0, 0, W, .8, .03, 'pared', '#f4efdf'); f.c(0, .8, 0, 4.0, .9, .035, 'pintura', '#1b1512'); f.c(.35, .95, -.5, 3.65, 1.03, .22, 'tabla'); f.c(0, H, -.2, W, H + .5, 0, 'pared', V_); f.c(-.03, H + .5, -.23, W + .03, H + .57, .04, 'pintura', '#efe6d2')
f.c(.1, 3.02, 0, 6.6, 3.07, 1.35, 'lamina', '#f0c23a'); [f.c(u - .02, 2.7, .02, u + .02, 3.02, .06, 'hierro') for u in (.3, 3.8, 6.4)]
caja(15.1, 0, -13, 21.8, .06, -8.75, 'mosaico', sin='B'); b = Fren(15.1, -13, 'S'); b.muro(6.7, 3.4, [], 'pared', '#efe5cc'); caja(15.1, 0, -13, 15.25, 3.4, -8.75, 'pared', '#efe5cc'); caja(21.65, 0, -13, 21.8, 3.4, -8.75, 'pared', '#efe5cc'); techo(15.1, -13, 21.8, -8.5, 3.4, 'yeso'); caja(15.1, 0, -20, 21.8, H, -13.1, 'pared', '#23694a', sin='S', peso=.3); suelo(15.1, -20, 21.8, -8.7, H, 'concreto')
caja(17, 3.3, -10.9, 19.6, 3.38, -10.65, 'blanco'); techo(17.05, -10.87, 19.55, -10.68, 3.295, 'e_blanco'); luz(18.3, 3.25, -10.7, 150, (1, .94, .82), tipo='AREA', tam=(2.5, .2), dir=(0, -1, .1)); luz(18.4, 2.95, -7.6, 60, (1, .86, .6), tipo='AREA', tam=(5, .3), dir=(0, -1, 0))
b.c(.6, 1.25, .01, 3.2, 2.75, .05, 'tabla', '#a77a4c'); b.c(3.8, 1.5, .01, 5.6, 2.3, .05, 'tabla', '#7c5533'); [b.c(4.0 + k * .28, 2.0 - .28 * j, .05, 4.05 + k * .28, 2.12 - .28 * j, .08, 'laton') for k in range(6) for j in (0, 1)]; pon('modern_arm_chair_01', 20.4, .06, -12, .4, 1, meta=2200) if os.path.exists(PH + 'm/modern_arm_chair_01') else 0; pon('potted_plant_04', 15.8, .06, -12.4, 0, 3, meta=1500)
pon('painted_wooden_bench', 16.7, AB, -7.9, 0, .8, True, 1800); pon('metal_trash_can', 15.4, AB, -7.7, 0, 1, True, 1200)
# --- Eléctrica Don Volta
f = Fren(-26, -8.5, 'S'); W, H = 10.9, 4.5; f.muro(W, H, [(.7, .12, 10.2, 3.2)], 'pared', '#2f5f9c'); f.vano(.7, .12, 10.2, 3.2, .3, 'pared', '#f0c23a'); f.c(0, 0, 0, .7, 1.0, .035, 'pared', '#f0c23a'); f.c(10.2, 0, 0, W, 1.0, .035, 'pared', '#f0c23a'); f.c(.7, 2.98, -.26, 10.2, 3.2, -.05, 'cortina'); f.c(0, H, -.2, W, H + .5, 0, 'pared', '#2f5f9c'); f.c(-.03, H + .5, -.23, W + .03, H + .57, .04, 'pintura', '#efe6d2')
caja(-26, 0, -12.5, -15.1, AB, -8.5, 'concreto', sin='B'); PISO.append([-26, -12.5, -15.1, -8.5, AB]); b = Fren(-26, -12.5, 'S'); b.muro(10.9, 3.6, [], 'pared', '#dfe3df'); b.c(0, 0, 0, 10.9, 1.05, .02, 'pared', '#8fa9bd'); caja(-26, 0, -12.5, -25.85, 3.6, -8.8, 'pared', '#dfe3df'); caja(-15.25, 0, -12.5, -15.1, 3.6, -8.8, 'pared', '#dfe3df'); techo(-26, -12.5, -15.1, -8.5, 3.6, 'yeso'); caja(-26, 0, -20, -15.1, H, -12.6, 'pared', '#264e80', sin='S', peso=.3); suelo(-26, -20, -15.1, -8.7, H, 'concreto')
for x in (-23.2, -18.6): caja(x - 1.1, 3.4, -10.7, x + 1.1, 3.48, -10.5, 'blanco'); techo(x - 1.05, -10.68, x + 1.05, -10.52, 3.395, 'e_blanco'); luz(x, 3.35, -10.4, 130, (.93, .97, 1), tipo='AREA', tam=(2.1, .2), dir=(0, -1, -.25))
pon('steel_frame_shelves_01', -20.9, AB, -12.2, 0, .1, meta=2200); [pon('cardboard_box_01', -25.2 + rg.uniform(0, .4), AB + .42 * (k // 2), -11.8 + .5 * (k % 2), rg.uniform(0, 3), .8, meta=500) for k in range(4)]; pon('utility_box_01', -15.7, AB, -9.6, -PI / 2, .9, False, 1500); pon('power_box_01', -16.3, 1.5, -12.42, 0, 1.2, meta=900)
def carrete(x, z, r, h, c):
    torno(x, AB, z, [(.001, 0), (r, 0), (r, .06), (.001, .06)], 'tabla', '#c8a070', n=22); torno(x, AB + .06, z, [(r * .74, 0), (r * .74, h)], 'pintura', c, n=22); torno(x, AB + .06 + h, z, [(r, 0), (r, .06), (.08, .06), (.08, .01), (.001, .01)], 'tabla', '#c8a070', n=22)
carrete(-25.1, -9.6, .42, .5, '#b3352c'); carrete(-24.2, -9.3, .34, .4, '#23272b'); carrete(-16.2, -11.4, .36, .42, '#2f7d4a')
for x in (-27.0,): torno(x, 0, -6.0, [(.15, 0), (.1, 7.4), (.001, 7.41)], 'concreto', n=12); torno(x + .42, 5.2, -6.0, [(.001, 0), (.3, 0), (.3, .95), (.26, 1.05), (.001, 1.06)], 'acero', n=20); COL.append([x - .15, -6.15, x + .15, -5.85, 7])
# --- Nevería Copo
f = Fren(28, 8.5, 'N'); W, H = 8, 4.1; RO = '#ef9fb4'; f.muro(W, H, [(.7, 1.0, 7.3, 3.0)], 'pared', RO); f.vano(.7, 1.0, 7.3, 3.0, .25, 'pared', '#fff6e8'); [f.c(u * .5, 0, 0, u * .5 + .25, .92, .03, 'pintura', '#8fd3c4') for u in range(16)]; f.c(.5, .95, -.6, 7.5, 1.02, .25, 'marmol'); f.c(0, H, -.2, W, H + .5, 0, 'pared', RO); f.c(-.03, H + .5, -.23, W + .03, H + .57, .04, 'pintura', '#fff6e8')
for u in range(12): f.c(.25 + u * .625, 3.05, 0, .25 + (u + 1) * .625, 3.1, 1.3, 'lamina', '#f7f2e6' if u % 2 else '#e8728f')
caja(20, 0, 8.75, 28, .06, 13.5, 'mosaico', sin='B'); PISO.append([20, 8.75, 28, 13.5, .06]); b = Fren(28, 13.5, 'N'); b.muro(8, 3.4, [], 'azulejo', '#ffffff'); b.c(0, 1.25, 0, 8, 1.4, .01, 'pintura', '#e8728f'); caja(20, 0, 8.75, 20.15, 3.4, 13.5, 'pared', '#bfe6da'); caja(27.85, 0, 8.75, 28, 3.4, 13.5, 'pared', '#bfe6da'); techo(20, 8.5, 28, 13.5, 3.4, 'yeso'); caja(20, 0, 13.6, 28, H, 18.5, 'pared', '#cf7f95', sin='N', peso=.3); suelo(20, 8.7, 28, 18.5, H, 'concreto')
for x in (22.4, 25.6): caja(x - 1, 3.3, 10.5, x + 1, 3.38, 10.75, 'blanco'); techo(x - .95, 10.52, x + .95, 10.73, 3.295, 'e_blanco'); luz(x, 3.25, 10.5, 115, (1, .95, .9), tipo='AREA', tam=(1.9, .2), dir=(0, -1, -.1))
caja(21, 0, 12.7, 27, .92, 13.4, 'acero'); caja(23.94, 0, 9.2, 24.06, 1.02, 11.6, 'azulejo'); pon('potted_plant_04', 20.7, .06, 12.9, 0, 3, meta=1500)
for x, z in ((21.4, 6.6), (26.6, 6.6)): pon('round_wooden_table_01', x, AB, z, 0, .62, True, 1500); [pon('plastic_monobloc_chair_01', x + math.cos(a) * .7, AB, z + math.sin(a) * .55, PI / 2 - a + PI, 1, meta=1500) for a in (.3, 2.6)]
# --- Carrito de elotes
ex, ez = 5.2, -8.2; caja(ex - .62, .5, ez - .36, ex + .62, 1.0, ez + .36, 'pintura', '#e2b13c'); caja(ex - .66, 1.0, ez - .4, ex + .66, 1.05, ez + .4, 'acero'); caja(ex - .63, .62, ez + .355, ex + .63, .72, ez + .37, 'pintura', '#b3352c'); COL.append([ex - .7, ez - .5, ex + .7, ez + .5, 1.1])
for s in (-1, 1): torno(ex + s * .4, .32, ez + .4, [(.001, -.02), (.2, -.03), (.2, .03), (.001, .02)], 'negro', n=18, eje='z'); tubo([(ex + s * .5, 1.05, ez - .3), (ex + s * .5, 1.35, ez - .55)], .015, 'acero')
torno(ex - .25, 1.05, ez, [(.001, .0), (.2, 0), (.22, .3), (.23, .32), (.19, .31), (.19, .25), (.001, .25)], 'acero', n=26); torno(ex, 1.05, ez, [(.02, 0), (.02, 1.35)], 'acero', n=8); luz(ex, 2.0, ez + .3, 26, (1, .82, .55), .05)
for k in range(8): torno(ex, 2.25, ez, [(1.05, 0), (.55, .28), (.02, .42)], 'pintura', '#f7f2e6' if k % 2 else '#d8472f', n=3, ang=PI / 4, a0=k * PI / 4); torno(ex, 2.249, ez, [(.02, .42), (.55, .28), (1.05, 0)], 'pintura', '#d8c8a8', n=3, ang=PI / 4, a0=k * PI / 4)
for k in range(5): torno(ex - .33 + k * .045, 1.29, ez + (k % 2) * .08, [(.001, 0), (.028, .02), (.03, .12), (.012, .2)], 'pintura', '#f0c94a', n=10)
# --- Malecón, muelle y El Anzuelo
MA = PL['PUEBLO']['malecon']; MX, M0, M1, MU, M2 = MA['x'], MA['z0'], MA['z1'], MA['mu'], MA['z2']
caja(-MX, 0, M0, MX, AB, M1, 'adoquin', sin='B'); PISO.append([-MX, M0, MX, M1, AB]); caja(-90, -2, M1 - .3, 90, AB - .02, M1, 'concreto', sin='NAB', peso=.3); caja(-MX, AB, M1 - .5, MX, AB + .015, M1 - .2, 'granito', peso=.6)
for a, b_ in ((-90, -MX), (MX, 90)): suelo(a, M0, b_, M1, .02, 'concreto', '#e6cf9f')
for s in (-1, 1):
    x0, x1 = sorted((s * 6.5, s * MX)); caja(x0, 0, M0 - .25, x1, 2.7, M0, 'pared', '#e9dcc0'); caja(x0, 0, M0, x1, .8, M0 + .04, 'pared', '#3f8f8c'); caja(x0, 2.7, M0 - .32, x1, 2.78, M0 + .07, 'pintura', '#efe6d2'); COL.append([x0, 54.5, x1, M0 + .02, 4]); X = s * MX; caja(X - .15, 0, M0, X + .15, 1.1, M1, 'pared', '#e9dcc0'); COL.append([X - .2, M0, X + .2, M1, 4])
    n = int((MX - MU) / .42)  # balaustrada
    for k in range(n): torno(s * (MU + .3 + k * .42), AB, M1 - .35, [(.07, 0), (.07, .06), (.04, .12), (.075, .3), (.045, .52), (.07, .58), (.07, .64)], 'yeso', '#fff4e0', n=8)
    x0, x1 = sorted((s * MU, s * MX)); caja(x0, AB + .64, M1 - .47, x1, AB + .78, M1 - .23, 'yeso', '#fff4e0'); COL.append([x0, M1 - .5, x1, M1, 1.0]); caja(s * MU - .2, AB, M1 - .55, s * MU + .2, 1.25, M1 - .15, 'yeso', '#fff4e0'); COL.append([s * MU - .2, M1 - .55, s * MU + .2, M1 - .15, 1.3])
    for z in (59.6, 63.2): farol(s * 15.4, z)
    pon('painted_wooden_bench', s * 5.2, AB, 64.4, PI, 1, True, 1800); pon('planter_box_01', s * 13.4, AB, 57.9, 0, 1.2, True, 1500); palma(s * 16.0, 61.4, rg.uniform(5.6, 6.6))
for x in (-2.7, -.9, .9, 2.7): torno(x, 0, 57.3, [(.11, 0), (.11, .62), (.13, .66), (.12, .74), (.001, .8)], 'hierro', n=14); COL.append([x - .12, 57.18, x + .12, 57.42, .8])
z = M1
while z < M2 - .01: caja(-MU, AB - .07, z + .012, MU, AB, z + .235, 'muelle', tonos('#c6ccc6', rg.uniform(.78, 1.12)), giro=False, sin='B', peso=.8); z += .25
PISO.append([-MU, M1, MU, M2, AB]); caja(-MU + .1, -.12, M1, -MU + .3, AB - .07, M2, 'muelle', '#8a7258', peso=.3); caja(MU - .3, -.12, M1, MU - .1, AB - .07, M2, 'muelle', '#8a7258', peso=.3)
for s in (-1, 1):
    for z in np.arange(M1 + .8, M2 + .1, 3.0): torno(s * (MU + .06), -2.2, z, [(.13, 0), (.12, 3.2), (.13, 3.24), (.001, 3.28)], 'tronco', n=10)
    for y in (.55, 1.02): tubo([(s * MU, y + AB - .03 * math.sin(PI * ((z - M1) % 3) / 3), z) for z in np.arange(M1, M2 - 2.4, .75)], .022, 'muelle', '#e8dcc0', n=6)
    COL.append([s * MU - .1 if s > 0 else -MU - .1, M1, MU + .1 if s > 0 else -MU + .1, M2, 1.0])
COL.append([-MU, M2 - .1, MU, M2 + .1, 1.0])
for s, z in ((1, 72), (-1, 78), (1, 84)): torno(s * (MU - .18), AB, z, [(.05, 0), (.04, 2.5)], 'hierro', n=8); torno(s * (MU - .18), AB + 2.5, z, [(.05, 0), (.13, .08), (.16, .34)], 'e_lampara', n=8); torno(s * (MU - .18), AB + 2.84, z, [(.19, 0), (.06, .14), (.001, .2)], 'hierro', n=8); luz(s * (MU - .3), AB + 2.6, z, 330, (1, .72, .44), .16)
def lancha(x, z, g, col, L=4.2):
    # casco por fuera y por dentro, espejo de popa, piso de tablas arriba del agua (que está en -1), regala y bancas
    c, s_ = math.cos(g), math.sin(g); N_, K_, Y0 = 16, 12, -1.20; w = lambda px, py, pz: (x + px * c - pz * s_, Y0 + py, z + px * s_ + pz * c)
    anc = lambda t: .80 * (min(1, .80 + .55 * t) if t < .4 else max(.02, 1 - ((t - .4) / .6) ** 2.3)); alt = lambda t: .66 + .24 * t ** 2.2; qui = lambda t: .02 + .42 * max(0, t - .55) ** 1.6 / .45 ** 1.6
    pt = lambda t, u, d: (max(.004, anc(t) - d) * (1 if u > 0 else -1) * abs(math.sin(u * PI / 2)) ** .72, qui(t) + d * .8 + (alt(t) - qui(t) - d * .8) * (1 - math.cos(u * PI / 2)) ** .85)
    for d, ti, cara in ((0, col, 1), (.035, '#e9dcc0', -1)):
        V, UV, F = [], [], []
        for i in range(N_ + 1):
            t = i / N_
            for k in range(K_ + 1): u = k / K_ * 2 - 1; pz, py = pt(t, u, d); V.append(w((t - .5) * L, py, pz)); UV.append((t * 3, k / K_ * 1.4))
        for i in range(N_):
            for k in range(K_): a = i * (K_ + 1) + k; q = (a, a + 1, a + K_ + 2, a + K_ + 1); F.append(q[::-1] if cara > 0 else q)
        malla('l', V, F, UV, 'pintura', ti)
        P = [pt(0, k / K_ * 2 - 1, d) for k in range(K_ + 1)]; V = [w(-.5 * L + d, py, pz) for pz, py in P]; malla('lp', V, [tuple(range(K_ + 1)) if cara > 0 else tuple(range(K_ + 1))[::-1]], [(pz, py) for pz, py in P], 'pintura', ti, suave=False)
    for k in range(-3, 4):
        V, UV, F = [], [], []; n = 0
        for i in range(1, N_ - 1):
            t = i / N_; m = max(0, anc(t) - .12) * .86; z0, z1 = max(-m, k * .19 - .088), min(m, k * .19 + .088)
            if z1 - z0 < .03: continue
            V += [w((t - .5) * L, .30, z0), w((t - .5) * L, .30, z1)]; UV += [(t * 4, k * .2), (t * 4, k * .2 + .17)]; n += 1
        F = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)]
        if F: malla('lt', V, F, UV, 'tabla', '#b98a58', suave=False)
    for e in (-1, 1): tubo([w((i / N_ - .5) * L, alt(i / N_) + .012, e * anc(i / N_)) for i in range(N_ + 1)], .028, 'tabla', '#8a5a34', n=8)
    tubo([w(-.5 * L, alt(0) + .012, -anc(0)), w(-.5 * L, alt(0) + .012, anc(0))], .03, 'tabla', '#8a5a34', n=8)
    for t in (.24, .56):
        m = anc(t) - .03; V = [w((t - .5) * L + a, .50 + h, b * m) for h in (0, .035) for a, b in ((-.13, -1), (.13, -1), (.13, 1), (-.13, 1))]; malla('lb', V + V, [(4, 7, 6, 5), (0, 1, 2, 3), (9, 13, 14, 10), (8, 11, 15, 12)], [(0, 0), (.26, 0), (.26, 1.4), (0, 1.4)] * 4, 'tabla', '#a77a4c', suave=False)
lancha(4.0, 75, PI / 2, '#d8472f'); lancha(-4.1, 70.5, -PI / 2, '#e2b13c'); lancha(-8.5, 80, .15, '#3f8f8c')
f = Fren(8, 62, 'S'); W, H = 6, 3.3; AZ = '#4fa9b4'; f.muro(W, H, [(.6, 1.0, 5.4, 2.7)], 'pared', AZ); f.vano(.6, 1.0, 5.4, 2.7, .2, 'pared', '#f4ead2'); f.c(.4, .95, -.45, 5.6, 1.02, .28, 'muelle', '#e2c79c'); f.c(-.05, H, -.1, W + .05, H + .12, .1, 'pared', '#f4ead2'); f.c(.1, 2.82, 0, 5.9, 2.87, 1.2, 'lamina', '#f0c23a')
caja(8, AB, 58.6, 14, AB + .04, 61.9, 'muelle', '#c9a87c', sin='B'); b = Fren(8, 58.7, 'S'); b.muro(6, 3.2, [], 'pared', '#e6efe8'); caja(8, 0, 58.6, 8.1, H, 62, 'pared', AZ); caja(13.9, 0, 58.6, 14, H, 62, 'pared', AZ); caja(8, 0, 58.5, 14, H, 58.6, 'pared', AZ, sin='S'); techo(8, 58.6, 14, 62, 3.2, 'yeso', '#ffffff'); suelo(7.8, 58.4, 14.2, 62.1, H + .12, 'lamina', '#9fb0b0'); COL.append([8, 58.5, 14, 62.3, 4]); luz(11, 3.0, 60.4, 170, (1, .84, .6), tipo='AREA', tam=(3, .4), dir=(0, -1, .1)); caja(9.6, 3.1, 60.2, 12.4, 3.16, 60.5, 'blanco'); techo(9.65, 60.25, 12.35, 60.45, 3.09, 'e_calido')
[pon('plastic_crate_01', x, y, z, r_, 1, meta=900) for x, y, z, r_ in ((8.7, AB, 59.3, .1), (8.75, AB + .32, 59.3, .3), (13.3, AB, 59.4, 0), (14.5, AB, 61.4, .4), (14.6, AB, 60.7, .1))]; pon('wooden_bucket_01', 7.6, AB, 62.3, 0, 1, meta=1000); pon('steel_frame_shelves_01', 11, AB, 59.1, 0, .1, meta=2000)
for k in range(5): tubo([(8.9 + k * .12, AB, 58.95), (8.95 + k * .16, 2.7, 58.85)], .012, 'tabla', '#c8a070', n=5)
luz(11, 2.7, 62.9, 60, (1, .84, .6), tipo='AREA', tam=(5, .3), dir=(0, -1, 0)); luz(-6, 3.2, 61.5, 60, (1, .8, .55), .2)
for s in (-1, 1): farol(s * 7.3, 64.7)
# faro al fondo de la bahía
torno(46, -2.4, 92, [(7, 0), (5.4, 1.6), (3.2, 2.6), (.001, 2.8)], 'concreto', '#8a8078', n=12)
for k in range(5): torno(46, .3 + k * 2.4, 92, [(1.75 - k * .14, 0), (1.61 - k * .14, 2.4)], 'yeso', '#c9402f' if k % 2 else '#f6efe0', n=20)
torno(46, 12.3, 92, [(1.35, 0), (1.35, .15), (.001, .15)], 'hierro', n=20); torno(46, 12.45, 92, [(.7, 0), (.7, 1.2)], 'e_lampara', n=14); torno(46, 13.65, 92, [(.95, 0), (.5, .5), (.001, .8)], 'hierro', n=14)
# telescopios del malecón
for x in (-10.6, 10.6):
    torno(x, AB, 64.75, [(.001, 0), (.2, 0), (.2, .03), (.06, .07), (.045, .12), (.04, 1.12), (.07, 1.16), (.07, 1.22), (.001, 1.24)], 'pintura', '#1f4d63', n=20); COL.append([x - .14, 64.6, x + .14, 64.9, 1.4])
    tubo([(x, 1.52, 64.35), (x, 1.56, 65.0)], .062, 'laton', n=16); tubo([(x, 1.555, 64.98), (x, 1.575, 65.28)], .078, 'laton', n=18); tubo([(x, 1.51, 64.24), (x, 1.52, 64.36)], .034, 'negro', n=14); caja(x - .03, 1.34, 64.68, x + .03, 1.5, 64.82, 'laton')
# puesto de hot dogs, entre las dos palmeras del casino
hx, hz = -9.5, -7.55; RJ_, CM = '#b3261c', '#f6ead0'; caja(hx - 1.2, .46, hz - .4, hx + 1.2, 1.0, hz + .4, 'pintura', RJ_); caja(hx - 1.24, .40, hz - .43, hx + 1.24, .46, hz + .43, 'acero'); caja(hx - 1.26, 1.0, hz - .46, hx + 1.26, 1.05, hz + .5, 'acero'); COL.append([hx - 1.3, hz - .5, hx + 1.3, hz + .52, 1.1]); COL.append([hx - .25, -8.85, hx + .25, -8.4, 1.5])
for s in (-1, 1):
    caja(hx + s * 1.2, .52, hz - .34, hx + s * 1.212, .94, hz + .34, 'pintura', CM)
    for q in (-1, 1): torno(hx + s * .78, AB + .24, hz + q * .37, [(.001, -.035), (.07, -.035), (.08, -.02), (.19, -.02), (.24, -.035), (.245, .0), (.24, .035), (.19, .02), (.08, .02), (.07, .035), (.001, .035)], 'negro', n=26, eje='z'); torno(hx + s * .78, AB + .24, hz + q * .41, [(.001, .02), (.09, .015), (.1, -.01)][::q], 'pintura', CM, n=20, eje='z')
    tubo([(hx + s * 1.18, 1.05, hz - .4), (hx + s * 1.18, 2.62, hz - .4)], .018, 'acero'); tubo([(hx + s * 1.18, 1.05, hz + .42), (hx + s * 1.18, 2.5, hz + .42)], .018, 'acero')
    tubo([(hx + s * 1.18, 2.36, hz + .42), (hx + s * 1.18, 2.42, hz + .74)], .012, 'acero')
n_ = 12  # toldo a rayas, con su caída al frente y ondas
for i in range(n_):
    a, b = hx - 1.5 + i * 3 / n_, hx - 1.5 + (i + 1) * 3 / n_; c = RJ_ if i % 2 else CM; V = [(a, 2.78, hz - .62), (b, 2.78, hz - .62), (b, 2.50, hz + .80), (a, 2.50, hz + .80)]; uv = [(0, 1), (1, 1), (1, 0), (0, 0)]
    malla('toldo', V, [(3, 2, 1, 0)], uv, 'pintura', c, suave=False); malla('toldo', [(v[0], v[1] - .012, v[2]) for v in V], [(0, 1, 2, 3)], uv, 'pintura', tonos(c, .8), suave=False)
    for (z0, y0, g_) in ((hz + .80, 2.50, 1), (hz - .62, 2.78, -1)):
        m_ = 6; W_ = [(a + (b - a) * t / m_, y0 - .13 - .06 * math.sin(PI * t / m_), z0 + .004 * g_) for t in range(m_ + 1)]; V = [(a, y0, z0), (b, y0, z0)] + W_[::-1]; f_ = tuple(range(len(V))); malla('toldo', V, [f_[::-1] if g_ > 0 else f_], [(0, 0)] * len(V), 'pintura', c, suave=False); malla('toldo', [(v[0], v[1], v[2] - .01 * g_) for v in V], [f_ if g_ > 0 else f_[::-1]], [(0, 0)] * len(V), 'pintura', tonos(c, .8), suave=False)
tubo([(hx - 1.4 + k * .1, 2.33 - .05 * abs(math.sin(k * PI / 7)), hz + .7) for k in range(29)], .006, 'negro', n=5); [esfera(hx - 1.4 + k * .4, 2.27, hz + .7, .038, 'e_lampara', n=10) for k in range(8)]; luz(hx, 2.12, hz + .35, 62, (1, .8, .52), .08); luz(hx, 2.2, hz - .3, 26, (1, .82, .58), .08)
# plancha con salchichas y cebolla
caja(hx - 1.1, 1.05, hz - .36, hx - .28, 1.12, hz + .26, 'acero'); caja(hx - 1.07, 1.12, hz - .33, hx - .31, 1.128, hz + .23, 'negro'); [tubo([(hx + .35 * s - .69, 1.13, hz - .37), (hx + .35 * s - .69, 1.13, hz - .41)], .02, 'negro', n=10) for s in (-1, 0, 1)]
def salchicha(x, y, z, c='#a8402a', L=.16, r=.0165): tubo([(x - L / 2 + L * t / 8, y + .004 * math.sin(PI * t / 8), z) for t in range(9)], [r * (.35 if t in (0, 8) else .85 if t in (1, 7) else 1) for t in range(9)], 'pintura', c, n=12)
for r_ in range(6):
    for c_ in range(3): salchicha(hx - .95 + c_ * .2, 1.146, hz - .27 + r_ * .062, ('#a8402a', '#96341f', '#b5502f')[(r_ + c_) % 3])
for r_ in range(4):  # con tocino
    x_, z_ = hx - .95 + r_ * .19, hz + .15; salchicha(x_, 1.15, z_, '#9a3a24'); [torno(x_ - .06 + q * .03, 1.15, z_, [(.0172, -.009), (.0195, 0), (.0172, .009)], 'pintura', '#d98a6a' if q % 2 else '#8f2f22', n=12, eje='x') for q in range(5)]
[esfera(hx - .42 + rg.uniform(-.07, .07), 1.133, hz - .2 + rg.uniform(-.06, .26), .012, 'pintura', '#f0dfb4', n=6) for _ in range(22)]
# vitrina de pan
caja(hx + .30, 1.05, hz - .30, hx + 1.12, 1.07, hz + .16, 'tabla', '#c8a070')
for (x_, z_) in ((hx + .31, hz - .29), (hx + 1.11, hz - .29), (hx + .31, hz + .15), (hx + 1.11, hz + .15)): tubo([(x_, 1.05, z_), (x_, 1.42, z_)], .008, 'acero', n=6)
caja(hx + .29, 1.42, hz - .31, hx + 1.13, 1.44, hz + .17, 'acero'); caja(hx + .30, 1.07, hz + .15, hx + 1.12, 1.10, hz + .16, 'acero')
def pan(x, y, z, L=.15): [tubo([(x - L / 2 + L * t / 6, y, z + s * .02) for t in range(7)], [.026 * (.45 if t in (0, 6) else .9 if t in (1, 5) else 1) for t in range(7)], 'pintura', c, n=12) for s, c in ((-1, '#d49a55'), (1, '#dba765'))]
for y_ in range(3):
    for c_ in range(4): [pan(hx + .43 + c_ * .185, 1.098 + y_ * .05, hz - .2 + r_ * .115 + .02 * (y_ % 2)) for r_ in range(3 - y_ // 2)]
# frascos y verdura, al frente
for x_, c in ((-.14, '#c8281c'), (-.04, '#f0b91a'), (.06, '#f7efdc'), (.16, '#5f7f2c')): torno(hx + x_, 1.05, hz + .34, [(.001, 0), (.034, 0), (.036, .02), (.036, .13), (.02, .155), (.012, .165), (.005, .215), (.001, .215)], 'pintura', c, n=16)
for k_, c in enumerate(('#f3eee0', '#c4341f', '#5d9238', '#e8b53a')):
    x_ = hx - .17 + k_ * .125; torno(x_, 1.05, hz + .12, [(.001, 0), (.05, 0), (.056, .07), (.052, .07), (.047, .05), (.001, .05)], 'acero', n=18); [esfera(x_ + rg.uniform(-.03, .03), 1.105, hz + .12 + rg.uniform(-.03, .03), .012, 'pintura', c, n=6) for _ in range(9)]
# tres dogos servidos
caja(hx + .42, 1.05, hz + .24, hx + 1.12, 1.062, hz + .44, 'tabla', '#8a5a34')
for k_ in range(3): x_ = hx + .55 + k_ * .22; pan(x_, 1.09, hz + .34, .15); salchicha(x_, 1.112, hz + .34, L=.18); tubo([(x_ - .07 + q * .01, 1.13, hz + .34 + (.009 if q % 2 else -.009)) for q in range(15)], .0036, 'pintura', '#f2bd1d', n=6)
# hielera con refrescos genéricos y bote de servilletas
caja(hx + 1.42, AB, hz - .28, hx + 1.92, AB + .44, hz + .1, 'pintura', '#2f6a86', col=True); caja(hx + 1.40, AB + .44, hz - .30, hx + 1.94, AB + .50, hz + .12, 'pintura', '#f3efe4'); caja(hx + 1.6, AB + .5, hz - .11, hx + 1.74, AB + .53, hz - .07, 'pintura', '#2f6a86')
# --- vida de la calle
[pon('covered_car', x, 0, z, PI / 2 + r, 1, True, 6000) for x, z, r in ((-36, 3.7, 0), (37, 3.7, PI))]; [pon('metal_trash_can', x, AB, z, 0, 1, True, 1500) for x, z in ((-22, 7.9), (-14, -8), (5.9, 16.5))]; pon('fire_hydrant', 7.6, AB, 5.5, 0, 1, True, 2500); pon('fire_hydrant', -34, AB, -5.5, 0, 1, True, 2500)
[pon('painted_wooden_bench', x, AB, z, r, 1, True, 1800) for x, z, r in ((-9.5, -9.6, 0), (9.5, -9.6, 0), (-5.9, 31, PI / 2), (5.9, 43, -PI / 2), (5.9, 34, -PI / 2), (-5.9, 48.5, PI / 2))]; [pon('planter_box_01', x, AB, -13.4, 0, 1.2, True, 1800) for x in (-13.6, 13.6, -5.7, 5.7)]; [pon('shrub_02', x, AB + .3, -13.4, x, .8, meta=3500) for x in (-13.6, 13.6, -5.7, 5.7)]; [pon('trashbag', x, AB, 8, x, 1, meta=800) for x in (-21.1, 28.9)]
for s in (-1,): [pon('concrete_road_barrier', s * 59.4, 0, z, PI / 2, 1, meta=900) for z in (-4, -2, 0, 2, 4)]
# postes y cables
PO = [(-55, 5.5), (-40.5, 5.5), (-24.5, 5.5), (29.2, 5.5), (43, 5.5), (56, 5.5)]
for x, z in PO: torno(x, 0, z, [(.15, 0), (.1, 8.2), (.001, 8.21)], 'concreto', n=12); caja(x - .05, 7.6, z - .8, x + .05, 7.72, z + .8, 'tabla'); COL.append([x - .15, z - .15, x + .15, z + .15, 8])
for (a, z), (b, _) in list(zip(PO, PO[1:])):
    for dz in (-.7, 0, .7): tubo([(a + (b - a) * t / 14, 7.75 - (abs(b - a) * .028) * 4 * (t / 14) * (1 - t / 14), z + dz) for t in range(15)], .014, 'negro', n=4)
COL += [[-62, -9, -59.2, 9, 4], [15, -20, 22, -8.45, 4], [-26, -20, -15, -8.45, 4], [20, 8.2, 28, 18.5, 4], [42, -20, 43, -8.6, 4], [-20.2, 8.6, -18, 20, 4], [18, 8.6, 20.2, 20, 4], [-8, 18.4, -6.5, 20.5, 4], [6.5, 18.4, 8, 20.5, 4], [-8.1, 8.6, -6.5, 19, 4], [6.5, 8.6, 8.1, 19, 4], [58.5, -20, 62, -8.4, 4], [-61, -20, -59.5, -8.4, 4], [-61, 8.4, -53, 20, 4], [53.5, 8.4, 62, 20, 4]]
EXTRA = dict(focos=[[round(float(v), 2) for v in p] for p in FOCOS], numeros=[[round(float(v), 3) for v in p] for p in NUMS], faroles=FAR, sillas=[[round(float(v), 3) for v in p] for p in SILLAS])
# cielo al anochecer
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; e = t.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(os.path.abspath(PH + 'c/qwantani_dusk_2_puresky.hdr')); t.links.new(e.outputs[0], t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value = .17
REJ = (-62, -21, 62, 87)
