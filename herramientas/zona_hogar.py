# Las cuatro casas que se compran. Cada una se construye alrededor de (0, 0, 0) con el piso en 0; el juego la pone en su lugar.
# Los muebles que se mejoran llevan una etiqueta: c_tela|fffff2@sala23 se ve con la sala en nivel 2 o 3. Los demás son fijos.
# Colores que escoge la persona: #fffff1 muros, #fffff2 telas. Cuadros: #fffeNN. Se tiñen en el juego.
AB = 0.; exec(open('herramientas/plantas.py', encoding='utf-8').read())
MURO, TELA = '#fffff1', '#fffff2'; ET = ''; EXTRA_ = {}; CSL = {}; SPOT = {}; CU = [0]; FX = [0., 0., 0., 0.]; sin, cos = math.sin, math.cos
def claro(mat, tin):
    """La nogal y el parquet, teñidos, salían rojos y oscuros: aquí se quedan en café"""
    if mat not in ('nogal', 'parquet') or not re.fullmatch('#[0-9a-f]{6}', tin): return tin
    return '#' + ''.join(f'{round(min(1., (1 - (1 - int(tin[i:i + 2], 16) / 255) * .45) * k) * 255):02x}' for i, k in ((1, .88), (3, 1.0), (5, 1.0)))
import re; _cuad = cuad
def cuad(p, u, v, w, h, mat, tin='#ffffff', giro=False, peso=1): _cuad(p, u, v, w, h, mat, claro(mat, tin), giro, peso)
exec(open('herramientas/cantos.py', encoding='utf-8').read())
def pz(k, x, y, z, g=0, esc=1., meta=2600):
    """Un modelo escaneado, en el marco local"""
    q = P_(x, y, z); t = pon(k, *q, g + FX[3], esc, False, meta)
    if ET and k in INS: INS.setdefault(k + '@' + ET, []).append(INS[k].pop()); INS[k] or INS.pop(k)
    return t
_esf = esfera
def esfera(x, y, z, r, mat, tin='#ffffff', n=16): return _esf(x, y, z, r, mat, tin + ('@' + ET if ET else ''), n)
def tapete(x0, z0, x1, z1, base, raya=None, n=0, a=.03, y=.016):
    """Tapete de tiras, sin nada encimado: así ninguna parte se hornea en negro"""
    P = (z1 - z0) / max(1, n); z = z0
    for i in range(max(1, n)):
        f = z0 + (i + 1) * P; b = f - (a if raya and i < n - 1 else 0); rb(x0, .002, z, x1, y, b, 'tela', base, .003, corta=.3)
        if b < f: rb(x0, .002, b, x1, y, f, 'tela', raya, .003, corta=.3)
        z = f
def cs(x0, z0, x1, z1, h=1., s=1):
    """Choque y sombra en el piso"""
    a, b = P_(x0, 0, z0), P_(x1, 0, z1); r = [round(float(v), 3) for v in (min(a[0], b[0]), min(a[2], b[2]), max(a[0], b[0]), max(a[2], b[2]), h + FX[1], s)]; CSL.setdefault(ET, []).append(r)
def manta(W, z0, z1, y, ca, mat, tin, x0=0., pie=True, sep=.045):
    """Tela que cubre un colchón de ancho W centrado en x0 y cae por los lados y los pies"""
    L = z1 - z0; nx, nz = 30, 26; V, F, U = [], [], []; t = MAT.get(mat, {}).get('m', 1); tot = ca if pie else 0
    for j in range(nz + 1):
        v = (L + tot) * j / nz
        for i in range(nx + 1):
            u = -W / 2 - ca + (W + 2 * ca) * i / nx; dx = max(0., abs(u) - W / 2); dz = max(0., v - L); d = max(dx, dz); s = math.copysign(1, u); vz = v + z0; on = .014 * sin(u * 9 + vz * 5) + .01 * sin(vz * 13 - u * 4); h = min(1., d / .06)
            x = s * (min(abs(u), W / 2) + sep * h) + (s * (.018 * sin(v * 15) * min(1., dx / .2)) if dx else 0); z = z0 + min(v, L) + sep * h * (dz > 0) + (.02 * sin(u * 14) * min(1., dz / .2) if dz else 0); V.append((x0 + x, y + (on * .5 + .02) * (1 - h) - max(0., d - .015), z)); U.append((u / t, v / t))
    for j in range(nz):
        for i in range(nx): a = j * (nx + 1) + i; F.append((a, a + nx + 1, a + nx + 2, a + 1))
    return m_(V, F, U, mat, tin)
def cortina_(x0, x1, y0, y1, z, mat='tela', tin=TELA, paso=.13, amp=.035):
    n = max(10, int(abs(x1 - x0) / .022)); m = 6; V, F, U = [], [], []; t = MAT.get(mat, {}).get('m', 1)
    for j in range(m + 1):
        for i in range(n + 1): x = x0 + (x1 - x0) * i / n; f = (x - x0) / paso * 2 * PI; k = .75 + .25 * (1 - j / m); V.append((x, y0 + (y1 - y0) * j / m, z + sin(f) * amp * k)); U.append((x * 1.5 / t, V[-1][1] / t))
    for j in range(m):
        for i in range(n): a = j * (n + 1) + i; F += [(a, a + 1, a + n + 2, a + n + 1)]
    m_(V, F, U, mat, tin); m_([(a, b, c - .006) for a, b, c in V], [f[::-1] for f in F], U, mat, tin)
# ---------- muros, puertas y ventanas ----------
H = 2.7; G = .14; ZOC = 'blanco'; MARCO = '#ffffff'
def muro(x0, z0, x1, z1, van=(), h=None, fuera='', tf='#efe3cc', zoc=True, g=G):
    """Muro recto entre dos puntos. van: (desde, hasta, piso, techo, tipo), medido desde el inicio. tipo: p puerta, v ventana, a arco. fuera: lados que dan a la calle"""
    h = h or H; ho = abs(x1 - x0) > abs(z1 - z0); L = abs(x1 - x0) if ho else abs(z1 - z0); a0 = min(x0, x1) if ho else min(z0, z1); c = z0 if ho else x0
    def cj(a, b, y0, y1, d0, d1, mat, tin='#ffffff', **k):
        if ho: caja(a0 + a, y0, c + d0, a0 + b, y1, c + d1, mat, tin, **k)
        else: caja(c + d0, y0, a0 + a, c + d1, y1, a0 + b, mat, tin, **k)
    def pz_(a, b, y0, y1):
        if b - a < .005 or y1 - y0 < .005: return
        cj(a, b, y0, y1, -g / 2, g / 2, *(('muro', '#ffffff') if len(fuera) < 4 else ('pared', tf)), sin='' if y0 > .02 else 'B')
        for s, l in ((1, 'S' if ho else 'E'), (-1, 'N' if ho else 'O')):
            if l in fuera and len(fuera) < 4: cj(a, b, y0, y1, s * g / 2, s * (g / 2 + .015), 'pared', tf, sin='B')
            elif y0 < .02 and zoc and len(fuera) < 4: cj(a, b, 0, .1, s * g / 2, s * (g / 2 + .014), ZOC)
        if y0 < .5: COL.append([a0 + a, c - g / 2, a0 + b, c + g / 2, y1] if ho else [c - g / 2, a0 + a, c + g / 2, a0 + b, y1])
    cor = sorted({0, L, *[v[0] for v in van], *[v[1] for v in van]})
    for a, b in zip(cor, cor[1:]):
        y = 0
        for v in sorted([v for v in van if v[0] <= a + 1e-6 and v[1] >= b - 1e-6], key=lambda v: v[2]): pz_(a, b, y, v[2]); y = v[3]
        pz_(a, b, y, h)
    for a, b, y0, y1, t in van:
        w = .055; d = g / 2 + .018
        if t == 'a': continue
        for d0, d1 in ((-g / 2, g / 2), (g / 2, d), (-d, -g / 2)): # el centro y una moldura por lado: nada queda metido en el muro
            for q in ((a, a + w), (b - w, b)): cj(q[0], q[1], y0, y1 - w, d0, d1, 'pintura', MARCO, sin='AB')
            cj(a, b, y1 - w, y1, d0, d1, 'pintura', MARCO)
        if t in 'vw':
            cj(a - .04, b + .04, y0 - .035, y0 + .02, -d - .03, d + .03, 'pintura', MARCO); n = max(1, round((b - a) / .95))
            for i in range(1, n): q = a + (b - a) * i / n; cj(q - .018, q + .018, y0, y1 - w, -.025, .025, 'pintura', MARCO)
            if y1 - y0 > 1.7: cj(a, b, y1 - .55, y1 - .52, -.022, .022, 'pintura', MARCO)
            COL.append([a0 + a, c - g / 2, a0 + b, c + g / 2, y1] if ho else [c - g / 2, a0 + a, c + g / 2, a0 + b, y1])
def entrada(x, z, g, a=.95, h=2.15, mat='puerta', tin='#8a5a38'):
    """La puerta de la calle, cerrada, con chapa y mirilla"""
    with En(x, z, g):
        cs(-a / 2, -.08, a / 2, .03, h)
        rb(-a / 2, 0, -.03, a / 2, h, .025, mat, tin, .006, giro=True, corta=.11)
        for y0, y1 in ((.15, .95), (1.1, h - .15)): [rb(s * .06 + (a / 2 - .12) * min(s, 0), y0, .02, s * .06 + (a / 2 - .12) * max(s, 0), y1, .036, mat, tin, .01, giro=True) for s in (-1, 1)]
        loft([(0, 0, 0, .03, .03), (.012, 0, 0, .03, .03)], 'laton') if 0 else None; tb([(a / 2 - .09, 1.02, .03), (a / 2 - .09, 1.02, .075), (a / 2 - .2, 1.02, .075)], .011, 'laton'); rb(a / 2 - .115, .95, .024, a / 2 - .065, 1.12, .034, 'laton', '#ffffff', .004); ZONA != 'mansion' and rb(-.42, 0, .1, .42, .014, .62, 'tela', '#8a7a62', .006)
    q = [x + (.03 if g else 0), z]; SPOT['puerta'] = [round(x, 2), round(z, 2), round(g, 3)]
