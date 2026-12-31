# La Recta: pista de arrancones detrás de la barda norte del circuito. Corre de poniente a oriente: salida, 720 metros con un arco cada 180 y zona de frenado
AB = .13; tonos = lambda k: '#%02x%02x%02x' % ((int(max(0, min(255, 255 * k))),) * 3); exec(open('herramientas/plantas.py', encoding='utf-8').read())
R_ = PL['RECTA']; X0, X1 = R_['x']; Z0, Z1 = R_['z']; SA, ME = R_['sal'], R_['meta']; CA = R_['car']; PX0, PZ0, PX1, PZ1 = R_['patio']; CX, CZ = R_['cas']; ZM = (CA[0] + CA[1]) / 2; E0 = X1 - 14  # hasta aquí llega el asfalto
# --- suelos: pasto alrededor, un pelo arriba del que ya trae La Costera para que lo iluminen estos postes
for a in range(50, int(X1) + 6, 20):
    for z0, z1 in ((-92, Z0), (Z1, -66.32)): suelo(a, z0, a + 20, z1, .012, 'pasto')
suelo(50, Z0, X0, Z1, .012, 'pasto')
for a in range(256, int(X1) + 96, 20):
    for z0, z1 in ((-100, -92), (-66.32, -40), (-40, -14)): suelo(a, z0, a + 20, z1, 0, 'pasto')
for a in range(56, int(X1) + 90, 20): suelo(a, -116, a + 20, -100, .004, 'pasto')  # hasta el pie de los cerros
for a in (223, 239.5):
    for z0, z1 in ((-66.32, -40), (-40, -14)): suelo(a, z0, a + 16.5, z1, .012, 'pasto')  # entre el circuito y lo nuevo, para que la luz de los postes no se corte
for a in range(int(X1) + 10, int(X1) + 90, 20): suelo(a, -92, a + 20, -66.32, .012, 'pasto')
# --- asfalto por tramos, para que la luz de cada poste se note
n = 74
for i in range(n): a = X0 + (E0 - X0) * i / n; suelo(a, Z0, a + (E0 - X0) / n, Z1, .03, 'asfalto')
for i in range(8):
    for k in range(3): suelo(PX0 + (PX1 - PX0) * i / 8, PZ0 + (PZ1 - PZ0) * k / 3, PX0 + (PX1 - PX0) * (i + 1) / 8, PZ0 + (PZ1 - PZ0) * (k + 1) / 3, .028, 'asfalto')
suelo(E0, Z0, X1, Z1, .03, 'arena' if 'arena' in MAT else 'concreto', '#d8c08c')
# hule quemado: cuatro bandas que se van borrando
for c in CA:
    for s in (-.72, .72):
        for i in range(30):
            a = 78 + i * 7; q = 1 - i / 30; t = .5 + .3 * (i / 30) ** .8 if a >= SA - 4 else .46
            suelo(a, c + s - .24, a + 7, c + s + .24, .05, 'asfalto', tonos(min(.82, t)))
        for i in range(29): a = 288 + i * (E0 - 290) / 29; suelo(a, c + s - .24, a + (E0 - 290) / 29, c + s + .24, .05, 'asfalto', tonos(.82 + .02 * (i % 3)))
# pintura: orillas, centro, salida, sesenta pies, mitad y meta
W_ = '#e6e3da'
for z in (Z0 + .35, Z1 - .47):
    for i in range(36): a = X0 + (E0 - X0) * i / 36; suelo(a, z, a + (E0 - X0) / 36, z + .12, .062, 'pintura', W_)
for a in np.arange(SA + 8, E0 - 2, 6): suelo(a, ZM - .07, a + 3, ZM + .07, .062, 'pintura', '#e8b52a')
for c in CA:
    suelo(SA - .16, c - 1.9, SA + .16, c + 1.9, .064, 'pintura', W_); suelo(SA - 5.4, c - 1.9, SA - 5.28, c - .95, .064, 'pintura', W_); suelo(SA - 5.4, c + .95, SA - 5.28, c + 1.9, .064, 'pintura', W_)
    for d in (18.3, *[x - SA for x in R_['arcos']]): suelo(SA + d, c - 1.9, SA + d + (.12 if d < 20 else .3), c + 1.9, .064, 'pintura', W_)
