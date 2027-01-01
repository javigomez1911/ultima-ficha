# Los Pinos: el barrio del poniente. Sigue a la Calle Mirador, con avenida propia, torre, hotel, gasolinera, pizzería, obra, parque y mirador al mar
AB = .13; tonos = lambda h, k: '#%02x%02x%02x' % tuple(int(max(0, min(255, int(h[i:i + 2], 16) * k))) for i in (1, 3, 5))
exec(open('herramientas/plantas.py', encoding='utf-8').read()); exec(open('herramientas/fachada.py', encoding='utf-8').read())
BA = PL['BARRIO']; PU = PL['PUEBLO']; AV = BA['av']; AE, AW = AV + 3.6, AV - 3.6; SILLAS = []; pon_ = pon
def pon(k, x, y, z, giro=0, *r, **q):
    if k == 'painted_wooden_bench': SILLAS.extend([[x + math.cos(giro) * s, y + .45, z - math.sin(giro) * s, giro] for s in (-.34, .34)])
    if k == 'plastic_monobloc_chair_01': SILLAS.append([x, y + .43, z, giro])
    return pon_(k, x, y, z, giro, *r, **q)
def trozos(x0, z0, x1, z1, y, mat, tin='#ffffff', p=14):
    """Un piso grande en pedazos, para que se note la luz de cada farol"""
    nx, nz = max(1, round((x1 - x0) / p)), max(1, round((z1 - z0) / p))
    for i in range(nx):
        for k in range(nz): suelo(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * k / nz, x0 + (x1 - x0) * (i + 1) / nx, z0 + (z1 - z0) * (k + 1) / nz, y, mat, tin)
def acera(x0, z0, x1, z1, m='banqueta'): caja(x0, 0, z0, x1, AB, z1, m, sin='B'); PISO.append([x0, z0, x1, z1, AB])
def pino(x, z, h=7.5, y=0.):
    """Pino: tronco recto y ramas en pisos que se cierran hacia la punta"""
    tubo([(x, y - .05, z), (x + .04, y + h * .5, z), (x, y + h * .96, z)], [.17, .11, .03], 'tronco', n=8); COL.append([x - .2, z - .2, x + .2, z + .2, 4]); V, U, F = [], [], []; n = int(9 + h * .9)
    for i in range(n):
        t = i / (n - 1); yy = y + h * (.2 + .78 * t); R = (1 - t) ** .85 * h * .25 + .16; m = max(5, int(11 - 6 * t)); a0 = rg.uniform(0, 6.28)
        for k in range(m):
            a = a0 + k * 2 * PI / m + rg.uniform(-.16, .16); r = R * rg.uniform(.82, 1.1); c, s = math.cos(a), math.sin(a); w = max(.24, r * .42); ca = r * .34; q = len(V)
            V += [(x - s * w * .25, yy, z + c * w * .25), (x + s * w * .25, yy, z - c * w * .25), (x + c * r + s * w, yy - ca, z + s * r - c * w), (x + c * r - s * w, yy - ca, z + s * r + c * w)]; U += [(.3, 1), (.7, 1), (1, 0), (0, 0)]; F.append((q, q + 3, q + 2, q + 1))
    malla('h', V, F, U, 'copa', '#6f8f74')
def seto(x0, z0, x1, z1, h=.8, y=0.):
    """Seto recortado: cuerpo verde con hojas que le quitan lo cuadrado"""
    caja(x0, y, z0, x1, y + h - .06, z1, 'pasto', '#55704a'); COL.append([x0, z0, x1, z1, y + h]); V, U, F = [], [], []; L = max(x1 - x0, z1 - z0); al = (x1 - x0) > (z1 - z0)
    for k in range(int(L * 26)):
        a = rg.uniform(0, 1); b = rg.uniform(-.05, 1.05); yy = y + rg.uniform(.1, h) if rg.random() < .6 else y + h - .03; px, pz = (x0 + a * (x1 - x0), z0 + b * (z1 - z0)) if al else (x0 + b * (x1 - x0), z0 + a * (z1 - z0))
        if yy < y + h - .05: (pz, px) = ((z0 - .01 if b < .5 else z1 + .01), px) if al else (pz, (x0 - .01 if b < .5 else x1 + .01))
        v = rg.normal(size=3); v /= np.linalg.norm(v); w = np.cross(v, (0, 1, .2)); w /= np.linalg.norm(w); u = np.cross(v, w); s = rg.uniform(.11, .17); c = np.array((px, yy, pz)); q = len(V); V += [c - w * s - u * s, c + w * s - u * s, c + w * s + u * s, c - w * s + u * s]; U += [(0, 0), (1, 0), (1, 1), (0, 1)]; F.append((q, q + 1, q + 2, q + 3))
    malla('h', V, F, U, 'copa', '#8fae86')
def barda(x0, z0, x1, z1, h=1.25, c='#e2d5ba'):
    """Barda baja de piedra con remate; cierra el barrio sin taparlo"""
    g = .16; a, b, c_, d = min(x0, x1), min(z0, z1), max(x0, x1), max(z0, z1); hz = c_ - a > d - b; n = max(1, round((c_ - a if hz else d - b) / 14))
    for i in range(n):
        u0, u1 = i / n, (i + 1) / n; X0, X1 = (a + (c_ - a) * u0, a + (c_ - a) * u1) if hz else (a - g, a + g); Z0, Z1 = (b - g, b + g) if hz else (b + (d - b) * u0, b + (d - b) * u1)
        caja(X0, 0, Z0, X1, h, Z1, 'pared', c, sin='B', peso=.35); caja(X0 - (0 if hz else .05), h, Z0 - (.05 if hz else 0), X1 + (0 if hz else .05), h + .08, Z1 + (.05 if hz else 0), 'concreto', peso=.35)
    COL.append([a - g, b - g, c_ + g, d + g, 3.2])
def disco(x, z, r, y, mat, tin='#ffffff', r0=.001, n=44): torno(x, y, z, [(r0 + (r - r0) * i / 7, 0) for i in range(7, -1, -1)], mat, tin, n=n)
def muro4(x0, z0, x1, z1, y0, y1, mat, tin, sin='', peso=.35): caja(x0, y0, z0, x1, y1, z1, mat, tin, sin='AB' + sin, peso=peso)
def rotulo_(x, y, z, w, h, c='#ffffff'): caja(x - w / 2, y, z - .03, x + w / 2, y + h, z + .03, 'pintura', c)
# ---------- suelos ----------
trozos(-205, -92, -62, -8.5, .03, 'pasto'); trozos(-205, 8.5, -62, 57, .03, 'pasto'); trozos(-205, -8.5, -165, 8.5, .03, 'pasto')
trozos(-166, -5, -62, 5, .045, 'asfalto', p=9); trozos(AW, -50, AE, -5, .045, 'asfalto', p=8); trozos(AW, 5, AE, 52, .045, 'asfalto', p=8)
GX, GZ, GR_ = BA['glor']; FX_, FZ_, FR_ = BA['fondo']; disco(GX, GZ, GR_, .05, 'asfalto'); disco(FX_, FZ_, FR_, .05, 'asfalto')
NB = [(AE, -8.5, -62, -5), (-164, -8.5, AW, -5), (AE, 5, -91, 8.5), (-164, 5, AW, 8.5), (AE, -50, AE + 3, -8.5), (AW - 3, -50, AW, -8.5), (AE, 8.5, AE + 3, 50), (AW - 3, 8.5, AW, 50)]
for b in NB: acera(*b)
for x0, x1, z in ((AE, -62, -5), (-164, AW, -5), (AE, -91, 5), (-164, AW, 5)): s = .16 if z < 0 else -.16; caja(x0, AB, z - s, x1, AB + .015, z, 'granito', peso=.6)
for x in (AE, AW):
    s = .16 if x > AV else -.16
    for z0, z1 in ((-50, -8.5), (8.5, 50)): caja(x, AB, z0, x + s, AB + .015, z1, 'granito', peso=.6)
