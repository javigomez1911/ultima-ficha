# La Costera: circuito junto al mar, la agencia Motores del Puerto y el puesto La Curva. Sigue a la Calle Mirador hacia el oriente
AB = .13; tonos = lambda h, k: '#%02x%02x%02x' % tuple(int(max(0, min(255, int(h[i:i + 2], 16) * k))) for i in (1, 3, 5)); exec(open('herramientas/plantas.py', encoding='utf-8').read())
PI_ = PL['PISTA']; CO = PL['COSTA']; P = np.array(PI_['p'], float); N = len(P); AN = PI_['an']; X0, X1, Z0, Z1 = CO['x0'], CO['x1'], CO['z0'], CO['z1']
SILLAS = []; pon_ = pon
def pon(k, x, y, z, giro=0, *r, **q):
    if k == 'plastic_monobloc_chair_01': SILLAS.append([x, y + .43, z, giro])
    return pon_(k, x, y, z, giro, *r, **q)
T_ = np.roll(P, -1, 0) - np.roll(P, 1, 0); T_ /= np.linalg.norm(T_, axis=1)[:, None]; NO = np.stack((T_[:, 1], -T_[:, 0]), 1)  # NO: hacia la izquierda de la marcha
an = np.unwrap(np.arctan2(T_[:, 1], T_[:, 0])); an = np.concatenate((an, [an[0] + round((an[-1] - an[0]) / 2 / PI) * 2 * PI])); CU = np.diff(an) / PI_['paso']; CU = np.convolve(np.concatenate((CU[-3:], CU, CU[:3])), np.ones(7) / 7, 'valid')  # curvatura; positiva hacia la derecha
lejos = lambda x, z: float(np.hypot(P[:, 0] - x, P[:, 1] - z).min())
# --- suelos
for x0, x1, z0, z1 in ((90, X1 + 34, -100, 58), (62, 90, -66, -40), (30, 90, -100, -66)):
    nx, nz = max(1, round((x1 - x0) / 20)), max(1, round((z1 - z0) / 20))
    for i in range(nx):
        for k in range(nz): suelo(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * k / nz, x0 + (x1 - x0) * (i + 1) / nx, z0 + (z1 - z0) * (k + 1) / nz, 0, 'pasto')
for i in range(8): a = 90 + i * 21; suelo(a, 58, a + 21, 66, .02, 'concreto', '#e6cf9f')
caja(90, -2, 65.7, 258, .02, 66, 'concreto', sin='NAB', peso=.2)
# --- pista: cinco puntos a lo ancho, con caída suave
def cinta(a, b, y0, y1, mat, tin='#ffffff', ini=0, fin=None, corte=1, uv=None):
    """Tira que sigue la pista entre a y b metros del centro (positivo a la izquierda)"""
    fin = N if fin is None else fin; V, U, F = [], [], []; t = MAT[mat]['m']
    for i in range(ini, fin + 1):
        j = i % N
        for k in range(corte + 1): d = a + (b - a) * k / corte; q = P[j] + NO[j] * d; V.append((q[0], y0 + (y1 - y0) * k / corte, q[1])); U.append((q[0] / t, q[1] / t))
    for i in range(fin - ini):
        for k in range(corte): q = i * (corte + 1) + k; F.append((q, q + corte + 1, q + corte + 2, q + 1) if b > a else (q, q + 1, q + corte + 2, q + corte + 1))
    return malla('r', V, F, U, mat, tin)
cinta(AN, -AN, .035, .035, 'asfalto', corte=6)
bocacalle = lambda i: P[i % N][0] < 106 and abs(P[i % N][1]) < 6.4
suelo(90, -5, 99.4, 5, .012, 'asfalto')
for s in (1, -1): # orillas blancas y pianos rojos y blancos en las curvas
    i = 0
    while i < N:
        if s < 0 and bocacalle(i): i += 1; continue
        k = i
        while k < N and not (s < 0 and bocacalle(k)) and k - i < 30: k += 1
        cinta(s * (AN - .22), s * (AN - .38), .042, .042, 'pintura', '#e4e1d8', i, k); i = k
    for i in range(N):
        if abs(CU[i]) > .028 and not (s < 0 and bocacalle(i)): c = '#b8261f' if i % 2 else '#e9e6df'; cinta(s * AN, s * (AN + .95), .04, .085, 'pintura', c, i, i + 1); cinta(s * (AN + .95), s * (AN + 1.0), .085, -.01, 'pintura', c, i, i + 1)