def riel(x0, x1, z, y, g=0, x=0, cz=0):
    """Cortinas recogidas a los lados de una ventana"""
    tb([(x0 - .25 + (x1 - x0 + .5) * i / 8, y + .02, z) for i in range(9)], .013, 'laton'); [esfera(*P_(q, y + .02, z), .026, 'laton', n=10) for q in (x0 - .26, x1 + .26)]; w = min(.42, (x1 - x0) * .2 + .1); cortina_(x0 - .2, x0 - .2 + w, .03, y, z); cortina_(x1 + .2 - w, x1 + .2, .03, y, z)
def plafon(x, z, r=.19, w=95, y=None, col=(1, .84, .62)):
    y = y or H; torno(x, y - .09, z, [(.001, 0), (r * .8, .005), (r, .03), (r, .06)], 'e_lampara', n=24); torno(x, y - .03, z, [(r * 1.08, 0), (r * 1.08, .028)], 'laton', n=24); luz(x, y - .24, z, w, col, .16)
def dicro(x, z, w=34): torno(x, H - .012, z, [(.001, 0), (.05, .001), (.05, .012)], 'e_lampara', n=12); luz(x, H - .1, z, w, (1, .86, .66), .05, 'SPOT', 1.9, (0, -1, 0))
# ---------- muebles ----------
def cama(n):
    W = [0, 1.1, 1.6, 2.1][n]; w = W / 2; L = 2.05; al = [0, .3, .3, .34][n]; mad = [0, ('nogal', '#e2b98f'), ('nogal', '#a8784e'), ('madera', '#7a4d38')][n]
    if n == 1:
        rb(-w, .2, .04, w, .3, L, *mad, .015); [rb(a, 0, b, a + .07, .2, b + .07, *mad, .01) for a in (-w + .02, w - .09) for b in (.06, L - .1)]; [rb(-w, y, 0, w, y + .13, .045, *mad, .012, giro=True) for y in (.42, .62, .82)]; [rb(a, 0, 0, a + .06, .98, .05, *mad, .012) for a in (-w, w - .06)]
    elif n == 2:
        rb(-w - .03, .06, .08, w + .03, .32, L + .03, 'tela', TELA, .03, 2); rb(-w - .06, .05, 0, w + .06, 1.15, .1, 'tela', TELA, .04, 3); [rb(-w - .02 + i * (W + .04) / 4 + .012, .52, .06, -w - .02 + (i + 1) * (W + .04) / 4 - .012, 1.1, .15, 'tela', TELA, .035, 3) for i in range(4)]
    else:
        rb(-w - .05, .1, .06, w + .05, .36, L + .06, *mad, .02, giro=True); rb(-w - .05, .1, 0, w + .05, 1.35, .07, *mad, .02, giro=True)
        for j in range(3):
            for i in range(6): a = -w + .04 + i * (W - .08) / 6; rb(a + .006, .56 + j * .25, .05, a + (W - .08) / 6 - .006, .8 + j * .25, .13, 'tela', TELA, .04, 3)
        for a in (-w, w):
            for b in (.03, L + .02): loft([(0, a, b, .05, .05), (.1, a, b, .055, .055), (.14, a, b, .038, .038), (.5, a, b, .042, .042), (1.0, a, b, .032, .032), (1.05, a, b, .046, .046), (1.1, a, b, .03, .03), (2.12, a, b, .026, .026), (2.16, a, b, .04, .04), (2.22, a, b, .02, .02)], *mad, 14)
        for a in (-w, w): rb(a - .025, 2.06, .03, a + .025, 2.12, L + .02, *mad, .01)
        for b in (.03, L + .02): rb(-w, 2.06, b - .025, w, 2.12, b + .025, *mad, .01)
        for s in (-1, 1): cortina_(s * w - .15, s * w + .15, .12, 2.06, .02, 'tela', '#f2ece0', .1, .03)
        rb(-.7, .3, L + .2, .7, .46, L + .62, 'tela', TELA, .06, 3); [cil(a, 0, .31, b, .018, .026, 'laton') for a in (-.62, .62) for b in (L + .26, L + .56)]; cs(-.7, L + .2, .7, L + .62, .46)
    rb(-w + .01, al, .1, w - .01, al + .24, L, 'tela', '#f4f0e8', .07, 3); y = al + .24; manta(W - .02, .78, L, y, [0, .2, .26, .3][n], 'tela', TELA if n != 2 else '#ece5d8'); rb(-w + .015, y - .02, .6, w - .015, y + .055, .84, 'tela', '#f7f4ee', .025, 2)
    if n == 2: manta(W - .02, 1.42, 1.9, y + .025, .25, 'tela', TELA, pie=False, sep=.075)
    k = 1 if n == 1 else 2
    for i in range(k): c = (i - (k - 1) / 2) * W * .47; a = W * (.4 if k == 1 else .215); cojin(c - a, y - .01, .21, c + a, y + .1, .6, 'tela', '#faf8f3', .42); n > 1 and cojin(c - a * .8, y + .01, .135, c + a * .8, y + .38, .225, 'tela', TELA, .42)
    if n == 3: cojin(-.15, y + .01, .235, .15, y + .27, .32, 'terciopelo', '#cfae6a', .42)
    cs(-w - .05, 0, w + .05, L + .05, y + .1)
    if n > 1:
        for s in (-1, 1):
            c = s * (w + .36); t = pz('ClassicNightstand_01', c, 0, .27, esc=.95 if n == 2 else 1.05); cs(c - .24, .04, c + .24, .5, .6); yt = float(t[2]); loft([(yt, c, .27, .07, .07), (yt + .03, c, .27, .075, .075), (yt + .1, c, .27, .05, .05), (yt + .2, c, .27, .062, .062), (yt + .27, c, .27, .012, .012), (yt + .32, c, .27, .012, .012)], 'marmol' if n == 3 else 'pintura', '#ffffff' if n == 3 else '#3f6f6a', 18); loft([(yt + .28, c, .27, .15, .15), (yt + .5, c, .27, .105, .105)], 'e_lampara', '#ffffff', 22)
        a = w + .75; tapete(-a, .95, a, L + .75, '#b9a98c' if n == 2 else '#e3cfa2', None if n == 2 else '#a34a3c', 1 if n == 2 else 6, .05)
    SPOT.setdefault('cama', {})[n] = [*[round(float(v), 3) for v in P_(0 if n == 1 else -W * .235, 0, .1)][::2], round(FX[3], 3), round(y + .02, 3)]
def tele(W, y, z, mueble=True):
    """Pantalla que mira hacia el sillón"""
    h = W * .5625; rb(-W / 2 - .012, y - .012, z - .045, W / 2 + .012, y + h + .012, z, 'negro', '#ffffff', .008); m_([(W / 2, y, z - .047), (-W / 2, y, z - .047), (-W / 2, y + h, z - .047), (W / 2, y + h, z - .047)], [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)], 'lienzo', '#fffdff')
def sala(n, D, W=None):
    """El sillón en z = 0 y la tele en z = D"""
    if n == 1: sofa(1.55, 'tela', TELA, .82, .74, nc=2, brazo=.14); cs(-.78, 0, .78, .83, .75); loft([(.36, 0, 1.35, .3, .3), (.385, 0, 1.35, .3, .3)], 'nogal', '#dcb58a', 30); [tb([(sin(a) * .2, .36, 1.35 + cos(a) * .2), (sin(a) * .27, 0, 1.35 + cos(a) * .27)], .015, 'nogal') for a in (0, 2.09, 4.19)]; cs(-.27, 1.08, .27, 1.62, .4); return
    f = 2.05 if n == 2 else 2.9; tapete(-f / 2 - .25, .45, f / 2 + .25, 2.6 if n == 2 else 3.3, '#c8bca4' if n == 2 else '#d9d2c4', '#8d7a5e' if n == 2 else '#b59a62', 7 if n == 2 else 9)
    if n == 2:
        sofa(2.1, 'tela', TELA, .92, .8, nc=3); cs(-1.05, 0, 1.05, .94, .8); cojin(-.82, .44, .3, -.42, .8, .52, 'tela', '#e9e0cd', .5); cojin(.44, .44, .3, .84, .8, .52, 'tela', '#c98a4a', .5); t = pz('modern_coffee_table_01', 0, 0, 1.55, esc=.92); cs(-t[0] / 2, 1.55 - t[1] / 2, t[0] / 2, 1.55 + t[1] / 2, .4); pz('ceramic_vase_01', .2, float(t[2]), 1.55, esc=.7)
        rb(-.9, .12, D - .46, .9, .5, D - .05, 'nogal', '#b07f55', .012, giro=True); [rb(-.88 + i * .59, .15, D - .475, -.31 + i * .59, .47, D - .455, 'nogal', '#c8986c', .006, giro=True) for i in range(3)]; [cil(a, 0, .13, b, .015, .022, 'nogal') for a in (-.8, .8) for b in (D - .4, D - .1)]; cs(-.9, D - .48, .9, D, .5); rb(-.3, .5, D - .3, .3, .515, D - .16, 'negro', '#ffffff', .004); rb(-.04, .51, D - .24, .04, .62, D - .2, 'negro', '#ffffff', .004); tele(1.3, .62, D - .19)
    else:
        sofa(2.9, 'piel', TELA, 1.0, .82, 'laton', nc=3, cap=True, brazo=.22); cs(-1.45, 0, 1.45, 1.03, .82)
        with En(*P_(1.0, 0, 1.0)[::2], FX[3]): rb(-.42, .12, 0, .44, .3, .85, 'piel', TELA, .04, 2); rb(-.41, .29, .02, .43, .46, .87, 'piel', TELA, .06, 3); [cil(a, 0, .13, .75, .02, .028, 'laton') for a in (-.32, .34)]; cs(-.42, 0, .44, .87, .46)
        cojin(-1.15, .44, .32, -.7, .84, .54, 'terciopelo', '#c9a45a', .5); cojin(-.72, .44, .34, -.32, .8, .54, 'tela', '#efe8da', .5); cojin(.66, .44, .32, 1.1, .84, .54, 'terciopelo', '#c9a45a', .5)
        loft([(.35, -.35, 1.75, .56, .4), (.36, -.35, 1.75, .575, .415), (.385, -.35, 1.75, .575, .415), (.395, -.35, 1.75, .56, .4)], 'marmol', '#ffffff', 40); [tb([(-.35 + sin(a) * .42, .355, 1.75 + cos(a) * .28), (-.35 + sin(a) * .36, 0, 1.75 + cos(a) * .24)], .014, 'laton') for a in (.7, 2.44, 3.84, 5.58)]; cs(-.85, 1.4, .15, 2.1, .4); pz('ceramic_vase_01', -.5, .395, 1.72, esc=.8); rb(-.22, .395, 1.66, .04, .42, 1.84, 'pintura', '#7a2a38', .004); rb(-.2, .42, 1.68, .03, .44, 1.83, 'pintura', '#e6dcc6', .004)
        for s in (-1, 1): # butacas a los lados, viendo la mesa
            c = P_(s * (f / 2 + .42), 0, 2.05)
            if W and abs(s * (f / 2 + .42)) + .45 > W / 2: continue
            with En(c[0], c[2], FX[3] - s * 1.35): loft([(.13, 0, .4, .3, .3), (.2, 0, .4, .38, .37), (.42, 0, .4, .4, .38)], 'terciopelo', '#d8b36a', 30, .8); rb(-.4, .36, .02, .4, .82, .2, 'terciopelo', '#d8b36a', .09, 3); [rb(min(q * .42, q * .28), .3, .06, max(q * .42, q * .28), .62, .7, 'terciopelo', '#d8b36a', .07, 3) for q in (-1, 1)]; cil(0, 0, .13, .4, .24, .24, 'laton', '#ffffff', 24); cs(-.36, .05, .36, .72, .8)
        q = 1.55; [rb(-q + i * .13 + .055, .02, D - .05, -q + (i + 1) * .13, 2.33, D - .005, 'nogal', '#8a5f43', .002, giro=False) for i in range(23)]; [rb(-q + i * .13, .02, D - .075, -q + i * .13 + .055, 2.33, D - .045, 'nogal', '#9d6f50', .006, giro=False) for i in range(24)]; rb(-q, .3, D - .5, q, .52, D - .06, 'marmol', '#ffffff', .01); rb(-q + .02, .27, D - .48, q - .02, .3, D - .06, 'laton', '#ffffff', .004); cs(-q, D - .5, q, D, .55); tele(2.0, .82, D - .1)