for r in range(4):
    for k in range(20): suelo(ME + r * .5, Z0 + k * .5, ME + r * .5 + .5, Z0 + k * .5 + .5, .064, 'pintura', W_ if (r + k) % 2 else '#15161a')
# --- bardas bajas rojo y blanco, con hueco en el patio
def murete(a, b, z):
    n = max(1, round((b - a) / 4))
    for i in range(n): x0, x1 = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; c = '#b8261f' if i % 2 else '#ece8de'; caja(x0, 0, z - .22, x1, .34, z + .22, 'concreto', c, sin='BEO', peso=.45); caja(x0, .34, z - .13, x1, .88, z + .13, 'concreto', c, sin='BEO', peso=.45)
    for x, s in ((a, 'O'), (b, 'E')): caja(x - .01, 0, z - .22, x + .01, .88, z + .22, 'concreto', '#ece8de', sin='B')
    COL.append([a, z - .22, b, z + .22, 1.0])
murete(X0, X1, Z0 - .24); murete(PX1, X1, Z1 + .24); murete(X0 - .2, X0 + .2 + .01, ZM); COL.append([X0 - .4, Z0 - .4, X0, Z1 + .2, 1.2]); COL.append([X0 - .4, Z1, PX0, PZ1, 1.2]); COL.append([X1, Z0 - .4, X1 + .4, Z1 + .4, 1.2])
for z in np.arange(Z0 + .2, Z1, 1.02):  # llantas al fondo y en la cabecera
    for x, col in ((X1 - .6, 0), (X0 + .6, 1)):
        for k in range(3): torno(x, k * .27, z, [(.24, .02), (.42, .0), (.5, .05), (.52, .13), (.5, .22), (.42, .27), (.24, .25)], 'negro' if (int(z * 3) + k) % 3 else 'pintura', '#ffffff' if (int(z * 3) + k) % 3 else '#d8d5cc', n=12)
COL.append([X1 - 1.2, Z0, X1, Z1, 1.2]); COL.append([X0, Z0, X0 + 1.15, Z1, 1.2])
# --- postes altos, luz blanca de estadio
for i, x in enumerate(np.arange(72, X1 - 4, 22)):
    z = Z0 - 1.5; tubo([(x, 0, z), (x, 8.6, z)], [.13, .08], 'hierro', n=10); torno(x, 0, z, [(.24, 0), (.24, .12), (.14, .5), (.12, .55)], 'hierro', n=10); tubo([(x, 8.5, z), (x, 8.75, z + 1.6)], .05, 'hierro', n=8); caja(x - .62, 8.66, z + 1.3, x + .62, 8.8, z + 1.9, 'hierro'); techo(x - .55, z + 1.36, x + .55, z + 1.84, 8.655, 'e_blanco')
    luz(x, 8.5, z + 1.7, 8200 if x < 120 or abs(x - ME) < 24 or min(abs(x - a) for a in R_['arcos']) < 12 else 5600, (.9, .95, 1), tipo='SPOT', tam=2.55, dir=(0, -1, .5), r=.3); LUC[-1][3] = 1150; COL.append([x - .18, z - .18, x + .18, z + .18, 8])