# la orilla del mar y el mirador
for i in range(6): a = -205 + i * 19.2; suelo(a, 57, a + 19.2, 66, .035, 'concreto', '#e6cf9f')
caja(-205, -2, 65.7, -90, .03, 66, 'concreto', sin='NAB', peso=.2); MX0, MZ0, MX1, MZ1 = BA['plaza']; caja(MX0, 0, MZ0, MX1, AB, MZ1, 'adoquin', sin='B'); PISO.append([MX0, MZ0, MX1, MZ1, AB])
for k in range(int((MX1 - MX0 - .6) / .42)): torno(MX0 + .5 + k * .42, AB, MZ1 - .35, [(.07, 0), (.07, .06), (.04, .12), (.075, .3), (.045, .52), (.07, .58), (.07, .64)], 'yeso', '#fff4e0', n=8)
caja(MX0, AB + .64, MZ1 - .47, MX1, AB + .78, MZ1 - .23, 'yeso', '#fff4e0'); COL.append([MX0, MZ1 - .5, MX1, MZ1, 2])
for x in (MX0, MX1): caja(x - .15, 0, MZ0 + .4, x + .15, 1.1, MZ1, 'pared', '#e9dcc0'); COL.append([x - .2, MZ0 + .4, x + .2, MZ1, 3])
for s in (-1, 1): pon('painted_wooden_bench', AV + s * 4.6, AB, 64.3, PI, 1, True, 1800); pon('painted_wooden_bench', AV + s * 10.6, AB, 64.3, PI, 1, True, 1800); farol(AV + s * 7.6, 63.6); palma(AV + s * 12.2, 55.2, rg.uniform(5.6, 6.4)); caja(AV + s * 12.2 - .6, AB, 54.6, AV + s * 12.2 + .6, AB + .32, 55.8, 'granito')
for x in np.arange(AW + .45, AE, 1.1): torno(x, .05, 52.35, [(.11, 0), (.11, .62), (.13, .66), (.12, .74), (.001, .8)], 'hierro', n=14); COL.append([x - .12, 52.23, x + .12, 52.47, .8])
# ---------- pintura de las calles ----------
W_ = '#d9d6cc'; AM = '#d8b24a'
for x in np.arange(-162, -62, 5):
    if not AW - 6 < x + 1.3 < AE + 6: suelo(x, -.07, x + 2.6, .07, .062, 'pintura', AM)
for z in list(np.arange(-46, -10, 5)) + list(np.arange(12, 49, 5)): suelo(AV - .06, z, AV + .06, z + 2.4, .062, 'pintura', W_)
for s in (-1, 1):
    for i in range(9): suelo(AW + .2 + i * .8, s * 6.9 - 1.3, AW + .6 + i * .8, s * 6.9 + 1.3, .062, 'pintura', W_)
    for i in range(12): suelo(AV + s * 5.4 - 1.3, -4.6 + i * .8, AV + s * 5.4 + 1.3, -4.2 + i * .8, .062, 'pintura', W_)
# glorieta: pasto, guarnición y un pino grande
torno(GX, .03, GZ, [(4.3, 0), (4.3, .17), (4.05, .17), (4.0, .11)], 'granito', n=40); disco(GX, GZ, 4.05, .15, 'pasto'); COL.append([GX - 3.3, GZ - 3.3, GX + 3.3, GZ + 3.3, .5]); pino(GX, GZ, 11.5, .1)
for k in range(9): a = k * 2 * PI / 9; pon('shrub_02', GX + math.cos(a) * 2.7, .14, GZ + math.sin(a) * 2.7, a, .62, meta=1500); luz(GX + math.cos(a) * 1.6, .4, GZ + math.sin(a) * 1.6, 20, (1, .8, .5), .05, viva=0) if k % 3 == 0 else None
# ---------- casas ----------
for i, c in enumerate(BA['casas']): casa_(i + 3, *c[:7])
# ---------- Torre Los Pinos ----------
x0, zf, W, PF = BA['torre']; f = Fren(x0, zf, 'S'); NP = 6; H0 = 4.0; HP = 3.05; H = H0 + NP * HP; CL, GRI, MAD = '#efe7d8', '#4a5257', '#b88a5c'; up = W / 2
van = [(up - 1.5, .12, up + 1.5, 3.1), (1.0, .7, 6.2, 3.1), (W - 6.2, .7, W - 1.0, 3.1)]; cols = [(1.1, 4.3), (5.3, 8.1), (W - 8.1, W - 5.3), (W - 4.3, W - 1.1)]
for p in range(NP): y = H0 + p * HP; van += [(a, y + .12, b, y + 2.42) for a, b in cols]
f.muro(W, H, van, 'pared', CL); f.c(0, 0, 0, W, .55, .05, 'granito'); f.c(-.05, H0 - .35, 0, W + .05, H0 - .1, .14, 'concreto', '#cfc8ba')
for u0, u1 in ((1.0, 6.2), (W - 6.2, W - 1.0)):
    f.vano(u0, .7, u1, 3.1, .18, 'pintura', GRI); f.q(u0, .7, u1, 3.1, -.18, 'e_ventana'); [f.c(u - .03, .7, -.17, u + .03, 3.1, -.1, 'pintura', GRI) for u in np.linspace(u0 + .03, u1 - .03, 4)]
# puertas de vidrio y marquesina de madera
f.vano(up - 1.5, .12, up + 1.5, 3.1, .3, 'pintura', GRI); f.q(up - 1.5, .12, up + 1.5, 3.1, -.3, 'e_calido'); [f.c(u - .035, .12, -.29, u + .035, 3.1, -.2, 'pintura', GRI) for u in (up - 1.46, up, up + 1.46)]; f.c(up - 1.5, 2.45, -.29, up + 1.5, 2.52, -.2, 'pintura', GRI); [f.c(up + s * .1 - .015, .9, -.2, up + s * .1 + .015, 1.7, -.15, 'laton') for s in (-1, 1)]
f.c(up - 2.6, 3.3, 0, up + 2.6, 3.52, 2.1, 'pintura', GRI); a, b = f.p(up - 2.5, 3.295, .1), f.p(up + 2.5, 3.295, 2.0); techo(a[0], a[2], b[0], b[2], 3.295, 'tabla', '#c89a68'); g = f.p(up, 3.2, 1.1); luz(g[0], g[1], g[2], 120, (1, .8, .52), tipo='AREA', tam=(4, 1.2), dir=(0, -1, 0)); [f.c(up + s * 2.45 - .05, AB, 1.95, up + s * 2.45 + .05, 3.3, 2.05, 'hierro') for s in (-1, 1)]
lzT = rg.random((NP, 4)) < .55
for p in range(NP):
    y = H0 + p * HP
    for q, (a, b) in enumerate(cols):
        f.vano(a, y + .12, b, y + 2.42, .2, 'pintura', GRI); f.q(a, y + .12, b, y + 2.42, -.2, 'e_ventana' if lzT[p][q] else 'vidrio'); [f.c(u - .03, y + .12, -.19, u + .03, y + 2.42, -.12, 'pintura', GRI) for u in (a + .03, (a + b) / 2, b - .03)]
        ba, bb = a - .3, b + .3; f.c(ba, y, 0, bb, y + .12, 1.25, 'concreto', '#e3ddd0')
        if (p + q) % 2: f.c(ba, y + .12, 1.19, bb, y + 1.08, 1.25, 'tabla', MAD); [f.c(u - .03, y + .12, 0, u + .03, y + 1.08, 1.19, 'tabla', MAD) for u in (ba + .03, bb - .03)]
        else:
            for k in range(13): u = ba + .05 + k * (bb - ba - .1) / 12; f.c(u - .011, y + .12, 1.2, u + .011, y + 1.02, 1.22, 'hierro', peso=.5)
            f.c(ba, y + 1.02, 1.17, bb, y + 1.07, 1.25, 'hierro', peso=.5); [f.c(u - .02, y + 1.02, 0, u + .02, y + 1.07, 1.2, 'hierro', peso=.5) for u in (ba + .02, bb - .02)]
        if (p * 3 + q) % 4 == 1: g = f.p(ba + .35, y + .12, .9); pon('potted_plant_04', g[0], g[1], g[2], p + q, 1.5, meta=900)