def mueb(x0, x1, n, tin, y0=.1, y1=.86, pf=.58, cub=None, tir='acero'):
    """Gabinetes con puertas; cub: material de la cubierta"""
    mat = 'pintura' if n != 2 else 'nogal'; rb(x0, y0, .02, x1, y1, pf, mat, tin, .004, giro=True); k = max(1, round((x1 - x0) / .5)); a = (x1 - x0) / k
    y0 > .05 and y0 < .3 and rb(x0 + .01, 0, .05, x1 - .01, y0 + .01, pf - .06, 'negro', '#ffffff', .002)
    for i in range(k):
        p, q = x0 + i * a + .006, x0 + (i + 1) * a - .006; cj = y1 < 1 and n > 1 and i % 3 == 1; ys = [(y0 + .01, y0 + .25), (y0 + .26, y0 + .5), (y0 + .51, y1 - .012)] if cj else [(y0 + .01, y1 - .012)]
        for c, d in ys: rb(p, c, pf - .002, q, d, pf + .02, mat, tin, .006, giro=not cj); n == 3 and rb(p + .06, c + .06, pf + .012, q - .06, d - .06, pf + .024, mat, tin, .004); h = d - .05 if y1 < 1 else c + .06; tb([((p + q) / 2 - .06, h, pf + .02), ((p + q) / 2 - .06, h, pf + .045), ((p + q) / 2 + .06, h, pf + .045), ((p + q) / 2 + .06, h, pf + .02)] if cj or y1 > 1 else [(q - .045, h, pf + .02), (q - .045, h, pf + .045), (q - .045, h - .13, pf + .045), (q - .045, h - .13, pf + .02)], .006, tir, n=6)
    if cub: rb(x0 - .01, y1, 0, x1 + .01, y1 + .04, pf + .035, cub[0], cub[1], .01, 2)
def cocina(n, L, isla=False):
    l = L / 2; t = [0, '#e9e4d8', '#c9976b', '#24473c'][n]; tir = [0, 'acero', 'negro', 'laton'][n]; cub = [0, ('nogal', '#d9b48b'), ('granito', '#ffffff'), ('marmol', '#ffffff')][n]; fr = .7 if n > 1 else .56; x1 = l - fr - .04; mueb(-l, x1, n, t, cub=cub, tir=tir); cs(-l, 0, l, .64, .9)
    if n > 1: rb(-l, .9, 0, x1, 1.42 if n == 2 else 1.55, .012, *(('azulejo', '#ffffff') if n == 2 else ('marmol', '#ffffff')), .002)
    s = -l + (x1 + l) * .3; e = -l + (x1 + l) * .74 # fregadero y estufa
    loft([(.905, s, .33, .27, .19), (.9, s, .33, .255, .175), (.72, s, .33, .235, .155)], 'acero', '#ffffff', 28, .35, dentro=True); loft([(.901, s, .33, .29, .21), (.908, s, .33, .285, .205), (.908, s, .33, .268, .188)], 'acero' if n < 3 else 'laton', '#ffffff', 28, .35, tapa=False); tb([(s, .9, .09), (s, 1.18, .09), (s, 1.24, .13), (s, 1.24, .22), (s, 1.18, .25)], .013, tir if n != 2 else 'acero')
    if n == 1: rb(e - .28, .9, .1, e + .28, .945, .5, 'negro', '#ffffff', .01); q = [(-.13, 0), (.13, 0)]
    else: rb(e - .38, .12, .56, e + .38, .82, .605, 'acero', '#ffffff' if n == 2 else '#d8d2c4', .008); rb(e - .3, .25, .6, e + .3, .62, .612, 'negro', '#ffffff', .01); tb([(e - .3, .7, .605), (e - .3, .7, .645), (e + .3, .7, .645), (e + .3, .7, .605)], .01, tir if n == 3 else 'acero'); [cil(0, 0, 0, 0, .001, .001, 'negro') if 0 else esfera(*P_(e - .28 + i * .14, .775, .61), .018, tir if n == 3 else 'negro', n=8) for i in range(5)]; rb(e - .38, .9, .06, e + .38, .935, .54, 'negro', '#ffffff', .01); q = [(-.2, -.1), (.2, -.1), (-.2, .12), (.2, .12)]
    for a, b in q: loft([(.935, e + a, .3 + b, .075, .075), (.955, e + a, .3 + b, .07, .07)], 'hierro', '#ffffff', 16); [rb(e + a - (.095 if k else .008), .95, .3 + b - (.008 if k else .095), e + a + (.095 if k else .008), .965, .3 + b + (.008 if k else .095), 'hierro', '#ffffff', .003) for k in (0, 1)]
    if n == 1: pz('pot_enamel_01', e + .13, .965, .3, esc=.8); [rb(-l + i * .75 + .05, 1.5, .02, -l + i * .75 + .72, 1.53, .24, 'nogal', '#dcb58a', .006) for i in range(2)]; [loft([(1.53, -l + .18 + i * .16, .13, .03, .03), (1.55, -l + .18 + i * .16, .13, .042, .042), (1.62, -l + .18 + i * .16, .13, .045, .045)], 'pintura', c, 14) for i, c in enumerate(('#c9543a', '#efe8da', '#3f7d78', '#efe8da'))]
    else:
        a, b = e - .46, e + .46; mueb(-l, a, n, t, 1.5, H - .22 if n == 3 else 2.2, .34, tir=tir); b < x1 - .2 and mueb(b, x1, n, t, 1.5, H - .22 if n == 3 else 2.2, .34, tir=tir)
        if n == 2: loft([(1.55, e, .27, .42, .25), (1.62, e, .27, .42, .25), (1.8, e, .2, .16, .14), (H, e, .2, .16, .14)], 'acero', '#ffffff', 28, .3)
        else: loft([(1.6, e, .29, .45, .29), (1.7, e, .29, .45, .29), (1.72, e, .28, .42, .27), (2.1, e, .2, .26, .19), (H, e, .2, .24, .18)], 'blanco', '#fbf6ec', 30, .3); loft([(1.62, e, .29, .458, .298), (1.67, e, .29, .458, .298)], 'laton', '#ffffff', 30, .3, tapa=False)
        [rb(-l + .1, 1.49, .1, a - .1, 1.5, .13, 'e_lampara', '#ffffff', .002)]; pz('brass_pan_01', e - .2, .968, .18, esc=.85); loft([(.94, s + .5, .25, .05, .05), (.99, s + .5, .25, .09, .09), (1.02, s + .5, .25, .11, .11)], 'pintura', '#f0ece2', 22, tapa=False); [esfera(*P_(s + .5 + a, 1.01, .25 + b), .04, 'pintura', c, n=10) for a, b, c in ((-.04, 0, '#d9862b'), (.04, .02, '#c9b12c'), (0, -.045, '#d9862b'))]
    # refrigerador
    a, b = x1 + .03, l; hr = [0, 1.45, 1.8, 2.05][n]; m = ('pintura', '#f1efe9') if n == 1 else ('acero', '#ffffff'); rb(a, .03, .02, b, hr, .62, *m, .02, 2); c = hr * (.62 if n < 3 else .36)
    if n < 3: rb(a, .06, .615, b, c - .006, .665, *m, .018, 2); rb(a, c + .006, .615, b, hr, .665, *m, .018, 2); [tb([(a + .06, y, .665), (a + .06, y, .7), (a + .06, y + .32, .7), (a + .06, y + .32, .665)], .009, 'acero') for y in (c - .4, c + .06)]
    else: q = (a + b) / 2; rb(a, .06, .615, b, c - .006, .665, *m, .015, 2); [rb(p, c + .006, .615, r_, hr, .665, *m, .015, 2) for p, r_ in ((a, q - .003), (q + .003, b))]; [tb([(q + k * .045, c + .1, .665), (q + k * .045, c + .1, .705), (q + k * .045, hr - .25, .705), (q + k * .045, hr - .25, .665)], .009, 'laton') for k in (-1, 1)]
    if n == 3 and isla:
        z = 1.75; k = min(l - .25, 1.25)
        with En(*P_(0, 0, z)[::2], FX[3]): rb(-k, .1, 0, k, .86, .62, 'pintura', '#efe9dc', .006); rb(-k + .02, 0, .04, k - .02, .11, .58, 'negro', '#ffffff', .002); [rb(-k + .06 + i * (2 * k - .12) / 4 + .02, .18, .612, -k + .06 + (i + 1) * (2 * k - .12) / 4 - .02, .78, .63, 'pintura', '#efe9dc', .008) for i in range(4)]; rb(-k - .05, .86, -.04, k + .05, .91, .92, 'marmol', '#ffffff', .012, 2); cs(-k - .05, -.04, k + .05, .92, .91); pz('anthurium_botany_01', k - .3, .91, .35, esc=.55); [pz('bar_chair_round_01', a, 0, 1.12, PI, .84, 1800) for a in (-k * .6, 0, k * .6)]; [cs(a - .17, .95, a + .17, 1.3, .7) for a in (-k * .6, 0, k * .6)]; [(tb([(a, H, .4), (a, 1.95, .4)], .005, 'negro'), loft([(1.72, a, .4, .13, .13), (1.78, a, .4, .12, .12), (1.95, a, .4, .03, .03)], 'laton', '#ffffff', 22), esfera(*P_(a, 1.73, .4), .05, 'e_lampara', n=10)) for a in (-k * .55, k * .55)]
