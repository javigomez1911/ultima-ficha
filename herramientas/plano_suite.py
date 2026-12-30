# Suite del Hotel Bahía: último piso. Todo el frente sur es ventanal y da a la terraza, con el mar enfrente
K_ = [1.4]; luz_ = luz; luz = lambda x, y, z, w, *a, **k: luz_(x, y, z, w * K_[0], *a, **k)  # la luz de adentro, pareja con las otras casas
H = 3.0; N, C, S = -6, 2, 7.4; MARCO = '#2a2c2e'
cuarto(-2.2, N, 7, C, 'marmol', '#ffffff', mold=True); cuarto(-7, -3, -2.2, C, 'parquet', '#c79a70', mold=True); cuarto(-7, N, -2.2, -3, 'marmolB', '#ffffff')
muro(-7, N, 7, N, [(5.2, 6.3, 0, 2.3, 'p')], fuera='N'); muro(-7, C, 7, C, [(.6, 4.2, .12, 2.65, 'v'), (5.7, 8.7, 0, 2.65, 'p'), (9.4, 13.5, .12, 2.65, 'v')], fuera='S'); muro(-7, N, -7, C, [(4.6, 7.2, .8, 2.5, 'v')] if 0 else [], fuera='O'); muro(7, N, 7, C, [(5.0, 7.4, .12, 2.65, 'v')], fuera='E')
muro(-2.2, N, -2.2, C, [(3.25, 4.15, 0, 2.3, 'p')], g=.12); muro(-7, -3, -2.2, -3, [(3.6, 4.5, 0, 2.3, 'p')], g=.12); losa(-7.1, N - .1, 7.1, C + .1)
entrada(-1.25, N, 0, 1.1, 2.3, tin='#c39a78')
for x in (.4, 2.6, 4.8): [dicro(x, z, 110) for z in (-4.4, -2.2, 0)]
[dicro(x, z, 90) for x in (-5.8, -3.4) for z in (-1.8, .8)]; [dicro(x, -4.5, 110) for x in (-6, -4.6, -3.2)]; plafon(4.2, -3.6, .2, 120); plafon(-4.6, -.5, .2, 80)
with En(-4.6, C - g_ - .06, PI): riel(-1.8, 1.8, 0, 2.8)
with En(4.45, C - g_ - .06, PI): riel(-2.05, 2.05, 0, 2.8)
niveles('cocina', lambda n: cocina(n, 4.6, True), 4.5, N + g_); niveles('comedor', lambda n: comedor(n, 2.0), 5.1, -.5, PI / 2); niveles('sala', lambda n: sala(n, 4.6, 4.2), 2.46, -.05, -PI / 2); niveles('cama', cama, -7 + g_, -.4, PI / 2); niveles('bano', lambda n: bano(n, 4.67, 2.87, {'C': [(1.095, 2.195)]}, [('C', -.66, 3.2)]), -4.595, N + g_)
niveles('espejo', lambda n: espejo(n), -2.14, -4.4, PI / 2); cuadros([(-7 + g_, 1.95, -.4, PI / 2), (.95, 1.7, N + g_, 0), (7 - g_, 1.7, -2.6, -PI / 2), (-5.9, 1.7, -2.93, 0), (-.02, 1.7, N + g_, 0)]); plantas([(6.55, 1.5), (-1.75, 1.45), (-2.7, 1.45), (1.5, -5.55)])
# --- terraza
K_[0] = 1
B = (2.4, 3.9, 5.4, 6.3); piso_hueco((-7, 7), (C, S), *B, 'marmol', '#f4ead6'); PISO.append([-7, C, 7, S, 0])
for a, b in (((-7, C), (-7, S)), ((7, C), (7, S)), ((-7, S), (7, S))):
    x0, z0, x1, z1 = min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1]); caja(x0 - .07, -.3, z0 - .07, x1 + .07, .12, z1 + .07, 'concreto', '#ffffff'); L = max(x1 - x0, z1 - z0); k = round(L / 1.4); COL.append([x0 - .07, z0 - .07, x1 + .07, z1 + .07, 1.1])
    for i in range(k + 1): x, z = x0 + (x1 - x0) * i / k, z0 + (z1 - z0) * i / k; caja(x - .02, .12, z - .02, x + .02, 1.05, z + .02, 'negro')
    tubo([(x0, 1.07, z0), (x1, 1.07, z1)], .026, 'laton'); u = [(x0, .16, z0), (x1, .16, z1), (x1, 1.0, z1), (x0, 1.0, z0)]; malla('g', u, [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)], 'cristal'); malla('g', u, [(3, 2, 1, 0)], [(0, 0), (1, 0), (1, 1), (0, 1)], 'cristal')
for x in (-6.6, -1.6, 1.4, 6.6): torno(x, 0, S - .35, [(.07, 0), (.07, .5)], 'negro', n=12); torno(x, .5, S - .35, [(.07, 0), (.07, .1)], 'e_lampara', n=12); luz(x, .75, S - .5, 36, (1, .76, .48), .08)
niveles('exterior', lambda n: exterior(n, 4.0, 3.4), -4.2, 4.75); alberca(*B, .85, True, -PI / 2)