# salida: tablero de ajedrez y arco
M0_ = PI_['meta']; mz = P[M0_][1]; mx = P[M0_][0]
for r in range(4):
    for k in range(20): suelo(mx - AN + k * .5, mz - 1 + r * .5, mx - AN + k * .5 + .5, mz - .5 + r * .5, .045, 'pintura', '#e9e6df' if (r + k) % 2 else '#15161a')
for i in range(8):
    x = mx + (-2.6 if i % 2 else 1.0); z = mz - 4 - i * 2.6; caja(x, 0, z, x + 1.7, .043, z + .14, 'pintura', '#e4e1d8', sin='B', peso=.4); [caja(q, 0, z - 1.6, q + .12, .043, z + .14, 'pintura', '#e4e1d8', sin='B', peso=.4) for q in (x, x + 1.58)]
for s in (-1, 1):
    x = mx + s * (AN + 1.5)
    for a, b in ((-.28, -.28), (.28, -.28), (.28, .28), (-.28, .28)): tubo([(x + a, 0, mz + b), (x + a, 7.0, mz + b)], .045, 'acero', n=8)
    for y in np.arange(.3, 6.6, .7):
        for a, b, c, d in ((-.28, -.28, .28, -.28), (.28, -.28, .28, .28), (.28, .28, -.28, .28), (-.28, .28, -.28, -.28)): tubo([(x + a, y, mz + b), (x + c, y + .7, mz + d)], .02, 'acero', n=5)
    caja(x - .55, 0, mz - .55, x + .55, .34, mz + .55, 'concreto', col=False); COL.append([x - .5, mz - .5, x + .5, mz + .5, 7])
L_ = AN + 1.9; caja(mx - L_, 5.55, mz - .3, mx + L_, 7.0, mz + .3, 'pintura', '#8e1f2e'); caja(mx - L_ - .06, 7.0, mz - .36, mx + L_ + .06, 7.1, mz + .36, 'laton'); caja(mx - L_ - .06, 5.45, mz - .36, mx + L_ + .06, 5.55, mz + .36, 'laton')
for k in range(5): techo(mx - 4.2 + k * 2, mz - .12, mx - 3.8 + k * 2, mz + .12, 5.44, 'e_blanco')
luz(mx, 5.3, mz, 520, (.95, .97, 1), tipo='AREA', tam=(9, .4), dir=(0, -1, 0))
# --- postes altos de luz, siempre por fuera del asfalto
POS = []; i = 9
while i < N - 4:
    s = 1 if CU[i] >= 0 else -1; ok = False
    for q in (s, -s):
        x, z = P[i] + NO[i] * q * (AN + 2.5)
        if lejos(x, z) > AN + 2.2 and not (62 < x < 97 and -28 < z < 14): ok = True; break
    if ok:
        POS.append((x, z)); hx, hz = -NO[i] * q; tubo([(x, 0, z), (x, 6.6, z), (x + hx * .25, 7.35, z + hz * .25), (x + hx * 1.1, 7.75, z + hz * 1.1), (x + hx * 2.3, 7.85, z + hz * 2.3)], [.11, .085, .075, .06, .05], 'hierro', n=10); torno(x, 0, z, [(.2, 0), (.2, .1), (.13, .5), (.1, .55)], 'hierro', n=12)
        a, b = x + hx * 2.7, z + hz * 2.7; torno(a, 7.72, b, [(.001, .16), (.16, .14), (.3, .02), (.3, 0), (.27, 0)], 'hierro', n=14); torno(a, 7.72, b, [(.27, .002), (.001, .0015)], 'e_lampara', n=14); luz(a, 7.55, b, 2300, (1, .8, .56), tipo='SPOT', tam=2.5, dir=(0, -1, 0), r=.25); LUC[-1][3] = 900; COL.append([x - .16, z - .16, x + .16, z + .16, 6])
    i += 11
