# Banco Mirador: pórtico de columnas sobre la Calle Mirador, vestíbulo de mármol, ventanillas, escritorio de crédito y la bóveda al fondo
AB = .13; tonos = lambda h, k: '#%02x%02x%02x' % tuple(int(max(0, min(255, int(h[i:i + 2], 16) * k))) for i in (1, 3, 5))
BK = PL['BANCO']; X0, Z0, X1, Z1 = BK['x0'], BK['z0'], BK['x1'], BK['z1']; CX = (X0 + X1) / 2; FL = BK['y']; SILLAS = []
PIE, CLA, INT, BRO = '#efe5d0', '#fbf3e2', '#f3e8d2', '#8a6a38'; ZF, ZB = 11.3, 20.2; HI, HC = 6.15, 5.55  # muro del frente, muro de la bóveda; alto del techo de adentro, alto de las columnas
# ---------- basamento y pisos ----------
caja(X0 - .35, 0, Z0, X1 + .35, .28, Z0 + .42, 'marmolB', '#d2c6b0', sin='BS'); caja(X0 - .35, 0, Z0 + .42, X1 + .35, FL, ZF, 'marmolB', '#d2c6b0', sin='BS'); PISO.append([X0 - .35, Z0, X1 + .35, Z0 + .42, .28]); PISO.append([X0 - .35, Z0 + .42, X1 + .35, Z1, FL])
for x0, x1, z0, z1 in ((X0 - .9, X0 - .35, Z0, Z1 + .5), (X1 + .35, X1 + .95, Z0, Z1 + .5), (X0 - .35, X1 + .35, Z1, Z1 + .5)):
    n = max(1, round((z1 - z0) / 5)); [suelo(x0, z0 + (z1 - z0) * i / n, x1, z0 + (z1 - z0) * (i + 1) / n, .03, 'banqueta') for i in range(n)]
# piso del vestíbulo: mármol claro, cenefa oscura y una estrella al centro
IX0, IX1, IZ0, IZ1 = X0 + .4, X1 - .4, ZF + .4, ZB; N_ = 8; M_ = 5
for i in range(N_):
    for k in range(M_): a, b = IX0 + (IX1 - IX0) * i / N_, IZ0 + (IZ1 - IZ0) * k / M_; suelo(a, b, a + (IX1 - IX0) / N_, b + (IZ1 - IZ0) / M_, FL, 'marmol', '#fff8ec' if (i + k) % 2 else '#f1e4cf')
for a, b, c, d in ((IX0 + .5, IZ0 + .5, IX1 - .5, IZ0 + .68), (IX0 + .5, IZ1 - .68, IX1 - .5, IZ1 - .5), (IX0 + .5, IZ0 + .68, IX0 + .68, IZ1 - .68), (IX1 - .68, IZ0 + .68, IX1 - .5, IZ1 - .68)): suelo(a, b, c, d, FL + .008, 'marmolN')
suelo(CX - 1.5, ZF, CX + 1.5, IZ0, FL, 'marmolN')
SC = (CX, 15.4)
def plano(P, mat, tin, y):
    """Polígono acostado con el centro en la estrella"""
    V = [(SC[0], y, SC[1])] + [(SC[0] + x, y, SC[1] + z) for x, z in P]; malla('s', V, [(0, (k + 1) % len(P) + 1, k + 1) for k in range(len(P))], [(v[0] / 2, v[2] / 2) for v in V], mat, tin, False)
cir = lambda r, n=48: [(math.cos(2 * PI * k / n) * r, math.sin(2 * PI * k / n) * r) for k in range(n)]
plano(cir(1.95), 'laton', '#ffffff', FL + .010); plano(cir(1.9), 'marmolN', '#ffffff', FL + .014); plano(cir(1.62), 'marmol', '#fff8ec', FL + .018)
plano([(math.cos(PI * k / 8 + PI / 8) * (1.55 if k % 2 else .62), math.sin(PI * k / 8 + PI / 8) * (1.55 if k % 2 else .62)) for k in range(16)], 'marmol', '#c98f5c', FL + .022); plano([(math.cos(PI * k / 8) * (.45 if k % 2 else 1.2), math.sin(PI * k / 8) * (.45 if k % 2 else 1.2)) for k in range(16)], 'marmolN', '#ffffff', FL + .026); plano(cir(.3, 24), 'laton', '#ffffff', FL + .03)
# ---------- muros ----------
def muroz(z0, z1, H, van, fuera, dentro, y0=FL, dz=.2):
    """Muro con vanos [x0, y0, x1, y1]: por fuera piedra, por dentro yeso"""
    xs = sorted({X0 + .2, X1 - .2, *[v[0] for v in van], *[v[2] for v in van]})
    for a, b in zip(xs, xs[1:]):
        h = y0
        for v in sorted([v for v in van if v[0] <= a + 1e-6 and v[2] >= b - 1e-6], key=lambda v: v[1]) + [(0, H, 0, H)]:
            if v[1] > h + .001: caja(a, h, z0, b, v[1], z0 + dz, *fuera, sin='S'); caja(a, h, z0 + dz, b, min(v[1], HI), z1, *dentro, sin='N') if h < HI else None
            h = v[3]