# --- la caseta: abajo se apunta uno, arriba se ve toda la pista
a, b, za, zb = CX - 2.6, CX + 2.6, -69.4, -66.5; ROJ, NEG, CRE = '#b2271f', '#23262b', '#f0e6d0'
caja(a, 0, za, b, .16, zb, 'concreto'); caja(a, .16, za, a + .16, 2.9, zb, 'pared', CRE); caja(b - .16, .16, za, b, 2.9, zb, 'pared', CRE); caja(a, .16, zb - .16, b, 5.7, zb, 'pared', CRE); caja(a, .16, za, b, 1.08, za + .16, 'pintura', ROJ); caja(a - .1, 1.08, za - .28, b + .1, 1.16, za + .34, 'acero'); caja(a, 2.5, za, b, 2.9, za + .16, 'pintura', NEG)
for x in (a + .16, CX - .06, b - .28): caja(x, 1.16, za + .02, x + .12, 2.5, za + .14, 'pintura', NEG)
caja(a - .12, 2.9, za - .12, b + .12, 3.08, zb, 'pintura', NEG); caja(a, 3.08, za, a + .14, 5.7, zb, 'pared', CRE); caja(b - .14, 3.08, za, b, 5.7, zb, 'pared', CRE); caja(a, 3.08, za, b, 3.75, za + .14, 'pintura', ROJ); caja(a, 5.35, za, b, 5.7, za + .14, 'pared', CRE); suelo(a + .14, za + .15, b - .14, zb - .16, 3.09, 'madera'); suelo(a + .16, za + .16, b - .16, zb - .16, .17, 'madera')
for k in range(5): x = a + (b - a - .1) * k / 4; caja(x, 3.75, za + .03, x + .1, 5.35, za + .11, 'pintura', NEG)
caja(a - .5, 5.7, za - .8, b + .5, 5.86, zb + .1, 'lamina', NEG); caja(a - .5, 5.86, za - .8, b + .5, 5.92, zb + .1, 'pintura', ROJ)
for y, w in ((2.86, 210), (5.62, 240)): techo(a + 1, za + 1.1, b - 1, za + 1.4, y, 'e_calido'); luz(CX, y - .08, za + 1.3, w, (1, .83, .6), tipo='AREA', tam=(3.2, .3), dir=(0, -1, -.35))
caja(a + .4, .16, zb - .75, b - .4, 1.0, zb - .2, 'nogal'); COL.append([a, za - .28, b, zb, 5.7])
for i in range(9): caja(b + .06, .2 + i * .34, zb - .3 - i * .3, b + .98, .25 + i * .34, zb - .02 - i * .3, 'acero')
for x in (b + .06, b + .96): tubo([(x, .16, zb), (x, 3.1, zb - 2.7), (x, 4.0, zb - 2.7)], .035, 'hierro', n=7); tubo([(x, 1.1, zb), (x, 4.0, zb - 2.7)], .025, 'hierro', n=7)
COL.append([b, za, b + 1.05, zb, 3])
# --- gradas de metal con techo de lona
GA, GB = 94, 122
SILLAS = []
for i in range(5):  # cada asiento queda 43 cm arriba de donde van los pies
    z = -71.5 + i * .8; h = .5 + i * .24; caja(GA, h - .05, z, GB, h, z + .34, 'lamina', '#c9ccd0')
    if i: caja(GA, h - .47, z - .46, GB, h - .43, z - .04, 'acero')
    for x in np.arange(GA + .4, GB, 3.4): caja(x, 0, z + .1, x + .07, h - .05, z + .2, 'hierro')
    if i < 4: SILLAS += [[GA + 1.1 + k * 1.3 + (i % 2) * .5, h, z + .15, PI] for k in range(11 if i else 20)]
for x in (GA, GB - .06): tubo([(x, .5, -71.5), (x, 1.9, -67.95), (x, 2.7, -67.95)], .03, 'hierro', n=7)
for y in (1.9, 2.4): tubo([(GA, y, -67.95), (GB, y, -67.95)], .03, 'hierro', n=7)
COL.append([GA - .1, -71.55, GB + .1, -67.9, 2.2])
for x in np.arange(GA + 1, GB, 6.6): tubo([(x, 0, -67.6), (x, 5.2, -67.6), (x, 5.7, -73.6)], .055, 'hierro', n=8)
for i in range(14): x = GA + i * 2; q = 'lona' if 'lona' in MAT else 'lamina'; malla('t', [(x, 5.28, -68), (x + 2, 5.28, -68), (x + 2, 5.78, -73.8), (x, 5.78, -73.8)], [(0, 1, 2, 3), (3, 2, 1, 0)], [(0, 0), (1, 0), (1, 3), (0, 3)], q, ROJ if i % 2 else CRE, False)
caja(GB + 1.7, 0, Z1 + .4, GB + 2, .95, -66.3, 'concreto', '#ece8de', sin='B'); COL.append([GB + 1.6, Z1 + .2, GB + 2.1, -66, 1.2])  # hasta aquí llega el público
# --- focos colgados sobre la salida
def guia(p, q, baja=.9, n=11):
    P_ = [(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - baja * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t) for t in np.linspace(0, 1, 15)]; tubo(P_, .012, 'negro', n=4)
    for k in range(n): t = (k + .5) / n; x, y, z = (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - baja * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t); torno(x, y - .13, z, [(.001, 0), (.05, .035), (.055, .07), (.025, .12)], 'e_calido', n=8)
    m = [(p[i] + q[i]) / 2 for i in range(3)]; luz(m[0], m[1] - baja - .3, m[2], 130, (1, .74, .42), .3)