print('postes', len(POS))
# --- llantas apiladas donde uno se pasa de largo
LL = []
for i in range(0, N, 1):
    if abs(CU[i]) < .062 or i % 2: continue
    s = 1 if CU[i] > 0 else -1; x, z = P[i] + NO[i] * s * (AN + 6.2)
    if lejos(x, z) < AN + 3.5 or any(math.hypot(x - a, z - b) < 1.05 for a, b in LL) or x < 97 or any(math.hypot(x - a, z - b) < 1.4 for a, b in POS): continue
    LL.append((x, z))
for n, (x, z) in enumerate(LL):
    for k in range(3): torno(x, k * .27, z, [(.24, .02), (.42, .0), (.5, .05), (.52, .13), (.5, .22), (.42, .27), (.24, .25)], 'negro' if (n + k) % 3 else 'pintura', '#ffffff' if (n + k) % 3 else '#d8d5cc', n=16)
    COL.append([x - .46, z - .46, x + .46, z + .46, .9])
print('llantas', len(LL))
# --- barda alrededor y barandal del lado del mar
def barda(x0, z0, x1, z1, h=.95): caja(x0, 0, z0, x1, h, z1, 'concreto', '#d8d0c2', sin='B', peso=.35); COL.append([x0, z0, x1, z1, 3])
GA, GB = PL['RECTA']['cam'][0][0] - .3, PL['RECTA']['cam'][0][2] + .3; barda(X0 - .3, Z0 - .3, GA, Z0); barda(GB, Z0 - .3, X1 + .3, Z0); barda(X1, Z0, X1 + .3, Z1); barda(X0 - .3, Z0, X0, -20); barda(X0 - .3, 20, X0, 58); COL.append([X0 - 1, -20.5, X0, -8.5, 3]); COL.append([X0 - 1, 8.5, X0, 20.5, 3])
caja(X0, 0, Z1, X1 + .3, .5, Z1 + .3, 'concreto', '#e9dcc0', sin='B', peso=.35); COL.append([X0, Z1, X1 + .3, Z1 + .3, 3])
for x in np.arange(X0 + 1, X1, 4): tubo([(x, .5, Z1 + .15), (x, 1.05, Z1 + .15)], .03, 'blanco', n=6)
for y in (.78, 1.05): tubo([(X0 + 1, y, Z1 + .15), (X1, y, Z1 + .15)], .026, 'blanco', n=6)
# --- el paso a La Recta: camino desde el circuito, dos columnas y su letrero
for x0, z0, x1, z1 in PL['RECTA']['cam'][:1]:
    for i in range(3): suelo(x0, z0 + (-38 - z0) * i / 3, x1, z0 + (-38 - z0) * (i + 1) / 3, .03, 'asfalto')
x0, z0, x1, z1 = PL['RECTA']['cam'][1]; suelo(x0, z0, x1, z1, .03, 'asfalto')
for s, x in ((-1, GA), (1, GB)):
    caja(x - .3, 0, Z0 - .45, x + .3, 5.2, Z0 + .15, 'concreto', '#d8d0c2'); caja(x - .36, 5.2, Z0 - .51, x + .36, 5.32, Z0 + .21, 'pintura', '#b2271f'); COL.append([x - .3, Z0 - .45, x + .3, Z0 + .15, 5]); luz(x, 4.7, Z0 + .5, 240, (1, .82, .56), .15); torno(x, 4.4, Z0 + .28, [(.001, 0), (.1, .06), (.12, .18), (.05, .3)], 'e_lampara', n=10)