def lado(q, x0, x1, D, c, sep=.018):
    """Marco de un muro del baño: A el del fondo, B el de la derecha, C el de la puerta y E el de la izquierda. c: su centro"""
    x, z, g = {'A': (c, sep, 0), 'B': (x1 - sep, c, -PI / 2), 'C': (c, D - sep, PI), 'E': (x0 + sep, c, PI / 2)}[q]; return En(*P_(x, 0, z)[::2], FX[3] + g)
def zocalo(L, h, mat, tin, cap, hu=(), y0=.002):
    """Muro forrado de azulejo hasta la altura h, con su remate; deja libres las puertas"""
    a = -L / 2
    for p, q in [*sorted(hu), (L / 2, L / 2)]:
        if p - a > .03: rb(a, y0, 0, p, h, .018, mat, tin, .002, corta=.15); cap and rb(a, h, 0, p, h + .035, .03, *cap, .006, corta=.2)
        a = q
def toalla(x, y, z, a, h, tin, g=.032): rb(x - a / 2, y - h, z - g / 2, x + a / 2, y + .012, z + g / 2, 'tela', tin, .013, 2)
def dobladas(x, y, z, a, tins, p=.26):
    for i, t in enumerate(tins): rb(x - a / 2 + i * .004, y + i * .062, z - p / 2 + i * .003, x + a / 2 - i * .004, y + i * .062 + .06, z + p / 2 - i * .003, 'tela', t, .022, 2)
def frasco(x, y, z, r, h, tin, m='laton'): loft([(y, x, z, r, r), (y + h * .72, x, z, r, r), (y + h * .8, x, z, r * .45, r * .45)], 'pintura', tin, 14); cil(x, y + h * .8, y + h, z, r * .4, r * .36, m, n=10)
def cesto(x, z, r=.19, h=.5):
    P = lambda t: r * (.84 + .16 * sin(min(t * 1.5, 1) * PI / 2) - .03 * max(0, t - .7) / .3); loft([(.004, x, z, r * .8, r * .8)] + [(.012 + (h - .012) * k / 22, x, z, P(k / 22) + .0045 * (k % 2), P(k / 22) + .0045 * (k % 2)) for k in range(23)], 'tela', '#dcb98a', 26)
    loft([(h, x, z, r * 1.02, r * 1.02), (h + .03, x, z, r * 1.02, r * 1.02), (h + .04, x, z, r * .9, r * .9)], 'tela', '#d8b486', 26); esfera(*P_(x, h + .055, z), .018, 'pintura', '#a8784e', n=8); cs(x - r, z - r, x + r, z + r, .55)
def escalera(x, tins):
    """Toallero de escalera, recargado en el muro"""
    [tb([(x + a, .0, .3), (x + a, 1.75, .03)], .019, 'pintura', '#d6b58b') for a in (-.24, .24)]; R = [(y, .3 - .27 * y / 1.75) for y in (.38, .74, 1.1, 1.46)]; [tb([(x - .24, y, z), (x + .24, y, z)], .013, 'pintura', '#d6b58b') for y, z in R]
    for (y, z), t in zip((R[3], R[1]), tins): toalla(x, y + .018, z + .004, .38, .42, t, .044)
    cs(x - .27, .0, x + .27, .33, 1.7)
def riel_t(x, m, tins, a=.5):
    """Toallero tibio de barras"""
    [tb([(x + q, .55, .07), (x + q, 1.62, .07)], .014, m) for q in (-a / 2, a / 2)]; [tb([(x - a / 2, y, .07), (x + a / 2, y, .07)], .009, m) for y in (.62, .72, .82, 1.0, 1.1, 1.2, 1.38, 1.48, 1.58)]; [tb([(x + q, y, .0), (x + q, y, .07)], .009, m) for q in (-a / 2, a / 2) for y in (.7, 1.5)]
    toalla(x, 1.49, .07, a * .8, .34, tins[0], .046); toalla(x, 1.01, .07, a * .8, .34, tins[1], .046); cs(x - a / 2, 0, x + a / 2, .12, 1.6)
def torre(x, mad, tins, w=.72, h=1.95):
    """Mueble alto para toallas: cajón y puertas abajo, repisas a la vista arriba"""
    a, b, p = x - w / 2, x + w / 2, .4; rb(a, .06, .0, b, .86, p, *mad, .006, giro=True); rb(a + .03, 0, .03, b - .03, .06, p - .03, 'negro', '#ffffff', .002)
    [rb(a + q * w / 2 + .012, .1, p, a + (q + 1) * w / 2 - .012, .82, p + .018, *mad, .006, giro=True) for q in (0, 1)]; [cil(x + q, .5, .62, p + .03, .006, .006, 'laton', n=8) for q in (-.04, .04)]
    rb(a, .86, 0, a + .025, h, p - .04, *mad, .004, giro=True); rb(b - .025, .86, 0, b, h, p - .04, *mad, .004, giro=True); rb(a + .025, .86, 0, b - .025, h - .025, .016, *mad, .002, giro=True); rb(a, h, 0, b, h + .025, p - .03, *mad, .004)
    for y in (1.24, 1.6): rb(a + .025, y, .016, b - .025, y + .02, p - .05, *mad, .003)
    dobladas(x - .13, .862, .19, .3, tins); [frasco(x + .1 + i * .085, .862, .18, .028, .17 - i * .02, t) for i, t in enumerate(('#efe9dc', '#b98d6a', '#7d9a90'))]; dobladas(x + .12, 1.262, .19, .3, tins[::-1]); pz('ceramic_vase_01', x - .17, 1.262, .18, 0, .5, 900); dobladas(x - .1, 1.622, .19, .3, tins[:2]); cs(a, 0, b, p + .02, h)
def tina(x, L=1.75, m='laton', z=.5):
    """Tina ovalada junto al muro, con su llave de piso. Vacía y limpia: nadie la está usando"""
    a = L / 2; b = .39; loft([(.002, x, z, a * .74, b * .74), (.05, x, z, a * .78, b * .78), (.3, x, z, a * .9, b * .9), (.52, x, z, a * .985, b * .99), (.575, x, z, a, b), (.59, x, z, a * .985, b * .97)], 'pintura', '#fdfcf8', 48, .82, tapa=False); loft([(.59, x, z, a * .985, b * .97), (.56, x, z, a * .945, b * .88), (.3, x, z, a * .82, b * .74), (.17, x, z, a * .68, b * .58), (.14, x, z, a * .5, b * .4), (.139, x, z, .01, .01)], 'pintura', '#fbfaf6', 48, .82, dentro=True); cil(x, .14, .146, z, .028, .028, m, n=12)
    q = x - a - .06; [tb([(q, y, z + d) for y in (0, .04, .3, .56, .79, .84)], .012, m) for d in (-.07, .07)]; tb([(q, .84, z - .1), (q, .84, z + .1)], .02, m); tb([(q, .84, z), (q, .95, z), (q + .03, .985, z), (q + .19, .985, z), (q + .215, .95, z), (q + .215, .9, z)], .014, m); [esfera(*P_(q, .84, z + d), .026, m, n=8) for d in (-.115, .115)]
    rb(x + a * .28, .3, z + b * .9, x + a * .62, .612, z + b + .03, 'tela', TELA, .012, 2); rb(x + a * .28, .592, z + b * .55, x + a * .62, .622, z + b + .02, 'tela', TELA, .012, 2); cs(x - a - .1, .08, x + a, z + b + .03, .62)
def velas(x, z, y): [(cil(x + a, y, y + h, z + b, .026, .026, 'pintura', '#f6ecd8', n=12), esfera(*P_(x + a, y + h + .012, z + b), .009, 'e_lampara', n=6)) for a, b, h in ((-.05, .02, .09), (.03, -.03, .14), (.05, .05, .06))]
def banquito(x, z, mad):
    loft([(.44, x, z, .18, .18), (.47, x, z, .19, .19), (.485, x, z, .18, .18)], *mad, 24); [tb([(x + .15 * cos(a), .0, z + .15 * sin(a)), (x + .1 * cos(a), .45, z + .1 * sin(a))], .014, *mad) for a in (.6, 2.7, 4.8)]; cs(x - .17, z - .17, x + .17, z + .17, .5)