for x0, x1 in ((72, 72), (72, 94), (94, 94), (94, 116), (116, 116)): guia((x0, 7.4, Z0 - 1.5), (x1 + (.0 if x1 != 72 else -4), 5.6 if x1 != 72 else 5.4, -73.7 if x1 > 88 else -67.2))
tubo([(68, 0, -67.2), (68, 5.5, -67.2)], .06, 'hierro', n=8); COL.append([67.9, -67.3, 68.1, -67.1, 5])
# --- luz del patio y de las gradas
for x, z in ((66.2, -66.9), (90.6, -67.3)):
    tubo([(x, 0, z), (x, 5.6, z)], [.08, .055], 'hierro', n=10); torno(x, 0, z, [(.17, 0), (.17, .1), (.1, .4), (.08, .45)], 'hierro', n=10); tubo([(x, 5.5, z), (x, 5.7, z - 1.2)], .035, 'hierro', n=8); caja(x - .34, 5.62, z - 1.7, x + .34, 5.74, z - 1.0, 'hierro'); techo(x - .28, z - 1.64, x + .28, z - 1.06, 5.615, 'e_calido')
    luz(x, 5.5, z - 1.4, 2300, (1, .82, .56), tipo='SPOT', tam=2.7, dir=(.12 if x < 80 else -.2, -1, -.4), r=.25); COL.append([x - .15, z - .15, x + .15, z + .15, 5])
luz(CX, 2.8, -70.3, 330, (1, .84, .6), tipo='AREA', tam=(4.6, .5), dir=(0, -1, -.5))
for x in (GA + 4, GA + 14, GA + 24): caja(x - .7, 5.1, -70.1, x + .7, 5.18, -69.9, 'hierro'); techo(x - .66, -70.08, x + .66, -69.92, 5.095, 'e_calido'); luz(x, 5.0, -70, 420, (1, .85, .62), tipo='AREA', tam=(1.4, .3), dir=(0, -1, -.1))
# --- el poste del semáforo y el arco de meta
x = R_['arbol']; caja(x - .3, 0, ZM - .3, x + .3, .3, ZM + .3, 'concreto', '#e8b52a'); caja(x - .09, .3, ZM - .09, x + .09, 3.35, ZM + .09, 'pintura', NEG); caja(x - .1, 1.25, ZM - .4, x + .1, 3.3, ZM + .4, 'pintura', '#101114'); COL.append([x - .3, ZM - .3, x + .3, ZM + .3, 3.3])
for z in (Z0 - 1.0, Z1 + 1.0):
    for q in ((-.28, -.28), (.28, -.28), (.28, .28), (-.28, .28)): tubo([(ME + q[0], 0, z + q[1]), (ME + q[0], 8.2, z + q[1])], .045, 'acero', n=8)
    for y in np.arange(.3, 7.6, .7):
        for q in ((-.28, -.28, .28, -.28), (.28, -.28, .28, .28), (.28, .28, -.28, .28), (-.28, .28, -.28, -.28)): tubo([(ME + q[0], y, z + q[1]), (ME + q[2], y + .7, z + q[3])], .02, 'acero', n=5)
    caja(ME - .5, 0, z - .5, ME + .5, .34, z + .5, 'concreto'); COL.append([ME - .5, z - .5, ME + .5, z + .5, 8])