f.c(up - .7, H0, 0, up + .7, H + .3, .12, 'tabla', MAD)
caja(x0, 0, zf - PF, x0 + W, H, zf, 'pared', tonos(CL, .94), sin='S', peso=.4); COL.append([x0, zf - PF, x0 + W, zf, H]); caja(x0 - .1, H, zf - PF - .1, x0 + W + .1, H + .75, zf - PF + .15, 'pintura', GRI); caja(x0 - .1, H, zf - .15, x0 + W + .1, H + .75, zf + .1, 'pintura', GRI); [caja(x, H, zf - PF, x + .25, H + .75, zf, 'pintura', GRI) for x in (x0 - .1, x0 + W - .15)]
for p in range(NP + 1):  # costados: ventanas de las escaleras
    for s, d in ((x0 + W, 'E'), (x0, 'W')):
        l = Fren(s, zf - 6 if d == 'E' else zf - 9, d); y = .9 + p * HP + (0 if p == 0 else .9); l.c(0, y, 0, 1.4, y + 1.3, .02, 'e_ventana' if (p + (d == 'E')) % 3 == 0 else 'vidrio'); l.c(-.08, y - .08, 0, 1.48, y, .1, 'pintura', GRI)
caja(x0 + 7, H, zf - 11, x0 + 11, H + 2.4, zf - 7, 'pared', tonos(CL, .85), peso=.3); tinaco(x0 + 3, H, zf - 5); tinaco(x0 + 4.6, H, zf - 5)
for s in (-1, 1): c = x0 + up + s * 5.6; caja(c - 1.6, AB, -7.9, c + 1.6, AB + .45, -7.2, 'granito', col=True); [pon('shrub_02', c + k, AB + .42, -7.55, k, .6, meta=1500) for k in (-1, 0, 1)]
# ---------- Hotel Los Pinos ----------
xa, zf, W, PF = BA['hotel']; f = Fren(xa, zf, 'N'); NP = 3; H0 = 4.3; HP = 3.1; H = H0 + NP * HP; CO_, TE, CR = '#b5573c', '#1f4d45', '#f3e8d0'; up = W / 2
van = [(up - 1.7, .12, up + 1.7, 3.3)] + [(u, .8, u + 2.5, 3.3) for u in (1.2, 4.6, W - 7.1, W - 3.7)]; VC = [1.5 + k * (W - 4.6) / 5 for k in range(6)]
for p in range(NP): van += [(u, H0 + p * HP + .5, u + 1.6, H0 + p * HP + 2.3) for u in VC]
f.muro(W, H, van, 'ladrillo', '#f0c4ae'); f.c(0, 0, 0, W, .8, .06, 'granito'); [f.c(u - .3, .8, 0, u + .3, H, .14, 'pared', CR) for u in (.3, W - .3)]; f.c(0, H0 - .3, 0, W, H0 + .05, .22, 'pared', CR); f.c(-.15, H, -.2, W + .15, H + .5, .35, 'pared', CR); f.c(-.2, H + .5, -.25, W + .2, H + .6, .42, 'pintura', TE)
for u in (1.2, 4.6, W - 7.1, W - 3.7): f.vano(u, .8, u + 2.5, 3.3, .22, 'pared', CR); f.q(u, .8, u + 2.5, 3.3, -.22, 'e_ventana'); [f.c(a - .03, .8, -.2, a + .03, 3.3, -.13, 'pintura', TE) for a in (u + .03, u + 1.25, u + 2.47)]; f.c(u - .25, 2.85, 0, u + 2.75, 3.0, 1.0, 'pintura', TE); f.c(u - .25, 2.5, .94, u + 2.75, 2.85, 1.0, 'pintura', TE)
lzH = rg.random((NP, 6)) < .5
for p in range(NP):
    y = H0 + p * HP
    for q, u in enumerate(VC):
        ventana(f, u, y + .5, u + 1.6, y + 2.3, lzH[p][q], False, CR); f.c(u - .18, y + 2.3, 0, u + 1.78, y + 2.5, .12, 'pared', CR)
        for s in (u - .5, u + 1.68): f.c(s, y + .5, 0, s + .42, y + 2.3, .05, 'pintura', TE)
        f.c(u - .1, y + .22, .03, u + 1.7, y + .46, .26, 'tabla', '#8a5a38')
        for k in range(8): esfera(*f.p(u + .04 + k * .22, y + .5 + .03 * (k % 2), .15), .1, 'pintura', ('#4c7f46', '#d1473c', '#55914f', '#e9b0b8')[(k + q + p) % 4], n=7)