caja(GA + .3, 4.1, Z0 - .28, GB - .3, 5.2, Z0 - .02, 'pintura', '#14161a')
for x in (GA + 1.6, GB - 1.6): caja(x - .3, 4.0, Z0 + .5, x + .3, 4.1, Z0 + .9, 'hierro'); tubo([(x, 4.15, Z0 - .02), (x, 4.1, Z0 + .6)], .03, 'hierro', n=6); luz(x, 3.9, Z0 + .75, 900, (1, .82, .56), tipo='SPOT', tam=2.5, dir=(0, -1, .55), r=.2)
AB_, AB = AB, 0
for x, z in ((81.2, -46), (81.2, -57), (86, -39.6), (95, -39.6)): farol(x, z)
AB = AB_
# --- banqueta de la calle hasta la pista
def acera(x0, z0, x1, z1, m='banqueta'): caja(x0, 0, z0, x1, AB, z1, m, sin='B'); PISO.append([x0, z0, x1, z1, AB])
acera(60, -8.6, 95, -5); acera(60, 5, 95, 8.6)
for x in range(66, 96, 12): farol(x, 5.9)
# --- Motores del Puerto
A0, A1, B0, B1, H = 65.5, 88.5, -27, -8.6, 5.0; FL = .16; NEG = '#26282c'
caja(A0, 0, B0, A1, FL, B1 - .0, 'marmol', '#f4f1ea', sin='B'); PISO.append([A0, B0, A1, B1, FL])
caja(A0, FL, B0, A0 + .3, H, B1 - 1.6, 'pintura', '#e4ded2', col=True); caja(A1 - .3, FL, B0, A1, H, B1 - 1.6, 'pintura', '#e4ded2', col=True); caja(A0 + .3, FL, B0, A1 - .3, H, B0 + .3, 'pintura', '#e4ded2', col=True)
techo(A0, B0, A1, B1 - 1.6, H, 'yeso', '#ffffff'); caja(A0 - .4, H, B0 - .3, A1 + .4, H + 1.35, B1 - .5, 'pintura', NEG); caja(A0 - .46, H - .07, B1 - .56, A1 + .46, H + .03, B1 - .42, 'laton'); caja(A0 - .46, H + 1.3, B0 - .36, A1 + .46, H + 1.42, B1 - .44, 'laton')
for x in (A0 + .22, A1 - .22): caja(x - .22, FL, B1 - 1.0, x + .22, H, B1 - .56, 'pintura', NEG, col=True)
# ventanal: postes delgados y riel; el paso queda al centro
VX = [A0 + .3 + (77 - 2.8 - A0 - .3) * k / 3 for k in range(4)] + [77 + 2.8 + (A1 - .3 - 77 - 2.8) * k / 3 for k in range(4)]; vz = B1 - 1.7
for x in VX: caja(x - .045, FL, vz - .09, x + .045, H, vz + .09, 'pintura', NEG)
for a, b in ((VX[0], VX[3]), (VX[4], VX[7])):
    for y in (FL, 3.6, H - .08): caja(a, y, vz - .06, b, y + .08, vz + .06, 'pintura', NEG)
    COL.append([a, vz - .1, b, vz + .1, 4])
caja(VX[3], 3.6, vz - .06, VX[4], 3.68, vz + .06, 'pintura', NEG)
# fondo de madera con luz escondida, plafones y luces de lienzo
caja(A0 + 3.2, FL, B0 + .3, A1 - 3.2, H - .7, B0 + .42, 'nogal'); caja(A0 + 3.2, H - .7, B0 + .3, A1 - 3.2, H - .62, B0 + .62, 'laton')
for x in np.linspace(A0 + 3.4, A1 - 3.4, 13): caja(x - .03, FL, B0 + .42, x + .03, H - .7, B0 + .47, 'madera')
for z in (-24.2, -20.4, -16.6, -12.8):
    caja(A0 + 1.6, H - .1, z - .16, A1 - 1.6, H, z + .16, 'blanco', sin='A'); techo(A0 + 1.7, z - .1, A1 - 1.7, z + .1, H - .105, 'e_blanco'); luz(77, H - .2, z, 760, (1, .97, .92), tipo='AREA', tam=(19, .25), dir=(0, -1, 0)); LUC[-1][3] = 0
for x in (70, 77, 84):
    for z in (-22, -15): LUC.append([x, H - .3, z, 210, 1, .97, .92, 0, 0, 0])