def mata(x, z, esc=1.15): pz('potted_plant_02', x, 0, z, x * 1.7, esc, 3200); cs(x - .2, z - .2, x + .2, z + .2, 1)
def bano(n, W, D, hu, lat, k3=0):
    """Baño completo, muro por muro. Al fondo: regadera en la esquina, taza y mueble de lavabo hasta la otra esquina. hu: puertas {muro: [(a, b)]} medidas en su muro; lat: [(muro, centro, largo)] donde van tina o muebles"""
    x0, x1 = -W / 2, W / 2; rw = [0, .95, 1.05, 1.2][n] + max(0., W - 3.4) * .16; rd = min(D * .42, [0, .95, 1.02, 1.12][n]); m = 'acero' if n < 3 else 'laton'; tz = ('pintura', '#fbfaf6'); bla = '#f6f3ec'
    az, h, cap, ac = [0, (('azulejoB', '#ffffff'), 1.2, ('pintura', '#f1ede3'), ('azulejoB', '#ffffff')), (('azulejoB', '#9dc2b6'), 1.2, ('pintura', '#f6f3ec'), ('azulejoB', '#9dc2b6')), (('marmolB', '#ffffff'), 1.35, ('laton', '#ffffff'), ('azulejoB', '#3f7462'))][n]
    # muros forrados; la regadera, hasta arriba
    with lado('A', x0, x1, D, (x0 + rw + x1) / 2, 0): zocalo(x1 - x0 - rw, h, *az, cap)
    with lado('A', x0, x1, D, x0 + rw / 2, 0): zocalo(rw, 2.2, *ac, cap)
    with lado('E', x0, x1, D, (.018 + rd) / 2, 0): zocalo(rd - .018, 2.2, *ac, cap)
    with lado('E', x0, x1, D, (rd + D) / 2, 0): zocalo(D - rd - .001, h, *az, cap, [((rd + D) / 2 - b, (rd + D) / 2 - a) for a, b in hu.get('E', [])])
    with lado('B', x0, x1, D, (D + .018) / 2, 0): zocalo(D - .019, h, *az, cap, [(a - (D + .018) / 2, b - (D + .018) / 2) for a, b in hu.get('B', [])])
    with lado('C', x0, x1, D, 0, 0): zocalo(W - .038, h, *az, cap, [(-b, -a) for a, b in hu.get('C', [])])
    x0 += .019; x1 -= .019; Z = .019
    # regadera
    X = x0 + rw - .019; c = (x0 + X) / 2; rb(x0, .002, Z, X, .07, rd, *(('pintura', '#f4f2ec') if n < 3 else ('marmolB', '#ffffff')), .012, 2); cil(c, .07, .074, rd * .5, .045, .045, m, n=16)
    y = 2.06; zz = .34 if n > 1 else .24; r = [0, .06, .11, .15][n]; tb([(c, .98, Z), (c, .98, .055), (c, y, .055), (c, y + .035, .09), (c, y + .035, zz)], .011, m); loft([(y - .03, c, zz, r, r), (y - .015, c, zz, r, r), (y + .02, c, zz, .02, .02)], m, '#ffffff', 24); [esfera(*P_(c + q, .98, .06), .024, m, n=10) for q in (-.09, .09)]
    with lado('E', x0, x1, D, rd * .55, 0): rb(-.2, 1.12, 0, .2, 1.14, .1, *(('pintura', '#f4f2ec') if n < 3 else ('laton', '#ffffff')), .004); [frasco(-.13 + i * .09, 1.14, .05, .028, .19 - i * .025, t, 'negro') for i, t in enumerate(('#d9b27a', '#8fb0a6', '#efe9dc'))]
    if n == 1:
        tb([(X, 2.0, Z), (X, 2.0, rd - .06), (X - .06, 2.0, rd), (x0, 2.0, rd)], .012, 'acero'); cortina_(X - .42, X - .05, .1, 1.985, rd, 'tela', bla, .1, .03)
        with En(*P_(X, 0, (Z + rd - .08) / 2)[::2], FX[3] + PI / 2): u = (rd - .12 - Z) / 2; cortina_(-u, u, .1, 1.985, 0, 'tela', bla, .12, .028)
    else:
        v = x0 + (X - x0) * .46; pl = [[(X, Z), (X, rd)], [(v, rd), (X, rd)]]
        for (a, e), (b_, g) in pl:
            for o in (0, 1): m_([(a, .072, e), (b_, .072, g), (b_, 2.05, g), (a, 2.05, e)], [(0, 1, 2, 3) if o else (3, 2, 1, 0)], [(0, 0), (1, 0), (1, 1), (0, 1)], 'cristal')
            tb([(a, 2.05, e), (b_, 2.05, g)], .011, m)
        tb([(v, .07, rd), (v, 2.05, rd)], .009, m); tb([(X, .07, rd), (X, 2.05, rd)], .011, m); tb([(v + .06, .95, rd), (v + .06, .95, rd + .05), (v + .06, 1.3, rd + .05), (v + .06, 1.3, rd)], .009, m)
    cs(x0, 0, X, rd, 2.1, 0); rb(c - .36, .002, rd + .1, c + .36, .02, rd + .58, 'tela', [0, '#f1ede3', '#e8efe9', '#efe6d2'][n], .008)
    # taza
    t = X + .46 + max(0., W - 4) * .1; rb(t - .19, .38, Z, t + .19, .76, .2, *tz, .03, 3); rb(t - .2, .75, Z, t + .2, .79, .215, *tz, .015, 2); loft([(.002, t, .36, .12, .2), (.12, t, .36, .11, .19), (.28, t, .42, .16, .22), (.38, t, .44, .19, .255), (.4, t, .44, .185, .25)], *tz, 28, .85); loft([(.4, t, .44, .195, .26), (.425, t, .44, .195, .26), (.435, t, .44, .17, .235)], *tz, 28, .85); esfera(*P_(t, .8, .11), .018, m, n=8); cs(t - .2, 0, t + .2, .7, .8)
    cil(t - .32, .62, .74, .1, .052, .052, 'tela', '#fbfaf6'); tb([(t - .32, .68, Z), (t - .32, .68, .16)], .008, m); q = h + .16; rb(t - .3, q, .0 if h < q else Z, t + .3, q + .025, .17, *(('pintura', '#d6b58b') if n < 3 else ('marmolB', '#ffffff')), .004); dobladas(t - .12, q + .026, .09, .24, (bla, TELA), .15); pz('potted_plant_04', t + .17, q + .026, .09, 1, .34, 1400)
    # mueble de lavabo: llega hasta la esquina
    l1 = x1 - .004; l0 = max(t + .42, l1 - [0, 1.0, 2.3, 3.0][n]); w = l1 - l0; tn = [0, ('pintura', '#f3efe6'), ('nogal', '#c9966a'), ('pintura', '#24473c')][n]; y0 = [0, .08, .26, .08][n]; d = max(2, round(w / .48)); rb(l0, y0, Z, l1, .78, .48, *tn, .008, giro=True); y0 < .2 and rb(l0 + .03, 0, .04, l1 - .03, y0, .43, 'negro', '#ffffff', .002)
    for i in range(d): a, b_ = l0 + i * w / d + .008, l0 + (i + 1) * w / d - .008; rb(a, y0 + .03, .478, b_, .755, .497, *tn, .006, giro=True); e = b_ - .05 if i % 2 == 0 else a + .05; cil(e, .5, .62, .51, .006, .006, 'laton' if n > 1 else 'acero', n=8)
    rb(l0 - .012, .78, Z, l1, .82, .51, *(('pintura', '#d6b58b') if n == 1 else ('marmolB', '#ffffff')), .008, 2); cs(l0, 0, l1, .51, .9); L_ = [(l0 + l1) / 2] if w < 1.75 else [l0 + w * .25, l0 + w * .75]
    for a in L_:
        loft([(.82, a, .28, .15, .12), (.87, a, .28, .2, .155), (.93, a, .28, .215, .17), (.935, a, .28, .205, .16)], *tz, 30, .8, tapa=False); loft([(.935, a, .28, .205, .16), (.86, a, .28, .17, .13), (.84, a, .28, .02, .02)], *tz, 30, .8, dentro=True); tb([(a, .82, .075), (a, 1.05, .075), (a, 1.08, .1), (a, 1.075, .19)], .011, m); esfera(*P_(a + .09, .85, .08), .02, m, n=8)
        e = min(.62 if n == 1 else .8, w / len(L_) * .74) / 2; y, Y_ = h + .1, h + .1 + [0, .72, .78, .9][n]; zz = .0
        if n < 3: rb(a - e - .025, y - .025, zz, a + e + .025, Y_ + .025, .028, *(('pintura', '#d6b58b') if n == 1 else ('negro', '#ffffff')), .008, 2); m_([(a - e, y, .036), (a + e, y, .036), (a + e, Y_, .036), (a - e, Y_, .036)], [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)], 'espejo'); rb(a - e * .8, Y_ + .06, .0, a + e * .8, Y_ + .115, .08, 'e_lampara', '#ffffff', .02, 2)
        else:
            e = min(e, .36); cy = Y_ - e; A = [(a - e, y), (a + e, y)] + [(a + e * cos(PI * i / 20), cy + e * sin(PI * i / 20)) for i in range(21)]; m_([(a, (y + cy) / 2, .03)] + [(u, v_, .03) for u, v_ in A], [(0, 1 + i, 1 + (i + 1) % len(A)) for i in range(len(A))], [(.5, .5)] + [((u - a + e) / (2 * e), (v_ - y) / (Y_ - y)) for u, v_ in A], 'espejo'); tb([(u, v_, .024) for u, v_ in A + A[:1]], .016, 'laton')
            for u in ([a - e - .13] if a == L_[0] else []) + ([a + e + .13] if a == L_[-1] else [sum(L_) / 2]): tb([(u, y + .32, .0), (u, y + .32, .08), (u, y + .37, .08)], .009, 'laton'); loft([(y + .37, u, .08, .055, .055), (y + .52, u, .08, .036, .036)], 'e_lampara', '#ffffff', 18)
    a = l0 + .13; frasco(a, .82, .16, .03, .16, '#efe9dc', m); frasco(a + .08, .82, .13, .026, .13, '#8fb0a6', m); n > 1 and dobladas(l1 - .16, .82, .25, .2, (bla, TELA), .24)
    a = (l0 + l1) / 2; k_ = min(w * .78, 1.7) / 2; tapete(a - k_, .62, a + k_, 1.12, [0, '#d8d2c4', '#8fb0a6', '#e3d3ae'][n], [0, '#8d9c95', '#f1ede3', '#24473c'][n], 5, .02)
    if l0 - t > 1.0: mata((t + .22 + l0) / 2, .34)
    # los otros muros
    tins = [0, (bla, '#9fb7ae', bla), (bla, TELA, '#8fb0a6'), (bla, TELA, bla)][n]; mad = [0, ('pintura', '#d6b58b'), ('nogal', '#c9966a'), ('pintura', '#24473c')][n]
    for i, (q, ce, L) in enumerate(lat):
        with lado(q, x0, x1, D, ce, 0):
            u = L / 2
            if i: rb(-.8, .4, .02, .8, .5, .46, 'terciopelo' if n > 1 else 'tela', TELA, .03, 3); [rb(a, 0, b, a + .05, .4, b + .05, *mad, .006) for a in (-.76, .71) for b in (.05, .38)]; rb(-.76, .32, .07, .76, .4, .41, *mad, .006); cs(-.8, .02, .8, .46, .5); rb(-.7, h + .2, 0, .7, h + .3, .025, *mad, .006); [(tb([(a, h + .24, .02), (a, h + .23, .08), (a, h + .27, .09)], .008, m), a in (-.45, .15) and rb(a - .15, h - .55, .03, a + .15, h + .25, .1, 'tela', bla, .03, 3)) for a in (-.45, -.15, .15, .45)]; [mata(a, .3) for a in (-1.35, 1.35)]
            elif n == 1: escalera(-u + .4, tins); cesto(-u + 1.02, .24); macetero(u - .3, .28, 'potted_plant_04', .85, .16, .3, 'pintura', '#efe9dc', 2600); a = (u - .3 - u + 1.02) / 2 + .1; rb(a - .36, h + .15, 0, a + .36, h + .175, .2, *mad, .004); dobladas(a - .15, h + .176, .1, .28, (bla, '#9fb7ae'), .17); [frasco(a + .12 + k * .09, h + .176, .1, .03, .17 - k * .02, t_) for k, t_ in enumerate(('#d9b27a', '#efe9dc'))]
            elif n == 2: torre(-u + .42, mad, tins); cesto(-u + 1.06, .24); riel_t(u - .75, m, (bla, TELA)); macetero(u - .24, .26, 'potted_plant_04', .9, .16, .3, 'pintura', '#efe9dc', 2600); L > 2.9 and banquito(.1, .36, mad)
            else:
                T = min(1.95, L - .75) if L < 2.9 else 1.8; a = -u + .2 + T / 2 if L < 5 else 0; L > 5 and rb(a - T / 2 - .5, .002, .0, a + T / 2 + .5, .012, 1.3, 'marmolN', '#ffffff', .004); tina(a, T); b_ = a + T / 2 + .24; loft([(.002, b_, .4, .13, .13), (.02, b_, .4, .13, .13), (.03, b_, .4, .025, .025), (.46, b_, .4, .025, .025), (.47, b_, .4, .16, .16), (.49, b_, .4, .16, .16)], 'laton', '#ffffff', 22); velas(b_, .4, .49); cs(b_ - .14, .26, b_ + .14, .54, .5)
                if L > 2.9: torre(u - .42, mad, tins) if L > 5 else riel_t(u - .38, m, (bla, TELA), .46)
                if L > 5: riel_t(-u + .5, m, (bla, TELA), .6); [mata(a_, .32) for a_ in (a - T / 2 - .75, a + T / 2 + .75)]
    if k3:  # al centro de un baño grande: tapete y taburete tapizado
        z = k3; loft([(.002, 0, z, 1.05, 1.05), (.016, 0, z, 1.05, 1.05), (.02, 0, z, 1.03, 1.03)], 'tela', [0, '#d8d2c4', '#cfe0da', '#e3d3ae'][n], 48); loft([(.02, 0, z, .4, .4), (.1, 0, z, .42, .42), (.36, 0, z, .43, .43), (.43, 0, z, .4, .4), (.45, 0, z, .3, .3)], 'terciopelo' if n > 1 else 'tela', TELA, 36); loft([(.021, 0, z, .425, .425), (.05, 0, z, .425, .425)], 'laton' if n > 1 else 'nogal', '#ffffff', 36, tapa=False); cs(-.42, z - .42, .42, z + .42, .46)
