# Muebles del casino: sillas de juego, butacas, reservados y mesitas. Todo en el marco local de cantos.py: miran a +z
import re; TELA = '#ffffff'; ET = ''; CSL = {}; FX = [0., 0., 0., 0.]; sin, cos = math.sin, math.cos
def claro(mat, tin): return tin
exec(open('herramientas/cantos.py', encoding='utf-8').read())
LAT = ('laton', '#ffffff'); VINO = ('terciopelo', '#ffffff'); VERDE = ('cortinaV', '#ffffff')
def arco(r, g0, g1, y0, y1, e, mat, tin='#ffffff', rr=.04, n=20, q=3, cx=0., cz=0.):
    """Pieza curva acolchada: un rectángulo redondeado (grueso e, de y0 a y1) que gira de g0 a g1 grados. 0 es la espalda"""
    rr = min(rr, e * .499, (y1 - y0) * .499); S = []; t = MAT.get(mat, {}).get('m', 1)
    for (a, b, s) in ((e / 2 - rr, y1 - rr, 0), (-e / 2 + rr, y1 - rr, 1), (-e / 2 + rr, y0 + rr, 2), (e / 2 - rr, y0 + rr, 3)):
        for i in range(q + 1): f = (s + i / q) * PI / 2; S.append((a + cos(f) * rr, b + sin(f) * rr))
    S.append(S[0]); V, F, U = [], [], []; k = len(S); l = [0.]
    for a, b in zip(S, S[1:]): l.append(l[-1] + math.hypot(a[0] - b[0], a[1] - b[1]))
    for i in range(n + 1):
        g = math.radians(g0 + (g1 - g0) * i / n)
        for j, (a, b) in enumerate(S): V.append((cx + sin(g) * (r + a), b, cz - cos(g) * (r + a))); U.append((g * r / t, l[j] / t))
    for i in range(n):
        for j in range(k - 1): a = i * k + j; F.append((a, a + k, a + k + 1, a + 1))
    for i, v in ((0, 1), (n, 0)): # las puntas
        c = len(V); g = math.radians(g0 if v else g1); V.append((cx + sin(g) * r, (y0 + y1) / 2, cz - cos(g) * r)); U.append((0, 0)); b = i * k; B = len(V); V += V[b:b + k]; U += U[b:b + k]
        F += [(c, B + j, B + j + 1) if v else (c, B + j + 1, B + j) for j in range(k - 1)]
    # que las caras miren hacia afuera
    a, b, c = (np.array(V[F[0][i]]) for i in (0, 1, 2)); m = np.array((cx + sin(math.radians(g0)) * r, (y0 + y1) / 2, cz - cos(math.radians(g0)) * r)); F = F if np.dot(np.cross(b - a, c - a), (a + c) / 2 - m) > 0 else [f[::-1] for f in F]
    return m_(V, F, U, mat, tin)
def aro(r, y, g, mat=LAT, n=28, m=6): tb([(sin(2 * PI * i / n) * r, y, cos(2 * PI * i / n) * r) for i in range(n + 1)], g, *mat, n=m)
def silla_j(x, z, g, tela=VERDE):
    """Silla alta de mesa de juego. El asiento queda a 69 cm, igual que los bancos de antes"""
    with En(x, z, g):
        loft([(0, 0, 0, .215, .215), (.014, 0, 0, .215, .215), (.03, 0, 0, .17, .17), (.045, 0, 0, .05, .05), (.09, 0, 0, .03, .03), (.56, 0, 0, .027, .027), (.585, 0, 0, .1, .1)], *LAT, 22)
        aro(.165, .27, .0105); [tb([(sin(a) * .02, .27, cos(a) * .02), (sin(a) * .165, .27, cos(a) * .165)], .008, *LAT, n=6) for a in (0, 2.09, 4.19)]
        loft([(.575, 0, .01, .17, .165), (.59, 0, .01, .215, .21), (.64, 0, .01, .232, .225), (.675, 0, .01, .215, .21), (.695, 0, .01, .15, .145)], *tela, 26, .86)
        [tb([(sin(a) * .15, .6, -cos(a) * .15), (sin(a) * .235, .66, -cos(a) * .235), (sin(a) * .25, .86, -cos(a) * .25)], .0095, *LAT, n=6) for a in (-.42, .42)]
        arco(.232, -66, 66, .79, 1.035, .055, *tela, .026, 14)