gx, gz = CO['agencia']['gira']; torno(gx, FL, gz, [(3.35, 0), (3.35, .1), (3.28, .14), (3.1, .145), (.001, .145)], 'marmolN', n=72); torno(gx, FL, gz, [(3.36, .02), (3.37, .05), (3.36, .08)], 'laton', n=72); COL.append([gx - 2.6, gz - 2.6, gx + 2.6, gz + 2.6, .9]); COL.append([gx - 3.2, gz - 1.4, gx + 3.2, gz + 1.4, .9]); COL.append([gx - 1.4, gz - 3.2, gx + 1.4, gz + 3.2, .9])
for x, z, g in CO['agencia']['lados']: COL.append([x - 1.7, z - 2.4, x + 1.7, z + 2.4, 1.2])
# recepción y sala
caja(84.6, FL, -12.4, 87.4, 1.16, -11.7, 'nogal', col=True); caja(84.5, 1.16, -12.5, 87.5, 1.21, -11.6, 'marmolN'); caja(84.7, .3, -11.69, 87.3, .34, -11.66, 'laton'); pon('sofa_02', 68.6, FL, -11.7, 0, 1, True, 3000); pon('coffee_table_round_01', 68.6, FL, -13.4, 0, 1, True, 1500)
for x, z in ((66.5, -25.8), (87.5, -25.8), (66.5, -12.0), (73.3, -10.7), (80.7, -10.7)): pon('potted_plant_04', x, FL, z, x, 1.15, True, 2500)
for x in (68, 71.5, 82.5, 86): caja(x - .5, .13, -5.75, x + .5, .5, -5.3, 'granito', col=True); pon('shrub_02', x, .5, -5.5, x, .55, meta=2500)
# --- La Curva: el puesto de hamburguesas
bx, bz = 85, 9.0; ROJ = '#b2271f'; suelo(78, 8.6, 95, 17, .02, 'mosaico'); caja(bx - 3, 0, bz + 3.6, bx + 3, 3.3, bz + 3.75, 'pared', '#f2e6cd', col=True)
for s in (-1, 1): caja(bx + s * 3, 0, bz, bx + s * 2.88, 3.3, bz + 3.6, 'pared', '#f2e6cd'); COL.append([bx + s * 3 - .12, bz, bx + s * 3 + .12, bz + 3.7, 3.3])
caja(bx - 3, 0, bz, bx + 3, 1.05, bz + .5, 'azulejo', ROJ, col=True); caja(bx - 3.1, 1.05, bz - .12, bx + 3.1, 1.12, bz + .62, 'acero'); caja(bx - 3, .5, bz - .012, bx + 3, .62, bz, 'pintura', '#f2e6cd'); caja(bx - 3.3, 3.3, bz - .9, bx + 3.3, 3.42, bz + 3.9, 'lamina', '#c9402f'); caja(bx - 3.3, 3.42, bz - .9, bx + 3.3, 4.35, bz - .72, 'pintura', '#f2e6cd'); caja(bx - 3.36, 4.35, bz - .96, bx + 3.36, 4.43, bz - .66, 'pintura', ROJ)
for k in range(11): x = bx - 3.3 + k * .6; caja(x, 3.02, bz - 1.0, x + .6, 3.3, bz - .94, 'lamina', ROJ if k % 2 else '#f4efe4')
techo(bx - 2.9, bz + .1, bx + 2.9, bz + 3.6, 3.29, 'yeso'); caja(bx - 1.6, 3.18, bz + 1.4, bx + 1.6, 3.26, bz + 1.7, 'blanco', sin='A'); techo(bx - 1.55, bz + 1.43, bx + 1.55, bz + 1.67, 3.175, 'e_calido'); luz(bx, 3.1, bz + 1.5, 300, (1, .85, .62), tipo='AREA', tam=(3, .3), dir=(0, -1, -.2)); caja(bx - 2.8, .0, bz + 2.8, bx + 1.2, .95, bz + 3.5, 'acero'); caja(bx - 2.6, .95, bz + 2.85, bx - .6, 1.0, bz + 3.4, 'negro'); [torno(bx + 1.9, 1.12, bz + .25 + k * .001, [(.001, 0), (.05, 0), (.045, .13), (.02, .17), (.001, .2)], 'pintura', c, n=12) for k, c in enumerate(('#c7281f',))]; torno(bx + 2.1, 1.12, bz + .25, [(.001, 0), (.05, 0), (.045, .13), (.02, .17), (.001, .2)], 'pintura', '#e8b52a', n=12)
caja(bx - 2.9, 1.9, bz + 3.52, bx + 2.9, 3.0, bz + 3.6, 'pintura', '#1d2b26')
for x, z in ((79.6, 11.2), (91.6, 11.4), (80.2, 14.8)):
    pon('round_wooden_table_01', x, .02, z, 0, .8, True, 1500)
    for g in (.4, 2.6, 4.6): pon('plastic_monobloc_chair_01', x + math.cos(g) * 1.0, .02, z + math.sin(g) * 1.0, -g - PI / 2, 1, False, 900)