PU = (CX - 1.5, FL, CX + 1.5, FL + 3.3); VE = [(CX + s * 4.35 - .95, FL + .9, CX + s * 4.35 + .95, FL + 4.3) for s in (-1, 1)]
muroz(ZF, ZF + .4, HI + .3, [PU] + VE, ('marmolB', PIE), ('pared', INT))
for a, b in ((X0, PU[0]), (PU[2], X1)): COL.append([a, ZF, b, ZF + .4, 7])
for s, x in ((-1, X0), (1, X1)):
    a, b = (x, x + .2) if s < 0 else (x - .2, x); caja(a, 0, ZF + .0, b, HI + .3, Z1, 'marmolB', PIE, sin='B' + ('E' if s < 0 else 'O'), peso=.6); c, d = (b, b + .2) if s < 0 else (a - .2, a); caja(c, FL, ZF + .4, d, HI, ZB, 'pared', INT, sin='BNS' + ('O' if s < 0 else 'E')); COL.append([min(a, c), ZF, max(b, d), Z1, 7])
    for z in np.linspace(ZF + .5, Z1 - .5, 5): q = x - .1 if s < 0 else x; caja(q, .5, z - .3, q + .1, HI + .1, z + .3, 'pared', CLA, sin='B' + ('E' if s < 0 else 'O'))
    q = x - .14 if s < 0 else x; caja(q, 0, ZF, q + .14, .5, Z1, 'marmolB', '#c9bda6', sin='B' + ('E' if s < 0 else 'O'))
caja(X0, 0, Z1 - .2, X1, HI + .3, Z1, 'marmolB', PIE, sin='BN', peso=.5); COL.append([X0, Z1 - .2, X1, Z1, 7])
# marcos de la puerta y las ventanas, con su repisa, y los de adentro
for x0, y0, x1, y1 in [PU] + VE:
    for z, n in ((ZF - .09, ZF), (ZF + .4, ZF + .47)):
        for a, b in ((x0 - .22, x0), (x1, x1 + .22)): caja(a, y0, z, b, y1 + .22, n, 'pared', CLA)
        caja(x0, y1, z, x1, y1 + .22, n, 'pared', CLA); caja(x0 - .34, y1 + .22, z - (.1 if z < ZF else 0), x1 + .34, y1 + .36, n + (.1 if z > ZF else 0), 'pared', CLA)
for x0, y0, x1, y1 in VE:
    caja(x0 - .32, y0 - .14, ZF - .2, x1 + .32, y0, ZF + .5, 'pared', CLA); k = ZF + .2
    for x in np.linspace(x0, x1, 5): caja(x - .025, y0, k - .03, x + .025, y1, k + .03, 'laton', BRO if 0 else '#ffffff', peso=.5)
    for y in np.linspace(y0, y1, 5): caja(x0, y - .022, k - .028, x1, y + .022, k + .028, 'laton', peso=.5)
# ---------- pórtico ----------
def columna(x, z, y0, y1, r):
    """Columna acanalada, con basa y capitel"""
    for a, h in ((1.42, .12), (1.42, 0)): pass
    caja(x - r * 1.45, y0, z - r * 1.45, x + r * 1.45, y0 + .14, z + r * 1.45, 'pared', CLA); torno(x, y0 + .14, z, [(r * 1.38, 0), (r * 1.42, .05), (r * 1.36, .1), (r * 1.14, .13), (r * 1.12, .17), (r * 1.24, .2), (r * 1.24, .25), (r * 1.02, .29)], 'pared', CLA, n=32)
    V, U, F = [], [], []; n = 40; L = [0, .04, .2, .4, .6, .8, .96, 1]; a0, a1 = y0 + .42, y1 - .5
    for i, t in enumerate(L):
        R = r * (1.0 - .14 * t ** 1.6)
        for k in range(n + 1): a = 2 * PI * k / n; q = R * (1 if k % 2 or i in (0, len(L) - 1) else .92); V.append((x + math.cos(a) * q, a0 + (a1 - a0) * t, z + math.sin(a) * q)); U.append((k / n * 2, (a1 - a0) * t / 3))
    for i in range(len(L) - 1):
        for k in range(n): a = i * (n + 1) + k; F.append((a, a + n + 1, a + n + 2, a + 1))
    malla('col', V, F, U, 'pared', CLA); R = r * .86; torno(x, a1, z, [(R, 0), (R * 1.1, .02), (R * 1.1, .07), (R, .09), (R * 1.02, .2), (R * 1.18, .27), (R * 1.42, .33), (R * 1.46, .36)], 'pared', CLA, n=32); caja(x - R * 1.6, y1 - .14, z - R * 1.6, x + R * 1.6, y1, z + R * 1.6, 'pared', CLA); COL.append([x - r * 1.2, z - r * 1.2, x + r * 1.2, z + r * 1.2, 6])
