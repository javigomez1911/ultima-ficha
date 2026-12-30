# Mansión Mirador: doble sala, mármol, chimenea, jardín y alberca larga
K_ = [1.4]; luz_ = luz; luz = lambda x, y, z, w, *a, **k: luz_(x, y, z, w * K_[0], *a, **k)  # la luz de adentro, pareja con las otras casas
H = 3.7; N, C, S = -13, 0, 17
cuarto(-4.5, N, 12, C, 'marmol', '#ffffff', mold=True); cuarto(-12, -6.75, -4.5, C, 'parquet', '#b98357', mold=True); cuarto(-12, N, -4.5, -6.75, 'marmolB', '#ffffff', mold=True)
muro(-12, N, 12, N, [(11.0, 12.6, 0, 2.7, 'p')], fuera='N'); muro(-12, C, 12, C, [(2.2, 5.2, .4, 3.0, 'v'), (8.6, 11.0, .2, 3.0, 'v'), (11.8, 14.6, 0, 3.0, 'p'), (15.4, 17.8, .2, 3.0, 'v'), (19.0, 23.0, .4, 3.0, 'v')], fuera='S'); muro(-12, N, -12, C, fuera='O'); muro(12, N, 12, C, fuera='E')
muro(-4.5, N, -4.5, C, [(5.0, 5.9, 0, 2.5, 'p') if 0 else (6.3, 7.3, 0, 2.5, 'p')], g=.14) if 0 else muro(-4.5, N, -4.5, C, [(6.4, 7.4, 0, 2.5, 'p')], g=.14); muro(-12, -7, -4.5, -7, [(4.0, 5.0, 0, 2.5, 'p')], g=.14) if 0 else muro(-12, -6.75, -4.5, -6.75, [(5.6, 6.6, 0, 2.5, 'p')], g=.14); losa(-12.1, N - .1, 12.1, C + .1)
[entrada(-.2 + s * .4, N, 0, .8, 2.7, tin='#b98a68') for s in (-1, 1)]; SPOT['puerta'] = [-.2, N, 0]
for x, z in ((-1.6, -9.0), (3.6, -9.0), (3.6, -4.4), (-1.6, -9.0))[1:3]:
    torno(x, 0, z, [(.34, 0), (.34, .12), (.27, .16), (.29, .22), (.23, .27)], 'marmol', n=28); torno(x, .27, z, [(.23, 0), (.2, H - .75)], 'marmol', n=28); torno(x, H - .48, z, [(.2, 0), (.25, .05), (.22, .1), (.33, .34), (.33, .48)], 'marmol', n=28); torno(x, H - .5, z, [(.215, 0), (.225, .02), (.215, .04)], 'laton', n=28); COL.append([x - .28, z - .28, x + .28, z + .28, H])
for x, z in ((-.8, -10.6), (3.0, -6.6)): t = pon('Chandelier_03', x, H - 1.25, z, 0, .8, meta=7000); luz(x, H - 1.0, z, 130, (1, .85, .64), .3)
[dicro(x, z, 170) for x in (-2.6, .8, 6, 9.5) for z in (-11, -8.2, -5.2, -2.2)]; [dicro(x, z, 150) for x in (-10, -6.6) for z in (-4.6, -1.6)]; plafon(-8.3, -3.1, .24, 150); [dicro(x, z, 170) for x in (-10.4, -8.2, -6) for z in (-11.4, -8.2)]
# chimenea
with En(12 - g_, -4.2, -PI / 2): rb(-.95, 0, 0, -.62, 1.15, .32, 'marmol', '#ffffff', .012, 2); rb(.62, 0, 0, .95, 1.15, .32, 'marmol', '#ffffff', .012, 2); rb(-.95, .92, 0, .95, 1.15, .33, 'marmol', '#ffffff', .012, 2); rb(-1.08, 1.15, 0, 1.08, 1.22, .42, 'marmol', '#ffffff', .014, 2); rb(-.62, 0, .0, .62, .92, .03, 'ladrillo', '#4a3a34', .002); rb(-1.0, 0, 0, 1.0, .05, .75, 'marmolN', '#ffffff', .01); [cil(0, 0, 0, 0, .001, .001, 'negro') if 0 else tb([(-.4, .12 + (i == 2) * .13, .12 + i % 2 * .12), (.4, .13 + (i == 2) * .13, .14 + i % 2 * .12)], .055, 'tronco', '#6a5040') for i in range(3)]; rb(-.5, 1.22, .0, .5, 2.3, .05, 'laton', '#ffffff', .02, 2); COL.append([12 - .42, -5.3, 12, -3.1, 1.3]); pz('marble_bust_01', -.8, 1.22, .2, 0, .8); pz('brass_vase_01', .8, 1.22, .2, 0, .5); m_([(-.44, 1.28, .054), (.44, 1.28, .054), (.44, 2.24, .054), (-.44, 2.24, .054)], [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)], 'lienzo', '#fffe02'); SPOT['fuego'] = [round(float(v), 2) for v in P_(0, .2, .2)]
for a, b in ((-8.3, 1.5), (9.0, 2.0)):
    with En(a, C - g_ - .06, PI): riel(-b, b, 0, 3.2)
