# Puerto Escaso: calle principal (x), avenida al sur (z), casino al fondo de la avenida
AB = .13; tonos = lambda h, k: '#%02x%02x%02x' % tuple(int(max(0, min(255, int(h[i:i + 2], 16) * k))) for i in (1, 3, 5))
suelo(-60, -5, 60, 5, 0, 'asfalto'); suelo(-3.6, 5, 3.6, 58, 0, 'asfalto')
for a, b in ((-60, -90), (60, 90)): suelo(min(a, b), -5, max(a, b), 5, 0, 'asfalto')
suelo(-3.6, 58, 3.6, 80, 0, 'asfalto')
def acera(x0, z0, x1, z1, m='banqueta'): caja(x0, 0, z0, x1, AB, z1, m, sin='B'); PISO.append([x0, z0, x1, z1, AB])
acera(-60, -8.5, -15, -5); acera(15, -8.5, 22, -5); acera(42, -8.5, 60, -5); acera(-60, 5, -3.6, 8.5); acera(3.6, 5, 60, 8.5); acera(-6.5, 8.5, -3.6, 58); acera(3.6, 8.5, 6.5, 58)
caja(-15, 0, -14, 15, AB, -5, 'adoquin', sin='B'); PISO.append([-15, -14, 15, -5, AB]); caja(22, 0, -20, 42, .05, -5, 'concreto', sin='B'); PISO.append([22, -20, 42, -5, .05])
for x0, x1, z in ((-60, -15, -5), (15, 22, -5), (42, 60, -5), (-60, -3.6, 5), (3.6, 60, 5), (-15, 15, -5)): s = .16 if z < 0 else -.16; caja(x0, AB, z - s, x1, AB + .015, z, 'granito', peso=.6)
# rayas
for x in range(-88, 88, 5): (caja(x, 0, -.07, x + 2.6, .004, .07, 'pintura', '#d8b24a', sin='B') if not -6 < x < 5 else 0)
for z in range(14, 78, 5): caja(-.06, 0, z, .06, .004, z + 2.4, 'pintura', '#d9d6cc', sin='B')
for i in range(9): caja(-3.4 + i * .8, 0, 5.6, -3.0 + i * .8, .004, 8.2, 'pintura', '#d9d6cc', sin='B')
for i in range(12): caja(-3.8 + i * .7, 0, -4.7, -3.45 + i * .7, .004, 4.7, 'pintura', '#c9c5ba', sin='B') if i % 2 == 0 else 0
for x0, z0, x1, z1 in ((-90, -40, -60, -5), (60, -40, 90, -5), (-90, 5, -60, 60), (60, 5, 90, 60), (-60, -40, 60, -20), (-60, 58, -3.6, 80), (3.6, 58, 60, 80), (-60, 18.5, -16.5, 58), (16.5, 18.5, 60, 58), (15, -20, 22, -8.5), (-18, -20, -15, -8.5), (42, -20, 43, -8.5)): suelo(x0, z0, x1, z1, .01, 'pasto')
suelo(-8, 8.5, -6.5, 20.5, .02, 'concreto'); suelo(6.5, 8.5, 8, 20.5, .02, 'concreto'); suelo(-20, 8.5, -18, 18.5, .02, 'pasto'); suelo(18, 8.5, 20, 18.5, .02, 'pasto')
# --- faroles
FAR = [(x, -6) for x in (-52, -39, -26, 18.5, 49)] + [(x, 6) for x in (-46, -33, -20, -6.2, 6.2, 20, 33, 46)] + [(s * 4.4, z) for z in (17, 29, 41, 53) for s in ((-1) ** int(z // 12),)]
def farol(x, z):
    torno(x, AB, z, [(.16, 0), (.16, .12), (.1, .2), (.08, .7), (.055, .8), (.045, 3.3), (.07, 3.36), (.05, 3.42)], 'hierro', n=14); torno(x, AB + 3.42, z, [(.06, 0), (.15, .1), (.19, .42)], 'e_lampara', n=8); torno(x, AB + 3.84, z, [(.23, 0), (.2, .06), (.07, .18), (.03, .3), (.001, .34)], 'hierro', n=8); luz(x, AB + 3.6, z, 330, (1, .7, .42), .2); COL.append([x - .12, z - .12, x + .12, z + .12, 4])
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
for i, (x, z, W, d, pisos, col, num, _) in enumerate(PL['CASAS']):
    f = Fren(x, z, d); H = 3.7 + (pisos - 1) * 3.1; PR = 10; du = W * .24; van = [(du - .55, .12, du + .55, 2.45)]; v0 = W * .52; v1 = min(W - .7, v0 + 1.9 if W > 8 else v0 + 1.6); van.append((v0, 1.0, v1, 2.45)); alt = []
    if pisos > 1:
        if i % 2: alt = [(du - .5, 3.95, du + .5, 6.0), (v0, 4.5, v1, 5.9)]
        else: alt = [(du - .55, 4.5, du + .55, 5.9), (v0, 4.5, v1, 5.9)]
    f.muro(W, H, van + alt, 'pared', col); zc = tonos(col, .55)
    for a, b in ((0, du - .69), (du + .69, W)): f.c(a, 0, 0, b, .85, .035, 'pared', zc)
    puerta(f, du - .55, du + .55, 2.45, TP[i % 5], .12); f.c(du - .75, 0, 0, du + .75, .12, .35, 'granito'); lz = rg.random(4) < .62; ventana(f, v0, 1.0, v1, 2.45, lz[0], True)
    for q, a in enumerate(alt):
        ventana(f, *a, lz[1 + q], False)
        if a[1] < 4.2:
            f.c(a[0] - .4, 3.82, 0, a[2] + .4, 3.95, .8, 'pintura', '#e9dfca')
            for k in range(14): u = a[0] - .36 + k * (a[2] - a[0] + .72) / 13; f.c(u - .01, 3.95, .74, u + .01, 4.85, .76, 'hierro', peso=.5)
            f.c(a[0] - .4, 4.85, .72, a[2] + .4, 4.89, .78, 'hierro', peso=.5)
            for u in (a[0] - .38, a[2] + .38): f.c(u - .012, 4.85, 0, u + .012, 4.89, .76, 'hierro', peso=.5); [f.c(u - .01, 3.95, n - .01, u + .01, 4.85, n + .01, 'hierro', peso=.5) for n in (.15, .35, .55)]
    # remate: teja o pretil
    if i % 3 == 0:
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
def palma(x, z, h, y=AB):
    a = rg.uniform(0, 6.28); P = [(x + math.cos(a) * .5 * (t / 8) ** 2, y + h * t / 8, z + math.sin(a) * .5 * (t / 8) ** 2) for t in range(9)]; tubo(P, [.2 - .085 * t / 8 + .05 * (t == 0) for t in range(9)], 'tronco', n=10); cx, cy, cz = P[-1]; COL.append([x - .2, z - .2, x + .2, z + .2, 6])
    for k in range(22):
        g = k * 2.4 + rg.uniform(-.2, .2); e = .95 - k / 22 * 1.5; L = rg.uniform(2.3, 2.9); V, U, F = [], [], []; dx, dz = math.cos(g), math.sin(g); px, py, pz = cx, cy, cz; an = e
        for i in range(9):
            t = i / 8; w = .42 * (1 - .3 * t)
            for s in (-1, 0, 1): V.append((px - dz * w * s, py - abs(s) * w * .45, pz + dx * w * s)); U.append((t, .5 + s * .5))
            px += dx * math.cos(an) * L / 8; pz += dz * math.cos(an) * L / 8; py += math.sin(an) * L / 8; an -= .2 + .06 * i / 4
        for i in range(8):
            for s in (0, 1): q = i * 3 + s; F.append((q, q + 1, q + 4, q + 3))
        malla('p', V, F, U, 'palmera')
def arbol(x, z, h=4.6, y=AB):
    P = [(x + .12 * math.sin(t), y + h * .5 * t / 5, z + .1 * math.cos(t * 1.3)) for t in range(6)]; tubo(P, [.17, .13, .12, .11, .1, .09], 'tronco', n=9); cx, cy, cz = P[-1]; COL.append([x - .18, z - .18, x + .18, z + .18, 3]); N_ = 95; V, U, F = [], [], []
    for k in range(5): g = k * 1.26 + x; tubo([(cx, cy - .3, cz), (cx + math.cos(g) * .6, cy + .5, cz + math.sin(g) * .6), (cx + math.cos(g) * 1.1, cy + 1.2, cz + math.sin(g) * 1.1)], [.06, .04, .02], 'tronco', n=6)
    for k in range(N_):
        v = rg.normal(size=3); v /= np.linalg.norm(v); r = rg.uniform(.6, 1); c = np.array((cx, cy + 1.1, cz)) + v * np.array((1.65, 1.25, 1.65)) * r; n = v + rg.normal(size=3) * .35; n /= np.linalg.norm(n); a = np.cross(n, (0, 1, .1)); a /= np.linalg.norm(a); b = np.cross(n, a); s = rg.uniform(.45, .7); q = len(V); V += [c - a * s - b * s, c + a * s - b * s, c + a * s + b * s, c - a * s + b * s]; U += [(0, 0), (1, 0), (1, 1), (0, 1)]; F.append((q, q + 1, q + 2, q + 3))
    malla('h', V, F, U, 'copa')
for x in (-12, -7, 7, 12): palma(x, -7.2, rg.uniform(5.6, 6.8)); caja(x - .55, AB, -7.75, x + .55, AB + .3, -6.65, 'granito')
for x, z in ((-49, 6.1), (-29, -6.1), (27, 6.1), (52, -6.1), (-42, -6.1), (40, 6.1)): arbol(x, z)
for z in (23, 35, 47): arbol(-4.7 if z != 35 else 4.7, z)
for x, z in ((-70, 9), (-68, -10), (-78, -12), (-80, 14), (70, 10), (68, -11), (79, -9), (82, 12), (-9, 66), (10, 65), (-15, 72), (16, 74), (18.5, -13), (-16.4, -13), (19, -17), (0, 86), (-7, 84), (8, 85)): arbol(x, z, rg.uniform(5, 7.5), 0)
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
caja(-18, 0, 8.75, -8, .06, 13.5, 'concreto', sin='B'); b = Fren(-8, 13.5, 'N'); b.muro(10, 3.4, [], 'pared', '#e9e2d0'); caja(-18, 0, 8.75, -17.85, 3.4, 13.5, 'pared', '#e9e2d0'); caja(-8.15, 0, 8.75, -8, 3.4, 13.5, 'pared', '#e9e2d0'); techo(-18, 8.5, -8, 13.5, 3.4, 'yeso'); caja(-18, 0, 13.6, -8, H, 18.5, 'pared', '#c89c30', sin='N', peso=.3); suelo(-18, 8.7, -8, 18.5, H, 'concreto'); caja(-13, 3.3, 10.6, -10, 3.38, 10.85, 'blanco'); techo(-12.95, 10.62, -10.05, 10.83, 3.295, 'e_blanco'); luz(-11.5, 3.25, 10.6, 190, (1, .93, .82), tipo='AREA', tam=(2.8, .2), dir=(0, -1, -.1))
for x in (-15.2, -13, -10.8, -9):
    pon('steel_frame_shelves_01', x, .06, 13.1, 0, .1, meta=2200)
for k in range(26): pon('cardboard_box_01', -16.6 + rg.uniform(0, 8), .06 + [0, .42][k % 2] * (k % 3 > 0), rg.uniform(11.2, 12.4), rg.uniform(0, 3), rg.uniform(.7, 1.1), meta=500)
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
# --- vida de la calle
[pon('covered_car', x, 0, z, PI / 2 + r, 1, True, 6000) for x, z, r in ((-36, 3.7, 0), (37, 3.7, PI))]; [pon('metal_trash_can', x, AB, z, 0, 1, True, 1500) for x, z in ((-22, 7.9), (22, 7.9), (-14, -8), (5.9, 16.5))]; pon('fire_hydrant', 7.6, AB, 5.5, 0, 1, True, 2500); pon('fire_hydrant', -34, AB, -5.5, 0, 1, True, 2500)
[pon('painted_wooden_bench', x, AB, z, r, 1, True, 1800) for x, z, r in ((-9.5, -9.6, 0), (9.5, -9.6, 0), (-5.9, 31, PI / 2), (5.9, 43, -PI / 2))]; [pon('planter_box_01', x, AB, -13.4, 0, 1.2, True, 1800) for x in (-13.6, 13.6, -5.7, 5.7)]; [pon('shrub_02', x, AB + .3, -13.4, x, .8, meta=3500) for x in (-13.6, 13.6, -5.7, 5.7)]; [pon('trashbag', x, AB, 8, x, 1, meta=800) for x in (-21.1, 21)]
for s in (-1, 1): [pon('concrete_road_barrier', s * 59.4, 0, z, PI / 2, 1, meta=900) for z in (-4, -2, 0, 2, 4)]
[pon('concrete_road_barrier', x, 0, 57.4, 0, 1, meta=900) for x in (-2.4, 0, 2.4)]
# postes y cables
PO = [(-55, 5.5), (-40.5, 5.5), (-24.5, 5.5), (24.5, 5.5), (43, 5.5), (56, 5.5)]
for x, z in PO: torno(x, 0, z, [(.15, 0), (.1, 8.2), (.001, 8.21)], 'concreto', n=12); caja(x - .05, 7.6, z - .8, x + .05, 7.72, z + .8, 'tabla'); COL.append([x - .15, z - .15, x + .15, z + .15, 8])
for (a, z), (b, _) in list(zip(PO, PO[1:])):
    for dz in (-.7, 0, .7): tubo([(a + (b - a) * t / 14, 7.75 - (abs(b - a) * .028) * 4 * (t / 14) * (1 - t / 14), z + dz) for t in range(15)], .014, 'negro', n=4)
COL += [[-62, -9, -59.2, 9, 4], [59.2, -9, 62, 9, 4], [-7, 57, 7, 60, 4], [15, -20, 22, -8.6, 4], [-18.2, -20, -15, -8.6, 4], [42, -20, 43, -8.6, 4], [-20.2, 8.6, -18, 20, 4], [18, 8.6, 20.2, 20, 4], [-8, 18.4, -6.5, 20.5, 4], [6.5, 18.4, 8, 20.5, 4], [-8.1, 8.6, -6.5, 19, 4], [6.5, 8.6, 8.1, 19, 4], [58.5, -20, 62, -8.4, 4], [-61, -20, -59.5, -8.4, 4], [-61, 8.4, -53, 20, 4], [53.5, 8.4, 62, 20, 4]]
EXTRA = dict(focos=[[round(float(v), 2) for v in p] for p in FOCOS], numeros=[[round(float(v), 3) for v in p] for p in NUMS], faroles=FAR)
# cielo al anochecer
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; e = t.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(os.path.abspath(PH + 'c/qwantani_dusk_2_puresky.hdr')); t.links.new(e.outputs[0], t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value = .17