ZC = Z0 + 1.05
for d in (1.95, 4.35, 6.6): [columna(CX + s * d, ZC, FL, HC, .33) for s in (-1, 1)]
for s in (-1, 1): # antas contra el muro
    for d in (1.95, 6.6): x = CX + s * d; caja(x - .3, FL, ZF - .12, x + .3, HC - .2, ZF - .0, 'pared', CLA, sin='S'); caja(x - .36, HC - .2, ZF - .17, x + .36, HC, ZF, 'pared', CLA, sin='S')
E0, E1, EZ = X0 - .1, X1 + .1, ZC - .46
caja(E0, HC, EZ, E1, HC + .34, ZF + .1, 'pared', CLA); caja(E0 + .05, HC + .34, EZ + .05, E1 - .05, HC + 1.12, ZF + .1, 'marmolB', PIE, sin='AB')
for x in np.arange(E0 + .22, E1 - .1, .38): caja(x, HC + 1.0, EZ - .1, x + .2, HC + 1.16, EZ + .05, 'pared', CLA, sin='S', peso=.5)
caja(E0 - .28, HC + 1.16, EZ - .3, E1 + .28, HC + 1.34, Z1 + .3, 'pared', CLA); caja(E0 - .12, HC + 1.34, EZ - .14, E1 + .12, HC + 1.44, Z1 + .14, 'pared', CLA, sin='B')
Y = HC + 1.44 # pretil con balaustres y el remate del centro
for a, b in ((E0, CX - 2.5), (CX + 2.5, E1)):
    caja(a, Y, EZ, b, Y + .14, EZ + .34, 'pared', CLA, sin='B'); caja(a, Y + .66, EZ - .03, b, Y + .82, EZ + .37, 'pared', CLA)
    for x in np.arange(a + .55, b - .4, .3): torno(x, Y + .14, EZ + .17, [(.07, 0), (.07, .05), (.045, .1), (.085, .24), (.045, .4), (.07, .47), (.07, .52)], 'pared', CLA, n=10)
    for x in (a, b - .4): caja(x, Y, EZ - .04, x + .4, Y + .92, EZ + .4, 'pared', CLA, sin='B')
caja(CX - 2.5, Y, EZ - .06, CX + 2.5, Y + 1.2, EZ + .5, 'marmolB', PIE, sin='B'); caja(CX - 2.62, Y + 1.2, EZ - .16, CX + 2.62, Y + 1.34, EZ + .6, 'pared', CLA); caja(CX - 1.5, Y + 1.34, EZ, CX + 1.5, Y + 1.7, EZ + .44, 'pared', CLA, sin='B')
torno(CX, Y + .62, EZ - .07, [(.56, 0), (.56, -.05), (.5, -.07), (.47, -.04)], 'laton', n=48, eje='z')
for a, b, c, d in ((E0, EZ + .34, E0 + .3, Z1 + .1), (E1 - .3, EZ + .34, E1, Z1 + .1), (E0 + .3, Z1 - .2, E1 - .3, Z1 + .1)): caja(a, Y, b, c, Y + .72, d, 'marmolB', PIE, sin='B', peso=.35)
suelo(E0 + .3, EZ + .5, E1 - .3, Z1 - .2, Y + .01, 'pared', '#b9b2a4')
caja(CX + 3.2, Y, 15, CX + 5, Y + .9, 16.6, 'acero', sin='B', peso=.3); caja(CX - 4.6, Y, 14, CX - 1.6, Y + .5, 17, 'vidrio', sin='B', peso=.3)
techo(E0 + .05, EZ + .02, E1 - .05, ZF, HC - .002, 'pared', '#fff6e6')
for d in (-5.4, -3.1, 0, 3.1, 5.4): torno(CX + d, HC - .12, (ZC + ZF) / 2 + .1, [(.001, .0), (.16, .0), (.2, .05), (.2, .11)], 'e_lampara', n=20); torno(CX + d, HC - .13, (ZC + ZF) / 2 + .1, [(.2, .02), (.24, .02), (.24, .13)], 'laton', n=20); luz(CX + d, HC - .3, (ZC + ZF) / 2 + .1, 26, (1, .82, .58), .14)
for s in (-1, 1): # faroles a los lados de la puerta y jardineras
    x = CX + s * 2.28; torno(x, FL + 2.3, ZF - .22, [(.001, 0), (.09, .04), (.13, .5), (.14, .52)], 'e_lampara', n=10); torno(x, FL + 2.82, ZF - .22, [(.17, 0), (.15, .05), (.04, .16), (.001, .2)], 'laton', n=10); caja(x - .03, FL + 2.5, ZF - .2, x + .03, FL + 2.56, ZF, 'laton'); luz(x, FL + 2.55, ZF - .42, 14, (1, .76, .48), .08)
    x = CX + s * 4.35; caja(x - .75, FL, ZF - .62, x + .75, FL + .48, ZF - .14, 'marmolN', col=True); pon('shrub_02', x - .34, FL + .42, ZF - .38, 1 + s, .95, meta=2200); pon('shrub_02', x + .36, FL + .42, ZF - .38, 2.4 * s, 1.05, meta=2200)
    luz(CX + s * 3.2, .5, Z0 - .0, 16, (1, .84, .6), tipo='SPOT', tam=1.6, dir=(0, 1, .28), r=.1, viva=0)