def butaca(x, z, g, tela=VINO, col=False):
    """Butaca baja envolvente, asiento a 46 cm"""
    with En(x, z, g):
        loft([(0, 0, 0, .27, .27), (.012, 0, 0, .275, .275), (.05, 0, 0, .275, .275), (.06, 0, 0, .1, .1)], *LAT, 28); loft([(.055, 0, .02, .3, .3), (.075, 0, .02, .345, .345), (.28, 0, .02, .355, .355), (.3, 0, .02, .3, .3)], *tela, 30, .9)
        loft([(.29, 0, .05, .27, .28), (.315, 0, .05, .315, .325), (.41, 0, .05, .325, .335), (.445, 0, .05, .3, .31), (.462, 0, .05, .2, .21)], *tela, 30, .8); arco(.372, -118, 118, .1, .745, .105, *tela, .05, 26, 4); arco(.372, -118, 118, .07, .098, .108, *LAT, .004, 26, 1)
    if col: COL.append([x - .4, z - .4, x + .4, z + .4, .75])
def mesita(x, z, r=.2, h=.52, col=True):
    with En(x, z): loft([(0, 0, 0, r * .72, r * .72), (.012, 0, 0, r * .72, r * .72), (.03, 0, 0, r * .3, r * .3), (.05, 0, 0, .022, .022), (h - .05, 0, 0, .022, .022), (h - .025, 0, 0, r * .55, r * .55)], *LAT, 24); loft([(h - .024, 0, 0, r - .006, r - .006), (h - .018, 0, 0, r, r), (h - .006, 0, 0, r, r), (h, 0, 0, r - .006, r - .006)], 'marmolN', '#ffffff', 36); arco(r + .001, -180, 180, h - .02, h - .008, .006, *LAT, .002, 36, 1)
    if col: COL.append([x - r * .8, z - r * .8, x + r * .8, z + r * .8, h])
def lamparita(x, z, y):
    """Lámpara de mesa con pantalla de tela"""
    with En(x, z, y=y): loft([(0, 0, 0, .06, .06), (.01, 0, 0, .06, .06), (.02, 0, 0, .02, .02), (.05, 0, 0, .012, .012), (.21, 0, 0, .012, .012)], *LAT, 18); loft([(.17, 0, 0, .088, .088), (.29, 0, 0, .052, .052)], 'e_dorado', '#ffffff', 22); loft([(.165, 0, 0, .09, .09), (.172, 0, 0, .09, .09)], *LAT, 22, tapa=False); loft([(.288, 0, 0, .054, .054), (.295, 0, 0, .054, .054)], *LAT, 18)
    luz(x, y + .42, z, 9, (1, .68, .36), .06)
def reservado(x, z, g, tela=VERDE):
    """Media luna acolchada con su mesa y su lámpara. Se entra por el frente"""
    with En(x, z, g):
        arco(1.02, -104, 104, 0, .085, .5, 'nogal', '#8a5f43', .01, 30, 1); arco(1.01, -106, 106, .085, .455, .56, *tela, .07, 32, 4); arco(1.33, -110, 110, .06, 1.0, .12, *tela, .05, 34, 4); arco(1.33, -110.5, 110.5, 1.0, 1.022, .07, *LAT, .008, 34, 1)
        k = 15; p = 214 / k; [arco(1.24, -107 + i * p + .35, -107 + (i + 1) * p - .35, .43, .965, .115, *tela, .05, 4, 4) for i in range(k)]
        for i in range(12): c = P_(sin(a := math.radians(-100 + i * 200 / 11)) * 1.12, 0, -cos(a) * 1.12); COL.append([c[0] - .24, c[2] - .24, c[0] + .24, c[2] + .24, 1.0])
    mesita(x, z, .44, .62); lamparita(x, z, .62)
def sofa_c(x, z, g, W=1.9, tela=VERDE):
    """Sofá recto, centrado en (x, z)"""
    with En(x - sin(g) * .44, z - cos(g) * .44, g): sofa(W, *tela, .9, .78, 'laton', 3 if W > 2 else 2, True, .18)
    a, b = abs(cos(g)) * W / 2 + abs(sin(g)) * .45, abs(sin(g)) * W / 2 + abs(cos(g)) * .45; COL.append([x - a, z - b, x + a, z + b, .78])