caja(ME - .3, 6.3, Z0 - 1.4, ME + .3, 8.3, Z1 + 1.4, 'pintura', '#14161a'); caja(ME - .36, 8.3, Z0 - 1.46, ME + .36, 8.4, Z1 + 1.46, 'pintura', ROJ); caja(ME - .36, 6.2, Z0 - 1.46, ME + .36, 6.3, Z1 + 1.46, 'pintura', ROJ)
for c in CA: techo(ME - .15, c - 1.6, ME + .15, c + 1.6, 6.19, 'e_blanco'); luz(ME, 6.1, c, 420, (.95, .97, 1), tipo='AREA', tam=(.4, 3.2), dir=(0, -1, 0))
# --- cosas del patio y del público
def cono(x, z): caja(x - .19, .03, z - .19, x + .19, .06, z + .19, 'negro'); torno(x, .06, z, [(.13, 0), (.095, .17)], 'pintura', '#e2560f', n=12); torno(x, .06, z, [(.095, .17), (.07, .3)], 'pintura', '#f2efe6', n=12); torno(x, .06, z, [(.07, .3), (.03, .52), (.001, .53)], 'pintura', '#e2560f', n=12)
for x, z in ((71.7, -67), (71.7, -69.5), (71.7, -72), (80.3, -72.8), (88.8, -72.9), (65, -73.6)): cono(x, z)
for x, z in ((87.6, -67.2), (88.4, -67.5), (65.0, -67.0), (65.7, -67.2)): torno(x, .03, z, [(.001, .88), (.29, .88), (.3, .86), (.3, .6), (.31, .58), (.3, .56), (.3, .32), (.31, .3), (.3, .28), (.3, 0)][::-1], 'lamina', '#2a5a86' if x > 80 else '#a83227', n=16); COL.append([x - .3, z - .3, x + .3, z + .3, .9])
np_ = 0
LIBRE = lambda x: all(abs(x - a) > 9 for a in (*R_['arcos'], ME)); VE = lambda x: all(not -21 < x - a[0] < 6 for a in R_['anun'])  # que ningún árbol tape un arco ni un anuncio
for x in range(56, int(X1) + 6, 13):
    if not VE(x): continue
    z = -89 + (x * 11 % 5) * .5; np_ += 1
    if x > 350 and (x // 13) % 9 in (2, 3, 4): palma(x, z + 1.5, rg.uniform(6.2, 8.4), 0)
    elif x < 350 or (x // 13) % 9 != 7: arbol(x, z, rg.uniform(5.4, 7.6), 0)
for x in [x for x in range(132, int(X1) - 4, 14) if (x < 258 or x > 282) and (x < 344 or LIBRE(x))]:
    if x > 350 and (x // 14) % 7 in (0, 1): palma(x, -69.4, rg.uniform(5.8, 7.6), 0); continue
    arbol(x, -69.2 - (x * 5 % 3) * .5, rg.uniform(4.6, 5.8), 0)
for x in (90.4, 125): palma(x, -70.0, 6.2, 0)
V, U, F = [], [], []
# empieza antes de donde acaban los del circuito y no baja de siete metros: así no queda un claro por donde se vea el agua
NC = int((X1 + 90 - 244) / 2.78)
for k in range(NC + 1):
    q = 81 + k; x = 20 + 250 * q / 90; h = 8 + 7 * math.sin(q * .13) + 4 * math.sin(q * .31 + 1) + 1.6 * math.sin(q * .83); V += [(x, .06, -103.8), (x, max(7, h + .2), -121.8 - 6 * math.sin(q * .2)), (x, -.5, -150)]; U += [(x / 9, 0), (x / 9, 2), (x / 9, 4)]
for k in range(NC):
    for j in (0, 1): q = k * 3 + j; F.append((q, q + 3, q + 4, q + 1))
malla('cerro', V, F, U, 'pasto', '#7d8a74')
# lomas bajas del lado del mar, después del circuito
V, U, F = [], [], []; NL = int((X1 + 90 - 300) / 6)
for k in range(NL + 1):
    x = 300 + k * 6; h = min(1, k / 9) * (4.2 + 2.2 * math.sin(k * .37) + 1.3 * math.sin(k * .91 + 2)); V += [(x, .06, -13), (x, h, -23 - 3 * math.sin(k * .3)), (x, max(.06, h * .35), -34 - 2 * math.sin(k * .5)), (x, .06, -44)]; U += [(x / 9, 0), (x / 9, 1.2), (x / 9, 2.4), (x / 9, 3.6)]
for k in range(NL):
    for j in range(3): q = k * 4 + j; F.append((q, q + 4, q + 5, q + 1))
malla('loma', V, F, U, 'pasto', '#87937a')
for i in range(26): z = -100 + i * 5; h = 4.5 + 2.2 * math.sin(i * .7) + 1.1 * math.sin(i * 1.9); arbol(X1 + 28 + (i % 3) * 4, z, h + 2.5, 0)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; e = t.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(os.path.abspath(PH + 'c/qwantani_dusk_2_puresky.hdr')); t.links.new(e.outputs[0], t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value = .17
# --- un arco cada cuarto de milla y los anuncios de los negocios del pueblo. Lo escrito se pone en el juego
for x in R_['arcos']:
    for z in (Z0 - .9, Z1 + .9): tubo([(x, 0, z), (x, 7.7, z)], .13, 'acero', n=10); torno(x, 0, z, [(.3, 0), (.3, .3), (.2, .36), (.14, .4)], 'concreto', n=12); COL.append([x - .3, z - .3, x + .3, z + .3, 7])
    for y in (6.2, 7.6): tubo([(x, y, Z0 - .9), (x, y, Z1 + .9)], .07, 'acero', n=8)
    for i in range(12): z = Z0 - .9 + 11.8 * i / 12; tubo([(x, 6.2 if i % 2 else 7.6, z), (x, 7.6 if i % 2 else 6.2, z + 11.8 / 12)], .035, 'acero', n=6)
    caja(x - .12, 5.95, ZM - 2.7, x + .12, 7.85, ZM + 2.7, 'pintura', '#14161a')
    for z in (ZM - 1.6, ZM + 1.6): caja(x - 1.05, 7.95, z - .3, x - .75, 8.03, z + .3, 'hierro'); tubo([(x, 7.85, z), (x - .9, 8.03, z)], .025, 'hierro', n=5)
    luz(x - 1.3, 7.2, ZM, 260, (1, .88, .68), tipo='AREA', tam=(.4, 4.6), dir=(1, -.1, 0), viva=0)
for x, _ in R_['anun']:
    z = Z0 - 5.2
    for q in (-2.2, 2.2): tubo([(x + q * .5 + .1, 0, z + q * .87 - .05), (x + q * .5 + .1, 3.2, z + q * .87 - .05)], .1, 'hierro', n=8)
    # girado sesenta grados: de frente a quien viene corriendo
    u = np.array([.5, 0, .866]); P0 = np.array([x, 2.7, z]); NN = np.array([-.866, 0, .5])
    q = [P0 + u * a + NN * b + np.array([0, y, 0]) for a, y, b in ((-3.3, 0, .06), (3.3, 0, .06), (3.3, 2.7, .06), (-3.3, 2.7, .06), (-3.3, 0, -.1), (3.3, 0, -.1), (3.3, 2.7, -.1), (-3.3, 2.7, -.1))]
    malla('an', q, [(0, 1, 2, 3), (5, 4, 7, 6), (4, 5, 1, 0), (3, 2, 6, 7), (4, 0, 3, 7), (1, 5, 6, 2)], [(0, 0), (1, 0), (1, 1), (0, 1)] * 2, 'pintura', '#23262b', False)
# lo de lejos se ve de pasada: gasta menos del mapa de luz. Y a donde nadie llega no hacen falta choques
Q[:] = [(*q[:8], q[8] * (.6 if q[0][0] > 350 else 1)) for q in Q]; COL[:] = [c for c in COL if c[0] < 350 or not (c[3] < Z0 - .6 or c[1] > Z1 + .6)]
REJ = (50, -92, int(X1) + 6, -66)
EXTRA = dict(sillas=[[round(float(v), 3) for v in p] for p in SILLAS])