# ---------- vestíbulo ----------
techo(IX0, IZ0, IX1, IZ1, HI, 'pared', '#fffaf0')
for x in np.linspace(IX0, IX1, 5)[1:-1]: caja(x - .14, HI - .3, IZ0, x + .14, HI, IZ1, 'pared', '#fff6e4', sin='ANS')
for z in np.linspace(IZ0, IZ1, 4)[1:-1]: caja(IX0, HI - .288, z - .14, IX1, HI - .002, z + .14, 'pared', '#fff6e4', sin='AEO')
for a, b, c, d, s in ((IX0, IZ0, IX1, IZ0 + .2, 'AN'), (IX0, IZ1 - .2, IX1, IZ1, 'AS'), (IX0, IZ0 + .2, IX0 + .2, IZ1 - .2, 'AONS'), (IX1 - .2, IZ0 + .2, IX1, IZ1 - .2, 'AENS')): caja(a, HI - .42, b, c, HI - .003, d, 'pared', '#fff6e4', sin=s)
QX, QZ = np.linspace(IX0, IX1, 5), np.linspace(IZ0, IZ1, 4)
for i in range(4):
    for k in range(3):
        if k == 1 and i in (1, 2): continue
        x, z = (QX[i] + QX[i + 1]) / 2, (QZ[k] + QZ[k + 1]) / 2; torno(x, HI - .07, z, [(.001, 0), (.3, 0), (.36, .03), (.36, .066)], 'e_calido', n=28); torno(x, HI - .08, z, [(.35, .02), (.41, .02), (.41, .078)], 'laton', n=28); luz(x, HI - .2, z, 118, (1, .9, .74), tipo='AREA', tam=(.9, .9), dir=(0, -1, 0)); LUC[-1][3] = 0
for x in (CX - 4, CX, CX + 4):
    for z in (13.8, 17.8): LUC.append([x, 4.4, z, 105, 1, .9, .74, 0, 0, 0])
# zócalo de mármol, pilastras y molduras
for s in (-1, 1):
    a, b = (IX0, IX0 + .06) if s < 0 else (IX1 - .06, IX1); q = 'BONS' if s < 0 else 'BENS'; caja(a, FL, IZ0, b, FL + 1.1, IZ1, 'marmol', '#d9b98e', sin=q); c, d = (a, b + .03) if s < 0 else (a - .03, b); caja(c, FL + 1.1, IZ0, d, FL + 1.17, IZ1, 'laton', sin=q[1:]); caja(a, FL, IZ0, b + .02 if s < 0 else b, FL + .16, IZ1, 'marmolN', sin=q) if s < 0 else caja(a - .02, FL, IZ0, b, FL + .16, IZ1, 'marmolN', sin=q)
    for z in np.linspace(IZ0 + .6, IZ1 - .6, 4):
        a, b = (IX0, IX0 + .14) if s < 0 else (IX1 - .14, IX1); caja(a, FL + 1.17, z - .26, b, HI - .62, z + .26, 'marmol', '#ead3ad', sin='B' + q[1]); a, b = (IX0, IX0 + .2) if s < 0 else (IX1 - .2, IX1); caja(a, HI - .62, z - .32, b, HI - .42, z + .32, 'laton', sin=q[1])