f.vano(up - 1.7, .12, up + 1.7, 3.3, .35, 'pared', CR); f.q(up - 1.7, .12, up + 1.7, 3.3, -.35, 'e_dorado'); [f.c(a - .04, .12, -.34, a + .04, 3.3, -.25, 'laton') for a in (up - 1.66, up - .05, up + .05, up + 1.66)]; f.c(up - 1.7, 2.5, -.34, up + 1.7, 2.58, -.25, 'laton')
f.c(up - 3, 3.55, 0, up + 3, 3.9, 3.1, 'pintura', TE); f.c(up - 3.05, 3.5, 0, up + 3.05, 3.55, 3.15, 'laton'); a, b = f.p(up - 2.8, 3.495, .1), f.p(up + 2.8, 3.495, 3.0); techo(min(a[0], b[0]), min(a[2], b[2]), max(a[0], b[0]), max(a[2], b[2]), 3.495, 'e_calido'); g = f.p(up, 3.4, 1.6); luz(g[0], g[1], g[2], 190, (1, .76, .45), tipo='AREA', tam=(5, 2.4), dir=(0, -1, 0))
for s in (-1, 1): g = f.p(up + s * 2.8, 0, 2.9); torno(g[0], AB, g[2], [(.16, 0), (.16, .1), (.08, .2), (.07, 3.3)], 'laton', n=16); COL.append([g[0] - .15, g[2] - .15, g[0] + .15, g[2] + .15, 3]); g = f.p(up + s * 2.4, 0, .5); pon('planter_box_02', g[0], AB, g[2], 0, 1, True, 1500); pon('potted_plant_04', g[0], AB + .35, g[2], s, 1.9, meta=1500)
g0, g1 = f.p(up - 1.2, 0, .1), f.p(up + 1.2, 0, 3.2); caja(g0[0], AB, g0[2], g1[0], AB + .012, g1[2], 'terciopelo', sin='B')
caja(xa - W, 0, zf, xa, H, zf + PF, 'ladrillo', '#e2b6a0', sin='N', peso=.35); COL.append([xa - W, zf, xa, zf + PF, H]); suelo(xa - W, zf, xa, zf + PF, H + .01, 'concreto'); tinaco(xa - 4, H, zf + 7)
g = f.p(W - 1.1, 0, .9); pon('painted_wooden_bench', f.p(3.6, 0, .55)[0], AB, f.p(3.6, 0, .55)[2], PI, 1, True, 1800); pon('painted_wooden_bench', f.p(W - 3.6, 0, .55)[0], AB, f.p(W - 3.6, 0, .55)[2], PI, 1, True, 1800)
# ---------- Residencia del Bosque ----------
x0, zf, W = BA['resi']; f = Fren(x0, zf, 'S'); H = 6.6; PF = 11; BL, MD, PZ = '#f2efe8', '#a97c50', '#5b6063'
f.muro(W, 3.3, [(7.3, .12, 8.7, 2.7), (1.0, .12, 5.6, 2.6), (10, .3, 15, 2.8)], 'pared', BL); f.muro(W, H, [(1.2, 4.1, 5.4, 6.0), (10, 3.9, 15, 6.1)], 'pared', BL, h0=3.3)
f.vano(1.0, .12, 5.6, 2.6, .18, 'pintura', PZ)
for k in range(8): f.c(1.0, .12 + k * .31, -.18, 5.6, .41 + k * .31, -.13, 'tabla', MD)
f.vano(7.3, .12, 8.7, 2.7, .22, 'pintura', PZ); f.c(7.3, .12, -.24, 8.7, 2.7, -.18, 'puerta', '#6b4428'); f.c(8.45, .7, -.18, 8.5, 2.0, -.12, 'laton')
for a in ((10, .3, 15, 2.8), (1.2, 4.1, 5.4, 6.0), (10, 3.9, 15, 6.1)): f.vano(*a, .2, 'pintura', PZ); f.q(*a, -.2, 'e_ventana' if a[0] > 9 else 'vidrio'); [f.c(u - .03, a[1], -.19, u + .03, a[3], -.12, 'pintura', PZ) for u in np.linspace(a[0] + .03, a[2] - .03, 4)]
f.c(6.2, .12, .01, 6.9, 6.5, .1, 'adoquin', '#cabfae'); f.c(9.1, .12, .01, 9.7, 6.5, .1, 'adoquin', '#cabfae'); f.c(.6, 3.15, 0, 9.5, 3.4, 1.9, 'pared', BL); f.c(9.6, 3.35, 0, 15.5, 3.5, 1.5, 'pared', BL); f.c(9.6, 3.5, 1.46, 15.5, 4.4, 1.5, 'cristal'); f.c(9.6, 4.4, 1.44, 15.5, 4.45, 1.52, 'acero'); f.c(-.4, H, -PF, W + .4, H + .28, .9, 'pared', BL, peso=.5); a, b = f.p(.8, 3.145, .15), f.p(9.3, 3.145, 1.8); techo(a[0], a[2], b[0], b[2], 3.145, 'tabla', MD)
for u in (3.3, 8.0): g = f.p(u, 3.05, .9); luz(*g, 26, (1, .78, .5), .05); f.c(u - .1, 3.1, .8, u + .1, 3.145, 1.0, 'e_lampara')
caja(x0, 0, zf - PF, x0 + W, H, zf, 'pared', tonos(BL, .95), sin='S', peso=.35); COL.append([x0, zf - PF, x0 + W, zf, H]); suelo(x0 + 1, zf, x0 + 5.6, -8.5, .05, 'concreto'); suelo(x0 + 7.2, zf, x0 + 8.8, -8.5, .05, 'granito')
for a, b in ((x0, x0 + .9), (x0 + 5.8, x0 + 7.0), (x0 + 9, x0 + W)): seto(a, -9.1, b, -8.65, .75)
pino(x0 + 15.4, -10.9, 4.6); pon('shrub_02', x0 + 11, .03, -10.4, 1, .9, meta=2000)
# ---------- Gasolinera La Bomba ----------
GA = BA['gas']; gx0, gz0, gx1, gz1 = GA; ROJ, NAR = '#c4281f', '#f2b134'; trozos(gx0, gz0, gx1, gz1, .05, 'concreto', '#cfcdc6', 7); PISO.append([gx0, gz0, gx1, gz1, .05])
IZ = 14.0; BOM = []
for x in (-83, -71):  # isleta, columna y bomba de cada lugar
    caja(x - 3.4, .05, IZ - .5, x + 3.4, .2, IZ + .5, 'concreto', '#e7e3d8', col=True); [caja(x + s * 3.4 - .1, .05, IZ - .52, x + s * 3.4 + .1, .21, IZ + .52, 'pintura', NAR) for s in (-1, 1)]
    for s in (-1, 1):
        caja(x + s * 2.6 - .2, .2, IZ - .2, x + s * 2.6 + .2, 4.6, IZ + .2, 'pintura', '#efeadf'); caja(x + s * 2.6 - .21, .2, IZ - .21, x + s * 2.6 + .21, 1.2, IZ + .21, 'pintura', ROJ)
        torno(x + s * 3.7, .05, IZ, [(.09, 0), (.09, .85), (.001, .92)], 'pintura', NAR, n=14); COL.append([x + s * 3.7 - .1, IZ - .1, x + s * 3.7 + .1, IZ + .1, 1])
    caja(x - .55, .2, IZ - .3, x + .55, 2.05, IZ + .3, 'pintura', '#f1ede2'); caja(x - .58, 2.05, IZ - .33, x + .58, 2.42, IZ + .33, 'pintura', ROJ); caja(x - .57, .2, IZ - .32, x + .57, .42, IZ + .32, 'pintura', '#2a2d31'); COL.append([x - .6, IZ - .4, x + .6, IZ + .4, 2.4]); BOM.append([x, .2, IZ - .3])
    pon('wooden_bucket_01', x + 1.5, .2, IZ, 0, .9, meta=900); pon('metal_trash_can', x - 1.55, .2, IZ, 0, .8, meta=900)
CX0, CX1, CZ0, CZ1, CY = -89.5, -64.5, 7.6, 18.6, 4.6
caja(CX0, CY, CZ0, CX1, CY + .9, CZ1, 'pintura', '#f4f0e6', sin='B', peso=.6); caja(CX0 - .03, CY + .28, CZ0 - .03, CX1 + .03, CY + .62, CZ1 + .03, 'pintura', ROJ, sin='AB'); caja(CX0 - .02, CY + .66, CZ0 - .02, CX1 + .02, CY + .74, CZ1 + .02, 'pintura', NAR, sin='AB'); techo(CX0, CZ0, CX1, CZ1, CY, 'pintura', '#ece8de')
for x in (-86, -80, -74, -68):
    for z in (10.6, 16): caja(x - .75, CY - .05, z - .35, x + .75, CY - .005, z + .35, 'blanco', sin='A'); techo(x - .68, z - .28, x + .68, z + .28, CY - .055, 'e_blanco'); luz(x, CY - .12, z, 230, (.93, .97, 1), tipo='AREA', tam=(1.3, .55), dir=(0, -1, 0))
for s in (-1, 1):  # flechas del piso
    x = -77 + s * 11; suelo(x - .8, 10.9, x + .5, 11.1, .065, 'pintura', W_)
