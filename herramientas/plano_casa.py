# Casa con patio y alberca: planta baja. El patio da al sur
H = 2.8; N, C, S = -9, -1, 9
cuarto(-2.3, N, 6.5, C, 'marmol', '#ecd6b6', mold=True); cuarto(-6.5, -5.2, -2.3, C, 'parquet', '#d9b78f', mold=True); cuarto(-6.5, N, -2.3, -5.2, 'marmolB', '#e9e6df')
muro(-6.5, N, 6.5, N, [(4.6, 5.55, 0, 2.15, 'p')], fuera='N'); muro(-6.5, C, 6.5, C, [(.9, 3.1, .85, 2.3, 'v'), (5.3, 7.7, 0, 2.35, 'p'), (8.9, 12.1, .3, 2.35, 'v')], fuera='S'); muro(-6.5, N, -6.5, C, [(4.9, 6.0, 1.3, 2.2, 'v')] if 0 else [], fuera='O'); muro(6.5, N, 6.5, C, fuera='E')
muro(-2.3, N, -2.3, C, [(2.4, 3.3, 0, 2.15, 'p'), (4.1, 5.0, 0, 2.15, 'p')], g=.12); muro(-6.5, -5.2, -2.3, -5.2, g=.12); losa(-6.6, N - .1, 6.6, C + .1)
entrada(-1.425, N, 0, tin='#3f6f6a'); [plafon(*q) for q in ((1.0, -3.2), (4.6, -3.4), (3.6, -6.9), (-.8, -7.6))]; plafon(-4.4, -3.0, .18, 80); plafon(-4.4, -7.1, .19, 95, col=(1, .93, .82))
with En(-4.5, C - g_ - .05, PI): riel(-1.1, 1.1, 0, 2.45)
with En(4.0, C - g_ - .05, PI): riel(-1.6, 1.6, 0, 2.5)
with En(0, C - g_ - .05, PI): riel(-1.2, 1.2, 0, 2.5)
niveles('cocina', lambda n: cocina(n, 4.6, True), 3.7, N + g_); niveles('comedor', lambda n: comedor(n, 1.9), 4.9, -3.3, PI / 2); niveles('sala', lambda n: sala(n, 4.6, 3.6), 2.4, -2.75, -PI / 2); niveles('cama', cama, -6.5 + g_, -3.1, PI / 2); niveles('bano', lambda n: bano(n, 3.67, 4.07, {'C': [(-1.495, -.395)]}, [('B', 2.35, 3.2)]), -6.5 + g_, -7.095, PI / 2)
niveles('espejo', lambda n: espejo(n, mx=.7), -2.24, -5.3, PI / 2); cuadros([(-6.5 + g_, 1.85, -3.1, PI / 2), (6.5 - g_, 1.65, -3.4, -PI / 2), (.4, 1.65, N + g_, 0), (-2.24, 1.65, -8.0, PI / 2), (6.5 - g_, 1.65, -5.4, -PI / 2)]); plantas([(6.05, -1.5), (-1.85, -1.45), (-2.8, -1.5), (1.0, -8.5)])
# --- patio
B = (.8, 2.4, 5.0, 7.2); suelo(-6.5, C, 6.5, 1.1, 0, 'adoquin'); piso_hueco((-1.4, 6.5), (1.1, S), *B, 'adoquin'); suelo(-6.5, 1.1, -1.4, S, .012, 'pasto'); PISO.append([-6.5, C, 6.5, S, 0]); [caja(-6.5 + i * .9, 0, 1.1, -6.5 + i * .9 + .86, .06, 1.2, 'marmol', '#ecd6b6', sin='B') for i in range(6)]
for a in ((-6.5, C, -6.5, S), (6.5, C, 6.5, S), (-6.5, S, 6.5, S)): muro(*a, h=2.5, fuera='NSEO', tf='#e8c49a', zoc=False)
for x0, z0, x1, z1 in ((-6.64, C, -6.36, S + .14), (6.36, C, 6.64, S + .14), (-6.36, S - .14, 6.36, S + .14)): caja(x0, 2.5, z0, x1, 2.58, z1, 'teja')
for s in (-1, 1):
    for z in (1.6, 6.4): torno(s * 6.36, 1.75, z, [(.03, 0), (.08, .03), (.09, .22), (.03, .26)], 'e_lampara', n=10); luz(s * 6.1, 1.9, z, 55, (1, .74, .46), .1)
niveles('exterior', lambda n: exterior(n, 3.8, 3.4), -3.95, 4.6); alberca(*B); arbol(-5.4, 7.8, 4.0, 0)
for x, z in ((-6.05, 2.1), (-6.05, 3.2), (-3.4, 8.6), (-2.3, 8.6), (.2, 8.55), (6.05, 8.5)): pon('shrub_04', x, 0, z, x * 3, .8, meta=1500)