for a, b in ((IX0, PU[0] - .22), (PU[2] + .22, IX1)): caja(a + .06, FL, IZ0, b, FL + .86 - .1, IZ0 + .05, 'marmol', '#d9b98e', sin='BN'); caja(a + .06, FL, IZ0, b, FL + .16, IZ0 + .07, 'marmolN', sin='BN')
# ---------- bóveda ----------
BY, BR = FL + 1.72, 1.28; VX0, VX1 = CX - 1.85, CX + 1.85; VY = FL + 3.55
for a, b in ((IX0, VX0), (VX1, IX1)): caja(a, FL, ZB, b, HI, ZB + .2, 'pared', INT, sin='BSEO'); caja(a, FL, ZB - .06, b, FL + 1.1, ZB, 'marmol', '#d9b98e', sin='BS'); caja(a, FL + 1.1, ZB - .09, b, FL + 1.17, ZB, 'laton', sin='S'); caja(a, FL, ZB - .08, b, FL + .16, ZB, 'marmolN', sin='BS')
caja(VX0, VY, ZB, VX1, HI, ZB + .2, 'pared', INT, sin='BSEO'); COL.append([X0, ZB, X1, ZB + .3, 7])
# placa de acero con el hueco redondo
K = 72; V, U, F = [], [], []; an = [2 * PI * k / K for k in range(K)]; RA = 5
for k, a in enumerate(an):
    c, s = math.cos(a), math.sin(a); t = min((1.85 / abs(c)) if abs(c) > 1e-6 else 9e9, ((VY - BY) / s) if s > 1e-6 else ((BY - FL) / -s) if s < -1e-6 else 9e9)
    for j in range(RA): r = BR + (t - BR) * j / (RA - 1); V.append((CX + c * r, BY + s * r, ZB)); U.append((c * r / 1.2, s * r / 1.2))
for k in range(K):
    for j in range(RA - 1): a, b = k * RA + j, (k + 1) % K * RA + j; F.append((a, b, b + 1, a + 1))
malla('placa', V, F, U, 'acero', '#b9bfc4', False)
torno(CX, BY, ZB, [(BR + .26, .0), (BR + .26, -.1), (BR + .2, -.13), (BR + .04, -.13), (BR, -.1), (BR, .5)], 'acero', '#e6eaec', n=72, eje='z'); torno(CX, BY, ZB, [(BR + .31, 0), (BR + .31, -.05), (BR + .25, -.05)], 'laton', n=72, eje='z')
for k in range(20): a = 2 * PI * k / 20; torno(CX + math.cos(a) * (BR + .13), BY + math.sin(a) * (BR + .13), ZB - .13, [(.035, .01), (.035, -.02), (.001, -.03)], 'laton', n=10, eje='z')
for a, b, c, d in ((VX0 - .12, FL, VX0 + .04, VY + .12), (VX1 - .04, FL, VX1 + .12, VY + .12), (VX0 + .04, VY - .04, VX1 - .04, VY + .12)): caja(a, b, ZB - .1, c, d, ZB, 'laton', sin='S')
VZ1 = Z1 - .25 # el cuarto: cajas de seguridad por tres lados y una mesa con lingotes
suelo(VX0, ZB + .2, VX1, VZ1, FL + .3, 'marmolN'); techo(VX0, ZB + .2, VX1, VZ1, VY, 'acero', '#d8dcdf'); techo(CX - 1.1, ZB + .9, CX + 1.1, ZB + 1.3, VY - .02, 'e_blanco'); luz(CX, VY - .1, ZB + 1.1, 190, (1, .96, .88), tipo='AREA', tam=(2.2, .4), dir=(0, -1, 0)); LUC[-1][3] = 0; luz(CX, FL + 1.4, ZB + .5, 34, (1, .8, .5), .2, viva=0)
fv = Fren(VX1, VZ1, 'N'); fv.q(0, FL + .3, 3.7, VY, 0, 'acero', '#8f969b'); fw = Fren(VX0, VZ1, 'E'); fw.q(0, FL + .3, VZ1 - ZB - .2, VY, 0, 'acero', '#8f969b'); fe = Fren(VX1, ZB + .2, 'W'); fe.q(0, FL + .3, VZ1 - ZB - .2, VY, 0, 'acero', '#8f969b')
for f, L_, n in ((fv, 3.7, 9), (fw, VZ1 - ZB - .2, 6), (fe, VZ1 - ZB - .2, 6)):
    w = L_ / n; m = 8; h = (VY - FL - .36) / m
    for i in range(n):
        for k in range(m): u, y = i * w, FL + .33 + k * h; f.q(u + .015, y + .015, u + w - .015, y + h - .015, .02, 'acero', '#dfe3e5' if (i * 7 + k * 3) % 5 else '#cfb98a', peso=.6); f.q(u + w * .72, y + h * .38, u + w * .82, y + h * .62, .03, 'laton', peso=.3)