# la tienda
tx0, tx1, tz0, tz1 = -88, -66, 21, 27; f = Fren(tx1, tz0, 'N'); W = tx1 - tx0; f.muro(W, 3.9, [(1, .5, 8, 2.9), (9.6, .07, 11.8, 2.9), (13.4, .5, 21, 2.9)], 'pared', '#f0e8d6'); f.c(0, 0, 0, W, .5, .05, 'pintura', ROJ, sin='')
for a in ((1, .5, 8, 2.9), (13.4, .5, 21, 2.9)):
    f.vano(*a, .15, 'pintura', '#3a3d41'); f.c(a[0], a[1], -.18, a[2], a[3], -.15, 'cristal'); [f.c(u - .03, a[1], -.16, u + .03, a[3], -.1, 'pintura', '#3a3d41') for u in np.linspace(a[0] + .03, a[2] - .03, 5)]
    g0, g1 = f.p(a[0], 0, -1.6), f.p(a[2], 0, -1.5); X = sorted((g0[0], g1[0])); caja(X[0], .07, g0[2], X[1], 2.4, g1[2] + .3, 'blanco')
    for y in (.5, 1.0, 1.5, 2.0):
        n = int((X[1] - X[0]) / .17)
        for k in range(n): h = .2 + .12 * ((k * 7 + int(y * 10)) % 3) / 2; c = ('#c8372d', '#e8b53a', '#2f7d4f', '#2e6fa8', '#f0ece0', '#d9742c', '#7c4a8c')[(k // 3 + int(y * 2)) % 7]; caja(X[0] + k * .17 + .02, y, g1[2] - .36, X[0] + k * .17 + .15, y + h, g1[2] - .12, 'pintura', c, sin='BSEO', peso=.35)
        caja(X[0], y - .03, g1[2] - .4, X[1], y, g1[2], 'acero', peso=.5)
f.vano(9.6, .07, 11.8, 2.9, .2, 'pintura', '#3a3d41'); f.c(9.6, .07, -.2, 11.8, 2.9, -.17, 'cristal'); [f.c(u - .03, .07, -.19, u + .03, 2.9, -.12, 'acero') for u in (9.63, 10.7, 11.77)]; f.c(0, 3.0, 0, W, 3.9, .25, 'pintura', ROJ); f.c(0, 2.94, 0, W, 3.0, .27, 'pintura', NAR)
caja(tx0, 0, tz0, tx0 + .2, 3.9, tz1, 'pared', '#e6ddca'); caja(tx1 - .2, 0, tz0, tx1, 3.9, tz1, 'pared', '#e6ddca'); caja(tx0, 0, tz1 - .2, tx1, 3.9, tz1, 'pared', '#e6ddca'); suelo(tx0, tz0, tx1, tz1, .07, 'mosaico'); techo(tx0, tz0, tx1, tz1, 3.3, 'yeso'); suelo(tx0, tz0, tx1, tz1, 3.9, 'concreto'); COL.append([tx0, tz0 - .02, tx1, tz1, 4]); tinaco(-69, 3.9, 25)
for x in (-84, -77, -70): caja(x - 1.1, 3.2, 22.6, x + 1.1, 3.28, 22.9, 'blanco'); techo(x - 1.05, 22.63, x + 1.05, 22.87, 3.195, 'e_blanco'); luz(x, 3.1, 22.7, 130, (.95, .98, 1), tipo='AREA', tam=(2.1, .25), dir=(0, -1, -.25))
# precios en la orilla
px, pz = -64.3, 6.4; caja(px - .14, .05, pz - .9, px + .14, 5.4, pz - .7, 'pintura', '#efeadf'); caja(px - .14, .05, pz + .7, px + .14, 5.4, pz + .9, 'pintura', '#efeadf'); caja(px - .17, 2.3, pz - 1.0, px + .17, 5.5, pz + 1.0, 'pintura', '#1d2226'); caja(px - .2, 5.5, pz - 1.05, px + .2, 6.3, pz + 1.05, 'pintura', ROJ); COL.append([px - .2, pz - 1, px + .2, pz + 1, 5])
caja(-90.6, .05, 20.4, -89.2, 1.5, 21.6, 'pintura', '#2f6a86', col=True); torno(-90.2, 1.5, 21, [(.12, 0), (.12, .2), (.001, .25)], 'acero', n=12); pon('propane_tank', -65, .05, 20.3, 0, 1, True, 1200)
seto(gx0, 20.2, gx0 + .5, 27, .7); seto(-64.6, 21, -64.1, 27, .7)
# ---------- Pizzería La Leña ----------
xa, zf, W = BA['pizza']; f = Fren(xa, zf, 'N'); H = 4.5; VP, CRP = '#24503f', '#f4ead4'; f.muro(W, H, [(.9, 1.0, 11.1, 3.15)], 'ladrillo', '#e9c2a8'); f.vano(.9, 1.0, 11.1, 3.15, .25, 'tabla', '#a97850'); f.c(0, 0, 0, W, .95, .04, 'pintura', VP); f.c(.7, .95, -.55, 11.3, 1.03, .28, 'marmolB'); f.c(-.05, H, -.2, W + .05, H + .5, .1, 'pintura', VP); f.c(-.1, H + .5, -.25, W + .1, H + .57, .15, 'pintura', CRP)
for k in range(24): f.c(k * .5, 3.02, 1.34, k * .5 + .5, 3.26, 1.4, 'pintura', VP if k % 2 else CRP)
for k in range(24): a = f.p(k * .5, 3.62, .02); cuad(a + f.U * 0, f.U, (f.N * 1.36 + np.array((0, -.36, 0))) / math.hypot(1.36, .36), .5, math.hypot(1.36, .36), 'pintura', VP if k % 2 else CRP); cuad(a + f.U * .5 + np.array((0, -.006, 0)), -f.U, (f.N * 1.36 + np.array((0, -.36, 0))) / math.hypot(1.36, .36), .5, math.hypot(1.36, .36), 'pintura', VP if k % 2 else CRP)
xb = xa - W; ZP = 18.5; caja(xb, 0, 8.75, xa, .06, ZP, 'mosaico', sin='B'); PISO.append([xb, 8.75, xa, ZP, .06]); caja(xb, 0, 8.75, xb + .15, 3.6, ZP, 'ladrillo', '#e3bda4'); caja(xa - .15, 0, 8.75, xa, 3.6, ZP, 'ladrillo', '#e3bda4'); b = Fren(xa, 17.2, 'N'); b.muro(W, 3.6, [], 'azulejo', '#f3efe2'); techo(xb, 8.5, xa, ZP, 3.6, 'tabla', '#b98a62'); suelo(xb, 8.7, xa, ZP, H, 'concreto'); caja(xb, 0, 17.25, xa, H, ZP, 'pared', '#d9b79c', sin='N', peso=.3)
for k in range(7): x = xb + .6 + k * (W - 1.2) / 6; caja(x - .09, 3.36, 8.8, x + .09, 3.6, 17.2, 'nogal', '#8a6242', sin='A')
for x, _ in PU['pizza']['pu']:  # mesa de mármol y horno de leña de cada lugar
    caja(x - 1.25, .06, 10.05, x + 1.25, .9, 10.95, 'nogal', '#9c7048', col=True); caja(x - 1.35, .9, 9.95, x + 1.35, .97, 11.05, 'marmolB')
    hz = 15.9; caja(x - 1.35, .06, hz - 1.15, x + 1.35, .98, 17.2, 'ladrillo', '#d9a080', col=True); caja(x - 1.4, .98, hz - 1.2, x + 1.4, 1.06, 17.2, 'granito')
    n = 26; V, U, F = [], [], []; R0 = 1.18  # bóveda con boca al norte
    for j in range(11):
        e = j / 10 * PI / 2
        for k in range(n + 1): a = k / n * 2 * PI; V.append((x + math.sin(a) * math.cos(e) * R0, 1.06 + math.sin(e) * 1.05, hz + .05 + math.cos(a) * math.cos(e) * 1.05)); U.append((k / n * 3, j / 5))
    for j in range(10):
        for k in range(n):
            a = (k + .5) / n * 2 * PI
            if math.cos(a) < -.86 and j < 4: continue
            q = j * (n + 1) + k; F.append((q, q + 1, q + n + 2, q + n + 1))
    malla('horno', V, F, U, 'pared', '#efe3cf'); malla('horno', [(x + (a - x) * .93, 1.06 + (c - 1.06) * .93, hz + .05 + (d - hz - .05) * .93) for a, c, d in V], [q[::-1] for q in F], U, 'ladrillo', '#8a5a44')
    def medio(r, z, n=28): return [(x + math.cos(t) * r, 1.06 + math.sin(t) * r, z) for t in np.linspace(0, PI, n)]
    def faja(a, b, mt, tn, rep=1.0):  # tira entre dos medios aros: el cuello que remata la boca
        k = len(a); malla('horno', a + b, [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)], [(i / 6 * rep, 0) for i in range(k)] + [(i / 6 * rep, .4) for i in range(k)], mt, tn)
    faja(medio(.5, hz - 1.0), medio(.77, hz - 1.0), 'pared', '#efe3cf'); faja(medio(.77, hz - 1.0), medio(.77, hz - .5), 'pared', '#efe3cf'); faja(medio(.5, hz - .45), medio(.5, hz - 1.0), 'ladrillo', '#8a5a44')
    for k in range(15):  # el arco: quince ladrillos en cuña, cada uno con su tono
        ta_, tb_ = PI * k / 15 + .012, PI * (k + 1) / 15 - .012; cu_ = [(x + math.cos(t) * r, 1.062 + math.sin(t) * r, z) for z in (hz - 1.08, hz - .9) for r in (.49, .64) for t in (ta_, tb_)]
        pv_, pu_, pf_ = [], [], []
        for ca_ in ((0, 1, 3, 2), (2, 3, 7, 6), (4, 5, 1, 0), (0, 2, 6, 4), (1, 5, 7, 3)): b = len(pv_); pv_ += [cu_[v] for v in ca_]; pu_ += [(k * .37, .05), (k * .37 + .12, .05), (k * .37 + .12, .1), (k * .37, .1)]; pf_.append((b, b + 1, b + 2, b + 3))
        malla('horno', pv_, pf_, pu_, 'concreto', ('#b5694a', '#a65a3e', '#c07c5a')[k * 7 % 3], suave=False)
    suelo(x - .62, hz - .95, x + .62, hz + .85, 1.065, 'ladrillo', '#b88a70')
    torno(x, 2.0, hz + .2, [(.2, 0), (.17, .3), (.17, 1.6)], 'pintura', '#2a2c2e', n=20); luz(x + .5, 1.3, hz + .45, 42, (1, .46, .16), .1); luz(x, 1.5, hz - .5, 12, (1, .6, .3), .05, viva=0)
    for k in range(5): tubo([(x + .35 + (k % 3) * .13, 1.12 + (k // 3) * .1, hz + .25 + .02 * k), (x + .5 + (k % 3) * .13, 1.13 + (k // 3) * .1, hz + .75)], .045, 'tronco', '#7a5136', n=7)
    for s in (-1, 1):
        for k in range(9): tubo([(x + s * 1.12 + ((k % 3) - 1) * .12, .2 + (k // 3) * .12, hz - 1.5), (x + s * 1.12 + ((k % 3) - 1) * .12, .2 + (k // 3) * .12, hz - 1.17)], .055, 'tronco', '#e0b98a', n=7)
    caja(x - .9, 3.24, 11.1, x + .9, 3.32, 11.3, 'negro'); techo(x - .85, 11.12, x + .85, 11.28, 3.235, 'e_calido'); luz(x, 3.1, 11.1, 150, (1, .84, .6), tipo='AREA', tam=(1.7, .2), dir=(0, -1, -.12))
caja(-98.75, .06, 12.2, -98.05, 1.9, 17.1, 'tabla', '#b08058', col=True); [caja(-98.78, y, 12.3, -98.02, y + .03, 17.0, 'nogal') for y in (.5, 1.0, 1.5)]; [torno(-98.06 + 0 * k, 1.53, 12.7 + k * .5, [(.001, 0), (.09, 0), (.1, .16), (.085, .2), (.001, .21)], 'pintura', ('#c4331f', '#d8a23a', '#5d8a3c')[k % 3], n=14) for k in range(0)]
COL += [[xb, 8.2, xa, 9.05, 4], [xb - .05, 8.5, xb + .2, ZP, 4], [xa - .2, 8.5, xa + .05, ZP, 4], [xb, 17.1, xa, ZP, 4]]
for x in (-94.2, -102.6): pon('round_wooden_table_01', x, AB, 6.35, 0, .7, True, 1500); [pon('plastic_monobloc_chair_01', x + math.cos(a) * .75, AB, 6.35 + math.sin(a) * .62, PI / 2 - a + PI, 1, meta=1500) for a in (.3, 2.6)]
# ---------- Obra La Viga ----------
ox0, oz0, ox1, oz1 = BA['obra']; trozos(ox0, oz0, ox1, oz1, .05, 'concreto', '#b79c78', 8); NA, GA_ = '#e8862a', '#8f9498'; gx = PU['obra']['p'][0]
for a, b in ((ox0, gx - 3), (gx + 3, ox1)):  # tapiales con franja y malla naranja
    n = round((b - a) / 1.2)
    for k in range(n): u0, u1 = a + (b - a) * k / n, a + (b - a) * (k + 1) / n; caja(u0 + .02, .05, oz1 - .1, u1 - .02, 2.0, oz1 - .04, 'lamina', '#e9e4d8' if k % 2 else '#dcd6c8', sin='B', peso=.6)
    caja(a, 1.35, oz1 - .03, b, 1.6, oz1 - .01, 'pintura', NA); COL.append([a, oz1 - .2, b, oz1, 3])
for x in (ox0, ox1): caja(x - .04, .05, oz0, x + .04, 1.9, oz1, 'lamina', '#dcd6c8', sin='B', peso=.5); COL.append([x - .15, oz0, x + .15, oz1, 3])
COL.append([ox0, oz0 - .15, ox1, oz0 + .15, 3]); caja(ox0, .05, oz0 - .04, ox1, 1.9, oz0 + .04, 'lamina', '#dcd6c8', sin='B', peso=.5); COL.append([ox0, -24, ox1, -22.5, 3])
for s in (-1, 1): caja(gx + s * 3 - .08, .05, oz1 - .15, gx + s * 3 + .08, 3.3, oz1 + .01, 'pintura', NA)
caja(gx - 3.1, 3.3, oz1 - .16, gx + 3.1, 3.45, oz1 + .02, 'pintura', NA)
bx0, bx1, bz0, bz1 = -148.6, -137.4, -29, -23  # la estructura: tres pisos terminados
for p in range(4):
    y = p * 3.2
    if p: caja(bx0 - .2, y - .26, bz0 - .2, bx1 + .2, y, bz1 + .2, 'concreto', '#bdb9af')
    if p < 3:
        for i in range(5):
            for z in (bz0 + .2, bz1 - .2): x = bx0 + .2 + (bx1 - bx0 - .4) * i / 4; caja(x - .2, y + .02, z - .2, x + .2, y + 2.94, z + .2, 'concreto', '#aeaaa0')
        for i in range(4):
            x = bx0 + .4 + (bx1 - bx0 - .4) * i / 4; w = (bx1 - bx0 - .4) / 4 - .4
            if (i + p) % 3 != 1: caja(x, y + .02, bz1 - .32, x + w, y + (1.1 if (i * 2 + p) % 3 else 2.94), bz1 - .14, 'ladrillo', '#dba588')
        for x in (bx0 + 3, bx1 - 3): luz(x, y + 2.6, -26, 60, (1, .86, .62), .08, viva=0); esfera(x, y + 2.65, -26, .07, 'e_calido', n=10)
caja(bx0, 0, bz0, bx1, .08, bz1, 'concreto'); COL.append([bx0 - .2, bz0, bx1 + .2, bz1, 10])
for x in np.arange(bx0 - .15, bx1 + .3, 2.8):  # andamio del frente
    for z in (bz1 + .35, bz1 + 1.2): tubo([(x, .05, z), (x, 10.4, z)], .028, 'pintura', '#c8a23a', n=6)
for y in (3.3, 6.5, 9.7):
    caja(bx0 - .2, y - .06, bz1 + .3, bx1 + .2, y, bz1 + 1.25, 'tabla', '#b08a5c')
    for z in (bz1 + 1.2,):
        for h in (.5, 1.0): tubo([(bx0 - .2, y + h, z), (bx1 + .2, y + h, z)], .02, 'pintura', '#c8a23a', n=5)
# la torre de la grúa, su pluma y su contrapluma
TX, TZ, TY = -128.3, -26, 22.5; GRU = '#e9a81f'; m = .62
caja(TX - 1.5, .05, TZ - 1.5, TX + 1.5, .6, TZ + 1.5, 'concreto', '#a8a49a', col=True)
for sx in (-1, 1):
    for sz in (-1, 1): caja(TX + sx * m - .07, .6, TZ + sz * m - .07, TX + sx * m + .07, TY, TZ + sz * m + .07, 'pintura', GRU, sin='B')
for k in range(15):
    y0 = .6 + k * (TY - .6) / 15; y1 = y0 + (TY - .6) / 15
    for a, b in (((-m, -m), (m, -m)), ((m, -m), (m, m)), ((m, m), (-m, m)), ((-m, m), (-m, -m))): tubo([(TX + a[0], y0, TZ + a[1]), (TX + b[0], y1, TZ + b[1])], .032, 'pintura', GRU, n=5); tubo([(TX + a[0], y1, TZ + a[1]), (TX + b[0], y1, TZ + b[1])], .028, 'pintura', GRU, n=5)
caja(TX - .9, TY, TZ - .9, TX + .9, TY + .5, TZ + .9, 'pintura', GA_); caja(TX - 2.3, TY + .1, TZ + .75, TX - .5, TY + 1.95, TZ + 2.1, 'pintura', '#f0ece0'); caja(TX - 2.33, TY + .8, TZ + .9, TX - 2.3, TY + 1.8, TZ + 1.95, 'vidrio'); caja(TX - 2.15, TY + .8, TZ + 2.1, TX - .65, TY + 1.8, TZ + 2.13, 'vidrio')
J0, J1, JY = -151.5, TX + 7.5, TY + 1.1
for z in (TZ - .55, TZ + .55): caja(J0, JY - .07, z - .06, TX + .8, JY + .07, z + .06, 'pintura', GRU, peso=.5); caja(TX + .8, JY - .07, z - .06, J1, JY + .07, z + .06, 'pintura', GRU, peso=.5)
caja(J0 + .6, JY + 1.0, TZ - .05, TX, JY + 1.1, TZ + .05, 'pintura', GRU, peso=.5); K = 20
for k in range(K):
    a = J0 + (TX - J0) * k / K; b = J0 + (TX - J0) * (k + 1) / K; mid = (a + b) / 2
    for z in (TZ - .55, TZ + .55): tubo([(a, JY, z), (mid, JY + 1.05, TZ), (b, JY, z)], .026, 'pintura', GRU, n=5)
    tubo([(a, JY, TZ - .55), (a, JY, TZ + .55)], .025, 'pintura', GRU, n=5)
caja(J1 - 2.6, JY - 1.7, TZ - .6, J1 - .4, JY + .1, TZ + .6, 'concreto', '#9a968c'); [tubo([(TX + s * .4, JY, TZ + t * .4), (TX, JY + 4.6, TZ)], .05, 'pintura', GRU, n=6) for s in (-1, 1) for t in (-1, 1)]; tubo([(TX, JY + 4.5, TZ), (J0 + 7, JY + 1.1, TZ)], .03, 'hierro', n=5); tubo([(TX, JY + 4.5, TZ), (J1 - 1.5, JY + .1, TZ)], .03, 'hierro', n=5); esfera(TX, JY + 4.75, TZ, .14, 'e_rojo', n=12); esfera(J0, JY + .3, TZ, .11, 'e_rojo', n=12)
# lo que hay en el piso
for k in range(3): caja(-147.5 + k * 3.3, .05, -20.6, -145.0 + k * 3.3, .2, -19.5, 'tabla', '#a98660'); caja(-147.4 + k * 3.3, .2, -20.5, -145.1 + k * 3.3, .9, -19.6, ('ladrillo', 'concreto', 'tabla')[k], ('#d79a7c', '#c5c1b6', '#c7a070')[k], col=True)
for k in range(9): tubo([(-136.4, .14 + (k // 5) * .09, -19.4 - (k % 5) * .1), (-131.2, .14 + (k // 5) * .09, -19.4 - (k % 5) * .1)], .045, 'hierro', n=7)
COL.append([-136.5, -20, -131.1, -19.2, .5]); [pon('concrete_road_barrier', x, .05, -11.2, 0, 1, True, 900) for x in (-148, -145.6, -130.2, -127.9)]; caja(-149.4, .05, -17.5, -144.4, 2.7, -14.6, 'lamina', '#d8dfe2', col=True); f = Fren(-149.4, -14.6, 'S'); f.c(.5, .9, 0, 1.9, 1.9, .03, 'e_ventana'); f.c(3.2, .1, 0, 4.1, 2.2, .04, 'pintura', NA); caja(-149.5, 2.7, -17.6, -144.3, 2.82, -14.5, 'pintura', GA_)
# el pupitre del control remoto, junto a la entrada
for x, _ in PU['obra']['pu']: caja(x - .3, .05, -10.9, x + .3, 1.0, -10.6, 'pintura', '#33383d', col=True); caja(x - .36, 1.0, -11.0, x + .36, 1.07, -10.5, 'pintura', NA)
for x in (-149.6, -126.4): z = -12.5; tubo([(x, 0, z), (x, 7.6, z)], [.1, .06], 'hierro', n=8); caja(x - .5, 7.5, z - .3, x + .5, 7.75, z + .1, 'hierro'); techo(x - .45, z - .26, x + .45, z + .06, 7.495, 'e_blanco'); luz(x, 7.4, z - .3, 2600, (1, .95, .86), tipo='SPOT', tam=2.2, dir=(.55 if x < -140 else -.55, -1, -.9), r=.25); LUC[-1][3] = 500; COL.append([x - .15, z - .15, x + .15, z + .15, 7])
# ---------- Parque Los Pinos ----------
qx0, qz0, qx1, qz1 = BA['parque']; cx, cz = (qx0 + qx1) / 2, -22.0; CAM = '#d8c6a4'
suelo(cx - 1.5, cz + 5, cx + 1.5, qz1, .05, 'concreto', CAM); suelo(qx0 + 1, cz - 1.2, cx - 5, cz + 1.2, .05, 'concreto', CAM); suelo(cx + 5, cz - 1.2, qx1 - 1, cz + 1.2, .05, 'concreto', CAM); disco(cx, cz, 5.6, .055, 'adoquin')
# kiosco: base de ocho lados, columnas, barandal y techo de cobre
k8 = [(cx + math.cos(k * PI / 4 + PI / 8) * 2.9, cz + math.sin(k * PI / 4 + PI / 8) * 2.9) for k in range(8)]; torno(cx, .05, cz, [(3.3, 0), (3.3, .5), (3.15, .55), (.001, .55)], 'granito', n=8, a0=PI / 8); torno(cx, .605, cz, [(3.1, 0), (.001, 0)], 'tabla', '#c39a6c', n=8, a0=PI / 8); COL.append([cx - 2.9, cz - 2.9, cx + 2.9, cz + 2.9, 4])
for k, (x, z) in enumerate(k8):
    torno(x, .6, z, [(.13, 0), (.13, .1), (.07, .16), (.055, 2.5), (.1, 2.58), (.14, 2.66)], 'pintura', '#f2ead6', n=12); a, b = k8[(k + 1) % 8]
    for h in (.75, 1.45): tubo([(x, h, z), (a, h, b)], .025, 'hierro', n=6)
    for t in range(1, 9): u = x + (a - x) * t / 9; v = z + (b - z) * t / 9; tubo([(u, .75, v), (u, 1.45, v)], .012, 'hierro', n=4)
    tubo([(x, 3.2, z), (a, 3.2, b)], .08, 'pintura', '#f2ead6', n=8)
torno(cx, 3.24, cz, [(3.55, 0), (3.5, .1), (2.2, .75), (1.0, 1.5), (.45, 2.1), (.4, 2.5), (.001, 2.5)], 'pintura', '#3f7f73', n=8, a0=PI / 8); torno(cx, 3.235, cz, [(.001, .0), (3.5, 0)], 'pintura', '#f2ead6', n=8, a0=PI / 8); torno(cx, 5.7, cz, [(.16, 0), (.2, .15), (.05, .35), (.001, .7)], 'laton', n=12); luz(cx, 3.0, cz, 110, (1, .76, .45), .2); esfera(cx, 3.05, cz, .12, 'e_lampara', n=12)
# fuente
fx, fz = cx - 8.3, cz + 7.6; torno(fx, .04, fz, [(1.9, 0), (1.9, .5), (1.75, .56), (1.62, .5), (1.62, .28), (.001, .28)], 'granito', n=36); torno(fx, .3, fz, [(.28, 0), (.18, .2), (.14, .7), (.75, .95), (.8, 1.02), (.7, 1.0), (.1, .9), (.09, 1.3), (.28, 1.42), (.3, 1.47), (.001, 1.44)], 'granito', '#f2ead6', n=26); torno(fx, .44, fz, [(1.63, 0), (.001, 0)], 'vidrio', '#5fb4c4', n=30); COL.append([fx - 1.8, fz - 1.8, fx + 1.8, fz + 1.8, 1]); [luz(fx + math.cos(a) * 1.2, .5, fz + math.sin(a) * 1.2, 10, (.6, .9, 1), .05, viva=0) for a in (0, 2.1, 4.2)]
# juegos: resbaladilla y columpios
rx, rz = cx + 8.2, cz + 7.2; [caja(rx + a - .05, .04, rz + b - .05, rx + a + .05, 2.6, rz + b + .05, 'pintura', '#2f6fb0') for a in (-.5, .5) for b in (-.5, .5)]; caja(rx - .6, 1.45, rz - .6, rx + .6, 1.55, rz + .6, 'pintura', '#e8b53a'); torno(rx, 2.6, rz, [(.95, 0), (.001, .75)], 'pintura', '#c8372d', n=4, a0=PI / 4); COL.append([rx - .6, rz - .6, rx + 3.2, rz + .6, 2.6])
V = [(rx + .6 + 2.5 * t, 1.5 - 1.35 * (t ** .85) + .1 * t * t, rz + s * .36) for t in np.linspace(0, 1, 11) for s in (-1, 1)]; malla('res', V, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(10)], [(v[0], v[2]) for v in V], 'pintura', '#d9402f'); [tubo([(a, b + .16, rz + s * .38) for a, b, _ in V[::2]], .035, 'pintura', '#e8b53a', n=6) for s in (-1, 1)]; [tubo([(rx - .62, .25 + k * .3, rz - .3), (rx - .62, .25 + k * .3, rz + .3)], .022, 'acero', n=5) for k in range(5)]
sx, sz = cx + 8.5, cz - 7.5; tubo([(sx - 2, 2.4, sz), (sx + 2, 2.4, sz)], .05, 'pintura', '#2f6fb0', n=8); [tubo([(sx + a * 2, 2.4, sz), (sx + a * 2.15, .03, sz + b * .9)], .045, 'pintura', '#2f6fb0', n=7) for a in (-1, 1) for b in (-1, 1)]; COL.append([sx - 2.2, sz - .5, sx + 2.2, sz + .5, 2])
for a in (-1, 1): [tubo([(sx + a * .95 + s * .2, 2.4, sz), (sx + a * .95 + s * .2, .58, sz)], .01, 'acero', n=4) for s in (-1, 1)]; caja(sx + a * .95 - .25, .54, sz - .11, sx + a * .95 + .25, .58, sz + .11, 'pintura', '#c8372d')
for x, z, r in ((cx - 4.4, cz + 7.4, PI / 2), (cx + 4.4, cz + 7.4, -PI / 2), (cx - 7.2, cz - 2.2, 0), (cx + 7.2, cz - 2.2, 0), (cx - 4.6, cz - 5.4, PI / 4), (cx + 4.6, cz - 5.4, -PI / 4)): pon('painted_wooden_bench', x, .05, z, r, 1, True, 1800)
for x, z in ((cx - 2.4, cz + 9.5), (cx + 2.4, cz + 6.2), (cx - 9.5, cz - 2.2), (cx + 9.8, cz - 2.2)): AB_, AB = AB, .05; farol(x, z); AB = AB_
for a, b in ((qx0, cx - 1.9), (cx + 1.9, qx1)): seto(a, qz1 - .6, b, qz1 - .15, .6, .03)
for x, z, h in ((-89.4, -19, 9), (-88.5, -27, 8.6), (-84, -31, 9.4), (-79, -33.5, 8.2), (-73, -34, 9.6), (-67, -32, 8.4), (-64.6, -27, 9), (-64.8, -19, 7.6), (-65, -12, 8.4), (-69.4, -11.4, 6.6)): pino(x, z, h)
# ---------- verde y orillas ----------
for x, z, h in ((-96, -28, 9.5), (-100, -36, 10.5), (-93, -43, 9), (-98.5, -50, 11), (-106, -57, 9.5), (-90, -56, 10.4), (-80, -48, 11), (-71, -45, 9.6), (-66, -55, 10.6), (-76, -58, 9.4), (-138, -42, 10), (-146, -47, 11), (-140, -56, 9.5), (-154, -40, 10.5), (-160, -50, 11.4), (-170, -42, 10), (-176, -52, 11), (-172, -24, 9.5), (-180, -18, 10.5), (-181, -30, 11), (-153, -28, 8.6), (-176, 16, 9.6), (-182, 24, 11), (-170, 26, 10), (-160, 30, 9), (-152, 38, 10), (-166, 42, 11), (-178, 44, 10), (-142, 30, 8.6), (-142, 45, 9.4), (-97, 30, 9), (-94, 42, 10.4), (-84, 36, 9.6), (-76, 46, 10.6), (-68, 36, 9.2), (-88, 52, 9.4), (-70, 53, 8.8), (-157, 52, 9.4), (-184, 8, 9), (-184, -8, 9.4)): pino(x, z, h)
for x, z in ((AE + 1, -20), (AE + 1, -37), (AW - 1, -28), (AW - 1, -45), (AE + 1, 24), (AE + 1, 41.5), (AW - 1, 18), (AW - 1, 37.5), (-96, -6.3), (-82, -6.3), (-68, -6.3), (-148.4, 6.3), (-150.6, -6.3), (-124.9, -6.3)): arbol(x, z, rg.uniform(4.2, 4.8))
for x, z in ((-106.5, -6), (-89, -6), (-75, -6), (-63.5, -6), (-113, 6), (-104, 6), (-127, 6), (-145, 6), (-160, 6), (-128, -6), (-146, -6), (-160.6, -6)): farol(x, z)
for z in (-14, -28, -43): farol(AE + .8, z); farol(AW - .8, z + 6)
for z in (14, 29, 44): farol(AE + .8, z); farol(AW - .8, z - 4)
for x, z, r in ((-104.5, -7.6, 0), (-149.5, 7.9, PI), (AE + 2.3, 36.5, -PI / 2), (AW - 2.3, 23, PI / 2)): pon('painted_wooden_bench', x, AB, z, r, 1, True, 1800)
for x, z in ((-92, -7.6), (-112.6, 7.8), (-126, -7.8), (-163, 7.6)): pon('metal_trash_can', x, AB, z, 0, 1, True, 1200)
pon('fire_hydrant', -109.5, AB, 5.6, 0, 1, True, 1800); pon('fire_hydrant', -130, AB, -5.6, 0, 1, True, 1800); pon('covered_car', -150, .045, 3.7, PI / 2, 1, True, 5000)
# bardas que cierran el barrio; entre las casas, setos
barda(-62, -66, -62, -20); barda(-62, 20, -62, 57); barda(-187, -66, -127, -66); barda(-109, -66, -62, -66); barda(-187, -66, -187, 57); barda(-187, 57, MX0, 57); barda(MX1, 57, -62, 57); COL.append([-128, -68, -108, -65.9, 3])
torno(FX_, .05, FZ_, [(9.35, 0), (9.35, .9), (9.05, .9), (9.05, 0)], 'pared', '#e2d5ba', n=30, ang=PI, a0=PI)
for k in range(12):
    a = PI + (k + .5) * PI / 12; x, z = FX_ + math.cos(a) * 9.2, FZ_ + math.sin(a) * 9.2; COL.append([x - 1.1, z - .6, x + 1.1, z + .6, 1.2])
COL += [[-62.3, -20.2, -59.5, -8.45, 4], [-62.3, 8.4, -60.6, 20.2, 4]]
# cerros al fondo
def cerros(P, tin):
    V, U, F = [], [], []
    for k, (x, z, dx, dz, h) in enumerate(P): V += [(x, -.5, z), (x + dx, h, z + dz), (x + 2.4 * dx, -.5, z + 2.4 * dz)]; U += [(k * .35, 0), (k * .35, 2), (k * .35, 4)]
    for k in range(len(P) - 1):
        for j in (0, 1): q = k * 3 + j; F.append((q, q + 1, q + 4, q + 3))
    malla('cerro', V, F, U, 'pasto', tin)
AR = []
for k in range(61):
    t = k / 60; h = 11 + 7 * math.sin(k * .33) + 4 * math.sin(k * .71 + 1) + 2 * math.sin(k * 1.7)
    if t < .5: u = t / .5; AR.append((-205 - 4 * math.sin(k * .2), 52 - 130 * u, -26, 0, max(4, h) * min(1, .35 + u * 2)))
    else: u = (t - .5) / .5; AR.append((-205 + 232 * u, -92 - 9 * u - 4 * math.sin(u * PI), -18 * (1 - u), -22, max(6, h)))
cerros(AR, '#74866c')
EXTRA = dict(numeros=[[round(float(v), 3) for v in p] for p in NUMS], bombas=[[round(float(v), 3) for v in p] for p in BOM], sillas=[[round(float(v), 3) for v in p] for p in SILLAS])
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; e = t.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(os.path.abspath(PH + 'c/qwantani_dusk_2_puresky.hdr')); t.links.new(e.outputs[0], t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value = .17
REJ = (-188, -68, -62, 67)