def silla(x, z, g, mat='terciopelo', tin=TELA):
    c = P_(x, 0, z)
    with En(c[0], c[2], FX[3] + g): [tb([(a, .44, b), (a * 1.08, 0, b + (.03 if b > 0 else -.05))], .014, 'laton') for a in (-.18, .18) for b in (-.17, .18)]; rb(-.23, .42, -.22, .23, .52, .24, mat, tin, .045, 3); rb(-.22, .5, -.26, .22, .95, -.17, mat, tin, .042, 3); cs(-.22, -.22, .22, .22, .9)
def sillam(x, z, g):
    """Silla sencilla de madera"""
    c = P_(x, 0, z); q = ('nogal', '#c8986c')
    with En(c[0], c[2], FX[3] + g):
        rb(-.2, .43, -.2, .2, .462, .21, *q, .012, 2); [rb(a - .017, 0, .16, a + .017, .428, .194, *q, .006) for a in (-.17, .17)]; [rb(a - .017, 0, -.215, a + .017, .9, -.202 + .02, *q, .006) for a in (-.183, .183)]
        [rb(-.164, y, -.211, .164, y + .07, -.191, *q, .006) for y in (.56, .69, .82)]; rb(-.15, .37, .168, .15, .41, .186, *q, .004); cs(-.21, -.22, .21, .22, .9)
def comedor(n, L=1.9):
    if n == 1: t = pz('round_wooden_table_01', 0, 0, 0, esc=.78); a = t[0] / 2; cs(-a, -a, a, a, .75); [sillam(s * (a + .16), 0, -s * PI / 2) for s in (-1, 1)]; pz('ceramic_vase_01', 0, float(t[2]), 0, esc=.8); return
    if n == 2: a, b = L * .42, .42; rb(-a, .71, -b, a, .755, b, 'nogal', '#b98357', .012, 2, giro=True); [rb(p - .035, 0, q - .035, p + .035, .715, q + .035, 'nogal', '#a06c44', .01) for p in (-a + .1, a - .1) for q in (-b + .09, b - .09)]; S = [(p, s) for p in ((-a * .48, a * .48)) for s in (-1, 1)]; [pz('dining_chair_02', p, 0, s * (b + .2), PI if s > 0 else 0, 1, 2200) for p, s in S]; [cs(p - .21, s * (b + .2) - .22, p + .21, s * (b + .2) + .22, .9) for p, s in S]; cs(-a, -b, a, b, .75); loft([(.756, 0, 0, .06, .06), (.8, 0, 0, .14, .14), (.83, 0, 0, .17, .17)], 'pintura', '#f0ece2', 24, tapa=False); [esfera(*P_(p, .82, q), .045, 'pintura', c, n=10) for p, q, c in ((-.05, 0, '#b8261f'), (.05, .03, '#b8261f'), (0, -.055, '#7f9a3a'), (0, .05, '#d9a12b'))]; return
    a, b = L / 2, .5; loft([(.72, 0, 0, a, b), (.735, 0, 0, a + .015, b + .015), (.75, 0, 0, a + .015, b + .015), (.76, 0, 0, a, b)], 'marmol', '#ffffff', 48, .55); [(loft([(0, p, 0, .3, .3), (.03, p, 0, .3, .3), (.05, p, 0, .08, .08), (.68, p, 0, .08, .08), (.72, p, 0, .22, .22)], 'laton', '#ffffff', 28)) for p in (-a * .5, a * .5)]; cs(-a, -b, a, b, .76); k = 3 if L > 2 else 2
    for i in range(k): p = (i - (k - 1) / 2) * 2 * a / (k + .15); [silla(p, s * (b + .24), PI if s > 0 else 0) for s in (-1, 1)]
    if L > 2.1: silla(-a - .26, 0, PI / 2); silla(a + .26, 0, -PI / 2)
    pz('brass_vase_01', 0, .76, 0, esc=.55); [(loft([(.76, p, 0, .045, .045), (.775, p, 0, .04, .04), (.79, p, 0, .012, .012), (.96, p, 0, .012, .012), (.97, p, 0, .025, .025)], 'laton', '#ffffff', 14), cil(p, .97, 1.17, 0, .011, .01, 'pintura', '#f6efdc'), esfera(*P_(p, 1.185, 0), .012, 'e_lampara', n=8)) for p in (-a * .45, a * .45)]
    global H; h = H; t = MOD.get('Chandelier_02') or modelo('Chandelier_02', 7000); al = float(t[1][2]); q = min(1., 1.0 / al); pz('Chandelier_02', 0, h - al * q, 0, esc=q, meta=7000)
MED = [(1.0, .7), (.62, .82), (.62, .82), (.8, .8), (.7, .5), (.7, .5), (1.2, .8)]
def cuadro(x, y, z, g, n, i):
    """n = 1 sencillo, 2 con marialuisa, 3 dorado con su lámpara"""
    CU[0] += 1; w, h = MED[i % 7]; k = [0, .85, 1, 1.15][n]; w, h = w * k / 2, h * k / 2; b = [0, .02, .035, .075][n]
    with En(x, z, g, y=y):
        q = [0, ('negro', '#ffffff'), ('nogal', '#8a5f43'), ('laton', '#ffffff')][n]
        for s in (-1, 1): rb(-w - b, s * h if s > 0 else -h - b, .002, w + b, h + b if s > 0 else -h, .035 + .012 * n, *q, .009, 2); rb(s * w if s > 0 else -w - b, -h, .002, w + b if s > 0 else -w, h, .035 + .012 * n, *q, .009, 2)
        if n == 3: [rb(-w + .0, s * h - (.018 if s > 0 else 0), .01, w, s * h + (.018 if s < 0 else 0), .042, 'laton', '#a8752c', .005) for s in (-1, 1)]; rb(-w * .5, h + b + .06, .09, w * .5, h + b + .09, .13, 'laton', '#ffffff', .012, 2); tb([(0, h + b, .01), (0, h + b + .07, .06), (0, h + b + .075, .1)], .007, 'laton'); rb(-w * .47, h + b + .056, .095, w * .47, h + b + .062, .125, 'e_lampara', '#ffffff', .001)
        a = .055 if n > 1 else 0; zm = [0, .008, .012, .046][n]; e_ = .004; n > 1 and m_([(-w + e_, -h + e_, zm), (w - e_, -h + e_, zm), (w - e_, h - e_, zm), (-w + e_, h - e_, zm)], [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)], 'pintura', '#f3efe6'); p, q = w - a, h - a; r = p / q; u, v = (.5, .5 / r) if r > 1 else (.5 * r, .5); nx, ny = 4, 3
        V = [(-p + 2 * p * i_ / nx, -q + 2 * q * j / ny, zm + .012) for j in range(ny + 1) for i_ in range(nx + 1)]; U = [(.5 - u + 2 * u * i_ / nx, .5 - v + 2 * v * j / ny) for j in range(ny + 1) for i_ in range(nx + 1)]; m_(V, [(j * (nx + 1) + i_, j * (nx + 1) + i_ + 1, (j + 1) * (nx + 1) + i_ + 1, (j + 1) * (nx + 1) + i_) for j in range(ny) for i_ in range(nx)], U, 'lienzo', f'#fffe{i % 4:02x}')