caja(CX - .8, FL + .3, ZB + 1.35, CX + .8, FL + 1.0, ZB + 2.05, 'acero', '#c5cacd', sin='B')
for c, n in enumerate((8, 7, 6, 5, 4)):
    for i in range(n): x = CX - n * .17 / 2 + i * .17; caja(x + .008, FL + 1.0 + c * .085, ZB + 1.45 + c * .02, x + .162, FL + 1.0 + c * .085 + .08, ZB + 1.95 - c * .02, 'laton', '#ffd98a', sin='B')
for x in np.linspace(CX - BR + .06, CX + BR - .06, 12): h = math.sqrt(max(0, BR * BR - (x - CX) ** 2)); tubo([(x, max(FL + .3, BY - h), ZB + .34), (x, BY + h, ZB + .34)], .018, 'laton', n=8)
for y in (BY - .55, BY + .55): h = math.sqrt(BR * BR - .55 ** 2); tubo([(CX - h, y, ZB + .34), (CX + h, y, ZB + .34)], .022, 'laton', n=8)
# la puerta abierta: un disco de acero de medio metro con sus pernos y su timón
DX, DZ = CX + BR + .62, ZB - BR - .22
torno(DX, BY, DZ, [(.001, -.3), (.34, -.3), (.36, -.26), (.9, -.26), (.92, -.22), (BR - .1, -.22), (BR - .06, -.16), (BR - .06, .1), (BR + .06, .12), (BR + .06, .26), (BR - .02, .3), (.5, .3), (.48, .34), (.001, .34)], 'acero', '#e3e7ea', n=72, eje='x')
for r, d in ((.94, -.235), (.38, -.275), (BR - .12, -.235)): torno(DX, BY, DZ, [(r - .02, d + .02), (r - .012, d), (r + .012, d), (r + .02, d + .02)], 'laton', n=60, eje='x')
for k in range(16):
    a = 2 * PI * k / 16; y, z = BY + math.sin(a) * (BR - .07), DZ + math.cos(a) * (BR - .07); tubo([(DX - .03, BY + math.sin(a) * .95, DZ + math.cos(a) * .95), (DX - .03, BY + math.sin(a) * (BR + .06), DZ + math.cos(a) * (BR + .06))], .045, 'laton', n=10); tubo([(DX - .25, BY + math.sin(a) * .4, DZ + math.cos(a) * .4), (DX - .25, BY + math.sin(a) * .88, DZ + math.cos(a) * .88)], .02, 'acero', '#aeb4b8', n=6)
for s, d in ((-1, -.42), (1, .46)):
    torno(DX + d, BY, DZ, [(.3, -.018), (.325, 0), (.3, .018), (.275, 0), (.3, -.018)], 'laton', n=36, eje='x'); torno(DX, BY, DZ, [(.06, d - .03), (.06, d + .03)], 'laton', n=14, eje='x'); torno(DX, BY, DZ, [(.05, min(d, .3 * s)), (.05, max(d, .3 * s))], 'acero', n=12, eje='x')
    for k in range(5): a = 2 * PI * k / 5 + .3; tubo([(DX + d, BY, DZ), (DX + d, BY + math.sin(a) * .3, DZ + math.cos(a) * .3)], .016, 'laton', n=6)