niveles('cocina', lambda n: cocina(n, 6.0, True), 8.2, N + g_); niveles('comedor', lambda n: comedor(n, 2.6), 8.2, -4.2, PI / 2); niveles('sala', lambda n: sala(n, 5.2, 5.2), .85, -2.9, -PI / 2); niveles('cama', cama, -12 + g_, -3.0, PI / 2); niveles('bano', lambda n: bano(n, 6.11, 7.36, {'E': [(5.43, 6.63)]}, [('B', 4.1, 6.0), ('C', 0, 4)], 3.9), -12 + g_, -9.875, PI / 2)
niveles('espejo', lambda n: espejo(n), -4.42, -8.6, PI / 2); cuadros([(-12 + g_, 2.15, -3.0, PI / 2), (-4.42, 1.85, -10.6, PI / 2), (2.9, 1.8, N + g_, 0), (12 - g_, 1.85, -7.2, -PI / 2), (-8.8, 1.85, -6.67, 0), (12 - g_, 1.85, -1.5, -PI / 2), (-2.6, 1.85, N + g_, 0)]); plantas([(11.4, -.7), (-3.9, -.6), (-5.1, -.6), (2.6, -12.4), (-3.9, -12.4)])
rb(-2.0, .003, -12.6, .8, .018, -8.4, 'tela', '#7a2a38', .006); rb(-1.8, .014, -12.4, .6, .021, -8.6, 'tela', '#d9bd86', .004); rb(-1.7, .016, -12.3, .5, .024, -8.7, 'tela', '#7a2a38', .004)
# --- jardín
K_[0] = 1
B = (2.2, 4.8, 9.8, 9.6); suelo(-14, C, 14, 2.4, 0, 'marmol', '#f4ead6'); piso_hueco((0, 12), (2.4, 12), *B, 'marmol', '#f4ead6'); PISO.append([-14, C, 14, S, 0])
for x0, z0, x1, z1 in ((-14, 2.4, 0, 12), (12, 2.4, 14, 12), (-14, 12, 14, S)): suelo(x0, z0, x1, z1, -.004, 'pasto')
for i in range(5): suelo(-6.6 - .55, 2.7 + i * .62, -6.6 + .55, 3.2 + i * .62, .015, 'marmol', '#f4ead6')
suelo(-9.4, 5.6, -3.8, 10.2, .012, 'adoquin')
for a in ((-14, N, -14, S), (14, N, 14, S)): muro(*a, h=2.4, fuera='NSEO', tf='#e9dcc2', zoc=False); caja(a[0] - .13, 2.4, N, a[0] + .13, 2.48, S, 'marmol', '#f4ead6')
for s in (-1, 1): muro(s * 12, N, s * 14, N, h=2.4, fuera='NSEO', tf='#e9dcc2', zoc=False)
# balaustrada al sur, con el mar al fondo
caja(-14, 0, S - .14, 14, .2, S + .14, 'marmol'); caja(-14, .82, S - .16, 14, .96, S + .16, 'marmol'); COL.append([-14, S - .16, 14, S + .16, 1.1])
for i in range(71): torno(-13.8 + i * .394, .2, S, [(.07, 0), (.04, .06), (.085, .22), (.04, .46), (.07, .62)], 'marmol', n=10)
for x in (-14, -7, 0, 7, 14): caja(x - .22, 0, S - .22, x + .22, 1.1, S + .22, 'marmol', '#f6f0e6'); torno(x, 1.1, S, [(.05, 0), (.12, .06), (.14, .26), (.03, .34)], 'e_lampara', n=14); luz(x, 1.7, S - .4, 80, (1, .76, .48), .12)
for x, z, h in ((-12.4, 14.6, 5.4), (12.4, 14.4, 5.8), (-12.6, 4.2, 5), (12.9, 3.6, 5.2)): palma(x, z, h, 0)
arbol(-2.0, 13.6, 4.6, 0)
for i in range(13): pon('shrub_02' if i % 3 == 0 else 'shrub_04', -13.3, 0, 1.0 + i * 1.22, i * 1.3, .85, meta=1300); pon('shrub_04', 13.3, 0, 1.0 + i * 1.22, i * 2.1, .85, meta=1300)
for i in range(8): x = -11 + i * 3.1; abs(x) > .6 and pon('shrub_04', x, 0, S - .75, i, .75, meta=1200)
niveles('exterior', lambda n: exterior(n, 3.9, 3.6), -6.6, 7.9); alberca(*B, cae=-PI / 2)