# --- tablero de récords
tx, tz = CO['tablero']; [caja(tx - .1, 0, tz + d - .1, tx + .1, 2.3, tz + d + .1, 'hierro') for d in (-2.1, 2.1)]; caja(tx - .16, 2.2, tz - 2.9, tx + .1, 5.2, tz + 2.9, 'pintura', '#15211c'); caja(tx - .2, 5.2, tz - 2.96, tx + .16, 5.3, tz + 2.96, 'laton'); caja(tx - .2, 2.1, tz - 2.96, tx + .16, 2.2, tz + 2.96, 'laton'); COL.append([tx - .3, tz - 2.9, tx + .3, tz + 2.9, 5])
# --- palmeras y árboles, lejos del asfalto
np_ = 0
for x, z, h in [(x, 55.6, 6.4) for x in range(100, 220, 13)] + [(116, 26, 6), (118, 4, 6.4), (116, -18, 6), (120, -34, 5.6), (168, 32, 6.2), (188, 30, 6), (146, 34, 6.4), (150, 6, 5.8), (172, 3, 6), (192, 3, 6), (156, -24, 6.2), (178, -30, 6.4), (194, -28, 5.8), (92, -14, 6), (92, 24, 6.2), (93, 40, 6)]:
    if lejos(x, z) > AN + 2.4 and not any(math.hypot(x - a, z - b) < 2.6 for a, b in POS + LL): palma(x, z, h + rg.uniform(-.5, .7), 0); np_ += 1
for x, z in [(x, -62.5 + (x * 7 % 3)) for x in range(85, 220, 17)] + [(66, 30), (74, 44), (84, 32), (68, 52), (70, -38), (86, -50), (67, -56), (216, -20), (216, 6), (132, 34), (154, -29), (190, -29)]:
    if lejos(x, z) > AN + 3.2 and not any(math.hypot(x - a, z - b) < 2.6 for a, b in POS + LL): arbol(x, z, rg.uniform(5.5, 7.5), 0); np_ += 1
print('plantas', np_)
# cerros al fondo, sólo la silueta
V, U, F = [], [], []; K = 90
for k in range(K + 1):
    x = 20 + 250 * k / K; h = 8 + 7 * math.sin(k * .13) + 4 * math.sin(k * .31 + 1) + 1.6 * math.sin(k * .83); V += [(x, -.5, -104), (x, max(2, h), -122 - 6 * math.sin(k * .2)), (x, -.5, -150)]; U += [(x / 9, 0), (x / 9, 2), (x / 9, 4)]
for k in range(K):
    for j in (0, 1): q = k * 3 + j; F.append((q, q + 3, q + 4, q + 1))
malla('cerro', V, F, U, 'pasto', '#7d8a74')
EXTRA = dict(sillas=[[round(float(v), 3) for v in p] for p in SILLAS], postes=[[round(float(a), 2), round(float(b), 2)] for a, b in POS])
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; e = t.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(os.path.abspath(PH + 'c/qwantani_dusk_2_puresky.hdr')); t.links.new(e.outputs[0], t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value = .17
REJ = (62, -64, 222, 58)