for y in (BY - .7, BY + .7): caja(DX - .1, y - .14, ZB - .32, DX + .22, y + .14, ZB - .1, 'acero', '#c5cacd')
COL.append([DX - .35, DZ - BR - .1, DX + .5, ZB, 4])
# cordón frente a la bóveda
def poste(x, z): torno(x, FL, z, [(.16, 0), (.16, .03), (.04, .06), (.028, .1), (.028, .88), (.05, .9), (.06, .95), (.001, 1.0)], 'laton', n=16)
def cordon(a, b): P = [(a[0] + (b[0] - a[0]) * t, FL + .84 - math.sin(PI * t) * .2, a[1] + (b[1] - a[1]) * t) for t in np.linspace(0, 1, 11)]; tubo(P, .024, 'terciopelo', n=8)
RP = [(CX - 1.75, ZB - .35), (CX - 1.75, ZB - 1.5), (CX - .55, ZB - 1.5), (CX + .7, ZB - 1.5)]; [poste(*p) for p in RP]; [cordon(a, b) for a, b in zip(RP, RP[1:])]; cordon(RP[-1], (DX - .3, ZB - 1.5)); COL.append([CX - 1.85, ZB - 1.6, DX, ZB, 1.1])
# ---------- ventanillas, al poniente ----------
VC = BK['caja']; C0, C1 = 12.9, 19.3; CP = VC[0] - .55  # el cliente queda al oriente de la barra
caja(CP - .62, FL, C0, CP, FL + 1.02, C1, 'nogal', sin='B', col=True); COL[-1][4] = 3.2; caja(CP - .66, FL + 1.02, C0 - .05, CP + .1, FL + 1.09, C1 + .05, 'marmolN'); caja(CP, FL, C0, CP + .03, FL + .14, C1, 'marmolN', sin='BO'); caja(CP, FL + .94, C0, CP + .02, FL + .98, C1, 'laton', sin='O')
NV = 3; AN_ = (C1 - C0) / NV
for i in range(NV):
    a = C0 + i * AN_; b = a + AN_; m = (a + b) / 2
    for z0, z1 in ((a + .18, m - .1), (m + .1, b - .18)):
        for p, q, r_, s in ((z0, FL + .24, z1, FL + .28), (z0, FL + .82, z1, FL + .86), (z0, FL + .28, z0 + .04, FL + .82), (z1 - .04, FL + .28, z1, FL + .82)): caja(CP, q, p, CP + .018, s, r_, 'madera', '#b98a60', sin='O', peso=.5)
    for z in (a, b): caja(CP - .36, FL + 1.09, z - .05, CP - .26, FL + 2.5, z + .05, 'laton') if i == 0 or z == b else None
    for z0, z1 in ((a + .05, m - .42), (m + .42, b - .05)):
        for z in np.linspace(z0, z1, 6): caja(CP - .32, FL + 1.09, z - .008, CP - .3, FL + 2.36, z + .008, 'laton', peso=.4, sin='AB')
    for z in (m - .42, m + .42): caja(CP - .34, FL + 1.09, z - .02, CP - .28, FL + 2.36, z + .02, 'laton', peso=.5, sin='AB')
    caja(CP - .36, FL + 2.36, a + .05, CP - .26, FL + 2.44, b - .05, 'laton'); caja(CP - .5, FL + 1.095, m - .22, CP - .14, FL + 1.12, m + .22, 'laton'); torno(CP - .31, FL + 2.72, m, [(.001, .0), (.09, .02), (.11, .1), (.1, .17), (.001, .2)], 'e_lampara', n=14); torno(CP - .31, FL + 2.5, m, [(.05, 0), (.03, .04), (.03, .2), (.09, .22)], 'laton', n=12); luz(CP - .1, FL + 2.5, m, 26, (1, .84, .6), .08)
    caja(CP - .6, FL + 1.09, m + .5, CP - .4, FL + 1.4, m + .9, 'negro'); caja(CP - .6, FL + 1.09, m - .85, CP - .44, FL + 1.2, m - .55, 'pintura', '#f4efe2', sin='B')