def espejo(n, y=1.5, mx=1.2):
    W, h, y0 = [0, (.5, .7, 1.2), (.62, 1.7, .12), (min(mx, 1.1), 1.95, .1)][n]; w = W / 2; q = [0, ('nogal', '#c8986c'), ('negro', '#ffffff'), ('laton', '#ffffff')][n]; b = [0, .035, .03, .07][n]
    # arriba termina en arco
    ar = [0, 0, w * .35, w * .55][n]; N_ = 16; C = [(w * cos(PI * i / N_), y0 + h - ar + ar * sin(PI * i / N_)) for i in range(N_ + 1)] if ar else [(w, y0 + h), (-w, y0 + h)]; C = [(-w, y0), (w, y0)] + C; c = (0, y0 + h * .45); V = [(*c, .03)] + [(a, d, .03) for a, d in C]; k = len(C); m_(V, [(0, 1 + i, 1 + (i + 1) % k) for i in range(k)], [((a + w) / W, (d - y0) / h) for a, d, _ in V], 'espejo')
    tb([(a, d, .025) for a, d in C] + [(*C[0], .025), (*C[1], .025)][:1], b * .55, *q, 8); m_([(a * 1.0, d, .006) for a, d in C], [tuple(range(k))], [(0, 0)] * k, 'negro')
    if n == 3: tb([(a * .93, y0 + h / 2 + (d - y0 - h / 2) * .965, .035) for a, d in C] + [(C[0][0] * .93, y0 + h / 2 + (C[0][1] - y0 - h / 2) * .965, .035)], .012, 'laton', '#a8752c', 6); [esfera(*P_(a, d, .04), .045, 'laton', n=10) for a, d in (C[0], C[1], (0, y0 + h))]
    SPOT.setdefault('espejo', {})[n] = [*[round(float(v), 3) for v in P_(0, y0 + h / 2, .03)], round(FX[3], 3), W, h]
def lampie(x, z, n):
    c = ('laton', '#ffffff') if n == 3 else ('negro', '#ffffff')
    if n == 2: loft([(0, x, z, .14, .14), (.02, x, z, .14, .14), (.03, x, z, .02, .02)], *c, 22); cil(x, .02, 1.42, z, .011, .011, *c); loft([(1.35, x, z, .2, .2), (1.68, x, z, .14, .14)], 'e_lampara', '#ffffff', 26); cs(x - .12, z - .12, x + .12, z + .12, 1.6)
    else: loft([(0, x, z, .17, .17), (.05, x, z, .17, .17), (.06, x, z, .02, .02)], 'marmol', '#ffffff', 26); tb([(x + .75 * (1 - cos(a)) * (-1 if x > 0 else 1), .05 + 1.95 * sin(a), z) for a in [PI * .62 * i / 12 for i in range(13)]], .012, *c); a = PI * .62; p, y = x + .75 * (1 - cos(a)) * (-1 if x > 0 else 1), .05 + 1.95 * sin(a); loft([(y - .16, p, z, .17, .17), (y - .08, p, z, .15, .15), (y, p, z, .02, .02)], *c, 24); esfera(*P_(p, y - .14, z), .07, 'e_lampara', n=12); cs(x - .15, z - .15, x + .15, z + .15, 1.8)
def macetero(x, z, mod, esc, r=.2, h=.36, mat='pintura', tin='#efe9dc', meta=5200, hu=.06):
    loft([(0, x, z, r * .72, r * .72), (.02, x, z, r * .75, r * .75), (h, x, z, r, r), (h + .01, x, z, r * .97, r * .97), (h - .03, x, z, r * .9, r * .9)], mat, tin, 26, tapa=False); loft([(h - .04, x, z, .01, .01), (h - .04, x, z, r * .92, r * .92)], 'tronco', '#5a4636', 20, tapa=False, dentro=True); pz(mod, x, h - hu, z, x * 1.7, esc, meta); cs(x - r, z - r, x + r, z + r, 1)
def plantas(P):
    for et, n in (('plantas1', 1), ('plantas2', 2), ('plantas3', 3)):
        with En(0, 0, 0, et):
            a, b, c = P[:3]
            if n == 1: t = pz('potted_plant_01', *(a[0], 0, a[1]), esc=1.0); cs(a[0] - .2, a[1] - .2, a[0] + .2, a[1] + .2, 1)
            elif n == 2: macetero(*a, 'calathea_orbifolia_01', 1.15); lampie(*b, 2); t = pz('potted_plant_02', c[0], 0, c[1], esc=1.0); cs(c[0] - .2, c[1] - .2, c[0] + .2, c[1] + .2, 1)
            else: macetero(*a, 'pachira_aquatica_01', 1.0, .26, .44, 'marmol', '#ffffff', 7000); lampie(*b, 3); macetero(*c, 'anthurium_botany_01', 1.15, .22, .5, 'laton', '#ffffff', 5200); [macetero(*q, 'calathea_orbifolia_01', 1.2, .24, .42, 'marmol', '#ffffff') for q in P[3:]]
def camastro(x, z, g, mat=TELA):
    c = P_(x, 0, z)
    with En(c[0], c[2], FX[3] + g): [rb(-.33, .24, b, -.28, .29, b + 1.9, 'nogal', '#c8986c', .008) if 0 else None for b in (0,)]; [rb(s * .33 - .025, .24, 0, s * .33 + .025, .3, 1.95, 'nogal', '#c8986c', .01) for s in (-1, 1)]; [rb(-.32, .26, .05 + i * .17, .32, .285, .17 + i * .17, 'nogal', '#c8986c', .006) for i in range(11)]; [rb(s * .3 - .025, 0, b, s * .3 + .025, .25, b + .05, 'nogal', '#c8986c', .006) for s in (-1, 1) for b in (.2, 1.6)]; rb(-.31, .285, .62, .31, .375, 1.93, 'tela', mat, .035, 3); o = rb(-.31, 0, 0, .31, .09, .72, 'tela', mat, .035, 3); cs(-.33, 0, .33, 1.95, .5)
    return o
def exterior(n, W=4., D=4.):
    if n == 1: t = pz('outdoor_table_chair_set_01', 0, 0, 0, 0, 1, 7000); cs(-t[0] / 2, -t[1] / 2, t[0] / 2, t[1] / 2, .7); return
    if n == 2:
        for s in (-1, 1):
            c = P_(s * .95, 0, -.6)
            with En(c[0], c[2], FX[3]):
                [rb(q * .33 - .025, .24, 0, q * .33 + .025, .3, 1.95, 'nogal', '#c8986c', .01) for q in (-1, 1)]; [rb(-.32, .26, .05 + i * .17, .32, .285, .17 + i * .17, 'nogal', '#c8986c', .006) for i in range(11)]; [rb(q * .3 - .025, 0, b, q * .3 + .025, .25, b + .05, 'nogal', '#c8986c', .006) for q in (-1, 1) for b in (.2, 1.6)]; rb(-.31, .285, .62, .31, .375, 1.93, 'tela', TELA, .035, 3)
                V = []; [V.append((a, .3 + .55 * (1 - t) + dy * .9, .02 + .62 * t + dy * .5)) for dy in (0, .09) for t in (0, .33, .66, 1) for a in (-.31, .31)]; F = [(0, 2, 3, 1), (2, 4, 5, 3), (4, 6, 7, 5), (9, 11, 10, 8), (11, 13, 12, 10), (13, 15, 14, 12), (8, 0, 1, 9), (8, 10, 2, 0), (10, 12, 4, 2), (12, 14, 6, 4), (1, 3, 11, 9), (3, 5, 13, 11), (5, 7, 15, 13)]; m_(V, [f[::-1] for f in F], [(a, b + c) for a, b, c in V], 'tela', TELA, suave=False); cojin(-.2, .7, .1, .2, .86, .32, 'tela', '#f4f0e8', .5); cs(-.33, 0, .33, 1.95, .5)
        cil(0, 0, .1, -.3, .26, .24, 'concreto', '#ffffff', 24); cil(0, .1, 2.55, -.3, .024, .022, 'nogal', '#c8986c'); k = 8; V = [(0, 2.62, -.3)] + [(1.45 * cos(2 * PI * i / 32), 2.14 + (.03 if i % 4 else 0), -.3 + 1.45 * sin(2 * PI * i / 32)) for i in range(32)]; F = [(0, 1 + (i + 1) % 32, 1 + i) for i in range(32)]; m_(V, F, [(a, c) for a, b, c in V], 'tela', TELA, suave=False); m_([(a, b - .008, c) for a, b, c in V], [f[::-1] for f in F], [(a, c) for a, b, c in V], 'tela', '#f1ead9', suave=False); [tb([(0, 2.58, -.3), (1.43 * cos(q), 2.125, -.3 + 1.43 * sin(q))], .008, 'nogal', '#c8986c', 5) for q in [2 * PI * i / 8 for i in range(8)]]; cs(-.24, -.54, .24, -.06, 1.2); loft([(.0, 0, .35, .18, .18), (.4, 0, .35, .16, .16), (.42, 0, .35, .22, .22), (.45, 0, .35, .22, .22)], 'nogal', '#b07f55', 22); cs(-.2, .15, .2, .55, .45); loft([(.45, .06, .35, .03, .03), (.58, .06, .35, .036, .036)], 'pintura', '#e2a24a', 14); return
    w, d = min(W, 3.9) / 2, min(D, 3.6) / 2; q = ('nogal', '#a8784e')
    for a in (-w, w):
        for b in (-d, d): rb(a - .07, 0, b - .07, a + .07, 2.42, b + .07, *q, .012); cs(a - .08, b - .08, a + .08, b + .08, 2.4)
    [rb(-w - .25, 2.42, b - .06, w + .25, 2.58, b + .06, *q, .012, giro=True) for b in (-d, d)]; k = int(2 * w / .3); [rb(-w + i * 2 * w / k - .03, 2.58, -d - .25, -w + i * 2 * w / k + .03, 2.68, d + .25, *q, .008) for i in range(k + 1)]; [cortina_(a - .2 * (a > 0), a + .2 * (a < 0) if 0 else a + .2, .05, 2.4, -d, 'tela', '#f4efe3', .1, .03) for a in (-w + .1, w - .3)]
    for i in range(13): t = i / 12; esfera(*P_(-w + 2 * w * t, 2.4 - .22 * sin(PI * t), 0), .028, 'e_lampara', n=8)
    tb([(-w + 2 * w * i / 24, 2.43 - .22 * sin(PI * i / 24), 0) for i in range(25)], .005, 'negro', n=5); t = pz('stone_fire_pit', 0, 0, .25, 0, .8, 5000); cs(-t[0] * .5, .25 - t[1] * .5, t[0] * .5, .25 + t[1] * .5, .4)
    with En(*P_(0, 0, -d + .12)[::2], FX[3]): rb(-1.25, .08, 0, 1.25, .34, .8, *q, .012); rb(-1.25, .3, 0, 1.25, .72, .12, *q, .012); [rb(-1.22 + i * .815, .33, .1, -1.22 + (i + 1) * .815 - .01, .47, .82, 'tela', '#efe6d2', .05, 3) for i in range(3)]; [cojin(-1.18 + i * .815, .44, .1, -1.22 + (i + 1) * .815 - .05, .84, .32, 'tela', TELA, .45) for i in range(3)]; cs(-1.25, 0, 1.25, .82, .75)
    for s in (-1, 1):
        c = P_(s * (w - .5), 0, .3)
        with En(c[0], c[2], FX[3] - s * PI / 2, y=0): rb(-.42, .08, -.3, .42, .34, .42, *q, .012); rb(-.42, .3, -.32, .42, .68, -.22, *q, .012); rb(-.38, .33, -.22, .38, .46, .42, 'tela', '#efe6d2', .05, 3); cojin(-.33, .43, -.22, .33, .78, -.02, 'tela', TELA, .45); cs(-.42, -.32, .42, .42, .7)