caja(CP - .42, FL + 2.5, C0 - .1, CP - .2, FL + 2.56, C1 + .1, 'laton')
for z in (C0 - .05, C1 + .05): caja(CP - .66, FL, z - .05, CP + .02, FL + 1.3, z + .05, 'nogal', sin='B'); COL.append([IX0, z - .06, CP, z + .06, 3.2])
for z in (C0, C1): caja(IX0 + .06, FL, z - .03, CP - .66, FL + 1.1, z + .03, 'nogal', sin='B'); caja(IX0 + .06, FL + 1.1, z - .05, CP - .6, FL + 1.15, z + .05, 'laton')
caja(IX0 + .06, FL, 14.2, IX0 + .5, FL + .95, 18, 'nogal', sin='BO'); caja(IX0 + .06, FL + .95, 14.15, IX0 + .54, FL + 1.0, 18.05, 'marmolN', sin='O'); pon('wall_clock', IX0 + .16, 5.16, 16.1, PI / 2, 1.15, meta=1500)
for z in (BK['caja'][1] - 1.1, BK['caja'][1] + 1.1): caja(CP - .47, FL + 2.56, z - .02, CP - .43, 4.06, z + .02, 'laton', sin='B')
caja(CP - .47, 3.63, BK['caja'][1] - 1.27, CP - .43, 4.07, BK['caja'][1] + 1.27, 'nogal')
# ---------- créditos, al oriente ----------
DE = BK['cred']; dx, dz = DE[0] + 1.35, DE[1]; caja(dx - .42, FL, dz - .95, dx + .42, FL + .72, dz + .95, 'nogal', sin='B'); COL.append([dx - .5, dz - 1.05, dx + .5, dz + 1.05, 1.1]); caja(dx - .52, FL + .72, dz - 1.08, dx + .52, FL + .78, dz + 1.08, 'nogal', '#ffe2c4'); caja(dx - .36, FL + .781, dz - .62, dx + .34, FL + .787, dz + .62, 'terciopelo', '#4a7a5e', sin='B')
for z0, z1 in ((dz - .85, dz - .06), (dz + .06, dz + .85)): caja(dx - .435, FL + .12, z0, dx - .42, FL + .62, z1, 'madera', '#b98a60', sin='E', peso=.6)
caja(dx - .44, FL + .66, dz - .95, dx - .42, FL + .69, dz + .95, 'laton', sin='E'); pon('desk_lamp_arm_01', dx - .1, FL + .78, dz - .82, 2.2, .9, meta=1800); caja(dx - .22, FL + .788, dz + .1, dx + .08, FL + .81, dz + .5, 'pintura', '#fbf7ec', sin='B'); caja(dx - .36, FL + .79, dz - .42, dx - .3, FL + .9, dz + .1, 'laton', sin='B'); torno(dx + .12, FL + .79, dz + .78, [(.04, 0), (.045, .1), (.035, .1)], 'laton', n=14)
for s in (-1, 1): pon('modern_arm_chair_01', dx - 1.25, FL, dz + s * .68, -PI / 2, .92, True, 2600)
pon('modern_arm_chair_01', dx + 1.62, FL, dz + .05, PI / 2, .92, True, 2600); luz(dx - .1, FL + 1.35, dz - .6, 16, (1, .8, .52), .08)
caja(IX1 - .5, FL, dz - 1.5, IX1 - .06, FL + .9, dz + 1.5, 'nogal', sin='BE', col=True); caja(IX1 - .54, FL + .9, dz - 1.54, IX1 - .06, FL + .95, dz + 1.54, 'marmolN', sin='E'); pon('marble_bust_01', IX1 - .3, FL + .95, dz - 1.15, -PI / 2, .7, meta=3000); pon('brass_vase_01', IX1 - .3, FL + .95, dz + 1.15, 0, 1, meta=1500)
for y0, y1 in ((2.0, 3.64), (3.72, 4.18)): caja(IX1 - .21, y0, dz - 1.37, IX1 - .1, y1, dz + 1.37, 'nogal', sin='E')
# ---------- sala de espera y plantas ----------
pon('sofa_02', CX + 4.6, FL, IZ0 + .75, PI, .95, True, 3000); pon('coffee_table_round_01', CX + 4.5, FL, IZ0 + 2.05, 0, .8, True, 1500)
for x, z, k, e in ((IX0 + .75, IZ0 + .75, 'pachira_aquatica_01', 1), (IX1 - .7, 19.3, 'pachira_aquatica_01', 1), (CX - 2.3, IZ0 + .55, 'potted_plant_04', 3), (CX + 2.3, IZ0 + .55, 'potted_plant_04', 3)): pon(k, x, FL, z, x, e, True, 3000)
# mesa para llenar formas, con su pluma
tx, tz = CX - 2.3, 15.4; caja(tx - .22, FL, tz - .22, tx + .22, FL + .08, tz + .22, 'marmolN', sin='B'); torno(tx, FL + .08, tz, [(.1, 0), (.06, .1), (.06, .8), (.12, .92)], 'laton', n=18); caja(tx - .32, FL + 1.0, tz - .55, tx + .32, FL + 1.05, tz + .55, 'marmolN'); COL.append([tx - .32, tz - .55, tx + .32, tz + .55, 1.3]); caja(tx - .16, FL + 1.051, tz - .4, tx + .1, FL + 1.065, tz - .08, 'pintura', '#fbf7ec', sin='B')
# candil al centro
ch = pon('Chandelier_03', CX, 3.55, SC[1], 0, 1.15, meta=9000); tubo([(CX, 3.5 + ch[2], SC[1]), (CX, HI, SC[1])], .02, 'laton', n=8); torno(CX, HI - .07, SC[1], [(.001, 0), (.16, .0), (.24, .066)], 'laton', n=24); luz(CX, 3.9, SC[1], 420, (1, .84, .58), .35)
# fila de postes para las ventanillas
FQ = [(CP + 1.5, 13.6), (CP + 1.5, 14.9), (CP + 1.5, 17.2), (CP + 1.5, 18.5)]; [poste(*p) for p in FQ]; cordon(FQ[0], FQ[1]); cordon(FQ[2], FQ[3]); [COL.append([a[0] - .1, a[1] - .1, b[0] + .1, b[1] + .1, 1.1]) for a, b in ((FQ[0], FQ[1]), (FQ[2], FQ[3]))]
EXTRA = dict(sillas=[], vanos=[[round(float(v), 3) for v in q] for q in VE], puerta=[round(float(v), 3) for v in PU], zf=ZF + .2, letrero=[CX, HC + .73, EZ + .05], sello=[CX, Y + .62, EZ - .1])
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; e = t.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(os.path.abspath(PH + 'c/qwantani_dusk_2_puresky.hdr')); t.links.new(e.outputs[0], t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value = .17
REJ = (62, 8, 78, 24)