def alberca(x0, z0, x1, z1, hondo=1.25, chica=False, cae=PI):
    """La orilla y el hueco. Nivel 0 y 1: tarima encima; 2 y 3: agua"""
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; W, D = x1 - x0, z1 - z0; EXTRA_['alb'] = [round(v, 2) for v in (x0, z0, x1, z1, hondo)]
    with En(cx, cz, 0, 'alberca01'): k = max(4, int(D / .16)); [rb(-W / 2 + .01, -.02, -D / 2 + i * D / k + .004, W / 2 - .01, .035, -D / 2 + (i + 1) * D / k - .004, 'tabla', '#ffffff' if i % 3 else '#e9d6bd', .006, giro=True, corta=1.2) for i in range(k)]
    with En(cx, cz, 0, 'alberca1'): r = min(1.0, W / 2 - .2, D / 2 - .2); loft([(.03, 0, 0, r, r), (.84, 0, 0, r, r), (.87, 0, 0, r + .03, r + .03), (.89, 0, 0, r + .02, r + .02), (.89, 0, 0, r - .06, r - .06)], 'nogal', '#c8986c', 44, tapa=False); loft([(.89, 0, 0, r - .06, r - .06), (.3, 0, 0, r - .07, r - .07)], 'nogal', '#a8784e', 44, dentro=True); [loft([(y, 0, 0, r + .006, r + .006), (y + .04, 0, 0, r + .006, r + .006)], 'hierro', '#ffffff', 44, tapa=False) for y in (.2, .62)]; loft([(.76, 0, 0, .01, .01), (.76, 0, 0, r - .065, r - .065)], 'agua', '#ffffff', 44, tapa=False, dentro=True); [rb(-.35, .03, r + .02 + i * .26, .35, .5 - i * .24, r + .28 + i * .26, 'nogal', '#c8986c', .01) for i in range(2)]; cs(-r, -r, r, r, .89); cs(-.35, r, .35, r + .52, .5)
    for n, m in ((2, ('mosaico2', '#58b7c4')), (3, ('mosaico2', '#2f8fa8'))):
        with En(cx, cz, 0, f'alberca{n}'):
            a, b = W / 2, D / 2; gx, gz = max(3, int(W / .6)), max(3, int(D / .6)); t = MAT[m[0]]['m']
            def pl(o, u, v, nu, nv, fl): V = [np.array(o) + np.array(u) * i / nu + np.array(v) * j / nv for j in range(nv + 1) for i in range(nu + 1)]; lu, lv = np.linalg.norm(u), np.linalg.norm(v); m_(V, [(q := j * (nu + 1) + i, q + 1, q + nu + 2, q + nu + 1)[::1 if fl else -1] for j in range(nv) for i in range(nu)], [(lu * i / nu / t, lv * j / nv / t) for j in range(nv + 1) for i in range(nu + 1)], *m)
            h = hondo; pl((-a, -h, b), (W, 0, 0), (0, 0, -D), gx, gz, True); pl((-a, -h, -b), (W, 0, 0), (0, h, 0), gx, 3, True); pl((a, -h, b), (-W, 0, 0), (0, h, 0), gx, 3, True); pl((-a, -h, b), (0, 0, -D), (0, h, 0), gz, 3, True); pl((a, -h, -b), (0, 0, D), (0, h, 0), gz, 3, True)
            o = .28; c = ('marmol', '#f6eee0') if n == 2 else ('marmol', '#ffffff'); [rb(-a - o, -.03, s * b if s > 0 else -b - o, a + o, .05, b + o if s > 0 else -b, *c, .015, 2, corta=.7) for s in (-1, 1)]; [rb(s * a if s > 0 else -a - o, -.03, -b, a + o if s > 0 else -a, .05, b, *c, .015, 2, corta=.7) for s in (-1, 1)]
            V = [(-a + W * i / 10, -.09, -b + D * j / 10) for j in range(11) for i in range(11)]; m_(V, [(j * 11 + i, j * 11 + 11 + i, j * 11 + 12 + i, j * 11 + 1 + i) for j in range(10) for i in range(10)], [(p / 1., q / 1.) for p, _, q in V], 'agua')
            [tb([(a - .45 - s, -.75, -b + .1), (a - .45 - s, .55, -b + .1), (a - .45 - s, .72, -b - .04), (a - .45 - s, .55, -b - .2), (a - .45 - s, .04, -b - .2)], .019, 'acero') for s in (0, .48)]; [rb(a - .93, y, -b + .07, a - .45, y + .03, -b + .13, 'acero', '#ffffff', .008) for y in (-.7, -.42, -.2)]
            if n == 3:
              with En(cx, cz, cae):
                if abs(sin(cae)) > .5: a, b = b, a
                w = min(1.3, a - .3); rb(-w - .35, .04, -b - .62, w + .35, 1.15, -b - .24, 'marmolN', '#8a8890', .02, 2); rb(-w - .4, 1.15, -b - .66, w + .4, 1.21, -b - .14, 'marmol', '#ffffff', .012, 2); m_([(-w, 1.16, -b - .13), (w, 1.16, -b - .13), (w, 1.06, -b + .02), (-w, 1.06, -b + .02), (w, .5, -b + .11), (-w, .5, -b + .11), (w, -.09, -b + .15), (-w, -.09, -b + .15)], [(3, 2, 1, 0), (5, 4, 2, 3), (7, 6, 4, 5)], [(0, 1), (2, 1), (2, .9), (0, .9), (2, .45), (0, .45), (2, 0), (0, 0)], 'cascada'); cs(-w - .35, -b - .62, w + .35, -b - .2, 1.2)
              a, b = W / 2, D / 2
              if 1:
                for s in (-1, 1): [esfera(*P_(s * (a - .02), -.5, -b + D * (i + .5) / 3), .07, 'e_blanco', n=10) for i in range(3)]
                if not chica: [macetero(s * (a + .75), b + .2, 'pachira_aquatica_01', 1.05, .26, .44, 'marmol', '#ffffff', 5200) for s in (-1, 1)]
def cuarto(x0, z0, x1, z1, mat, tin='#ffffff', giro=False, y=0., mold=False):
    suelo(x0, z0, x1, z1, y, mat, tin, giro); techo(x0, z0, x1, z1, H, 'blanco'); PISO.append([x0, z0, x1, z1, y])
    if mold: g = G / 2; [caja(*q, 'blanco', sin='A') for q in ((x0 + g, H - .1, z0 + g, x1 - g, H, z0 + g + .07), (x0 + g, H - .1, z1 - g - .07, x1 - g, H, z1 - g), (x0 + g, H - .1, z0 + g + .07, x0 + g + .07, H, z1 - g - .07), (x1 - g - .07, H - .1, z0 + g + .07, x1 - g, H, z1 - g - .07))]
def losa(x0, z0, x1, z1): caja(x0, H + .01, z0, x1, H + .28, z1, 'concreto', '#ffffff'); caja(x0 - .06, H + .28, z0 - .06, x1 + .06, H + .36, z1 + .06, 'pared', '#efe3cc')
def piso_hueco(X, Z, hx0, hz0, hx1, hz1, mat, tin='#ffffff', y=0.):
    """Suelo de afuera con el hueco de la alberca"""
    for x0, z0, x1, z1 in ((X[0], Z[0], X[1], hz0), (X[0], hz1, X[1], Z[1]), (X[0], hz0, hx0, hz1), (hx1, hz0, X[1], hz1)): x1 - x0 > .01 and z1 - z0 > .01 and suelo(x0, z0, x1, z1, y, mat, tin)
def niveles(k, f, x, z, g=0., N=(1, 2, 3)):
    for n in N:
        with En(x, z, g, f'{k}{n}'): f(n)
def cuadros(L):
    for i, a in enumerate(L): # dos cuadros de la misma pared nunca se enciman
        for j, b in enumerate(L[:i]):
            n = (sin(a[3]), cos(a[3])); lado = abs((a[0] - b[0]) * n[1] - (a[2] - b[2]) * n[0]); fondo = abs((a[0] - b[0]) * n[0] + (a[2] - b[2]) * n[1])
            if abs(a[3] - b[3]) < .1 and fondo < .2 and lado < (MED[i % 7][0] + MED[j % 7][0]) / 2 * 1.15 + .17: raise SystemExit(f'CUADROS ENCIMADOS {ZONA} {i} {j} {lado:.2f}')
    for n, c in ((1, 1), (2, 3), (3, len(L))):
        with En(0, 0, 0, f'cuadros{n}'): [cuadro(*q, n, i) for i, q in enumerate(L[:c])]
g_ = G / 2 + .002; PZ = []
exec(open(f'herramientas/plano_{ZONA}.py', encoding='utf-8').read())
EXTRA = dict(**EXTRA_, csl=CSL, spot=SPOT, alto=H, sillas=[])
REJ = (-15, -14, 15, 18) if ZONA == 'mansion' else (-9, -11, 9, 11) if ZONA == 'resi' else (-11, -9, 13, 9) if ZONA == 'garajeg' else (-8, -10, 8, 10)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
