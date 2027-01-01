# Residencia del Bosque: una planta amplia que abre completa a su jardín, con alberca y bardas altas
K_ = [1.25]; luz_ = luz; luz = lambda x, y, z, w, *a, **k: luz_(x, y, z, w * K_[0], *a, **k)  # la luz de adentro, pareja con las otras casas
H = 3.1; N, C, S = -9.5, 0, 10; MARCO = '#3b3f41'
cuarto(-3.4, N, 8, C, 'marmol', '#f1e6d4', mold=True); cuarto(-8, -5.5, -3.4, C, 'parquet', '#c08c60', mold=True); cuarto(-8, N, -3.4, -5.5, 'marmolB', '#f4f1ea')
muro(-8, N, 8, N, [(6.25, 7.35, 0, 2.3, 'p')], fuera='N'); muro(-8, C, 8, C, [(.9, 3.7, .5, 2.6, 'v'), (5.5, 7.6, .3, 2.6, 'v'), (8.4, 11.4, 0, 2.6, 'p'), (12.2, 15.2, .3, 2.6, 'v')], fuera='S'); muro(-8, N, -8, C, fuera='O'); muro(8, N, 8, C, [(6.4, 8.6, .5, 2.6, 'v')], fuera='E')
muro(-3.4, N, -3.4, C, [(2.5, 3.4, 0, 2.3, 'p'), (4.3, 5.2, 0, 2.3, 'p')], g=.12); muro(-8, -5.5, -3.4, -5.5, g=.12); losa(-8.1, N - .1, 8.1, C + .1)
entrada(-1.2, N, 0, 1.1, 2.3, tin='#7a4b30')
[dicro(x, z, 105) for x in (-1.6, 1.4, 4.2, 6.6) for z in (-8.0, -5.0, -1.6)]; [dicro(x, z, 90) for x in (-6.9, -4.6) for z in (-4.4, -1.1)]; [dicro(x, -7.5, 105) for x in (-7.0, -5.7, -4.4)]; plafon(-5.7, -2.8, .2, 90); plafon(1.4, -3.4, .22, 110)
for a, b in ((-5.7, 1.4), (-1.45, 1.05), (5.7, 1.5), (1.9, 1.5)):
    with En(a, C - g_ - .05, PI): riel(-b, b, 0, 2.8)
niveles('cocina', lambda n: cocina(n, 5.4, True), 5.0, N + g_); niveles('comedor', lambda n: comedor(n, 2.2), 5.6, -3.6, PI / 2); niveles('sala', lambda n: sala(n, 4.9, 4.2), 1.57, -2.3, -PI / 2); niveles('cama', cama, -8 + g_, -2.75, PI / 2); niveles('bano', lambda n: bano(n, 3.87, 4.47, {'C': [(-1.495, -.395)]}, [('B', 2.6, 3.5)]), -8 + g_, -7.495, PI / 2)
niveles('espejo', lambda n: espejo(n, mx=.7), -3.34, -5.65, PI / 2); cuadros([(-8 + g_, 1.95, -2.75, PI / 2), (1.2, 1.7, N + g_, 0), (8 - g_, 1.7, -5.2, -PI / 2), (-5.7, 1.7, -5.44, 0), (-3.34, 1.7, -8.3, PI / 2), (-2.6, 1.7, N + g_, 0)]); plantas([(7.5, -.5), (-2.9, -.45), (-3.95, -.5), (.35, -9.0), (7.5, -6.4)])
# --- jardín
K_[0] = 1
B = (1.5, 2.8, 6.9, 8.2); suelo(-8, C, 8, 1.3, 0, 'marmol', '#f1e6d4'); piso_hueco((-1.6, 8), (1.3, S), *B, 'marmol', '#f1e6d4'); suelo(-8, 1.3, -1.6, S, .012, 'pasto'); PISO.append([-8, C, 8, S, 0])
for i in range(7): suelo(-7.4 + i * .84, 1.55, -6.74 + i * .84, 2.15, .02, 'marmol', '#f1e6d4')
for a in ((-8, C, -8, S), (8, C, 8, S), (-8, S, 8, S)): muro(*a, h=2.6, fuera='NSEO', tf='#ece4d4', zoc=False)
for x0, z0, x1, z1 in ((-8.14, C, -7.86, S + .14), (7.86, C, 8.14, S + .14), (-7.86, S - .14, 7.86, S + .14)): caja(x0, 2.6, z0, x1, 2.68, z1, 'concreto', '#cfc8ba')
for i in range(26): rb(-1.35 + i * .35, .02, S - .13, -1.35 + i * .35 + .27, 2.45, S - .08, 'tabla', '#b98a5e', .004, giro=True)
for s in (-1, 1):
    for z in (1.9, 5.2, 8.3): torno(s * 7.86, 1.75, z, [(.03, 0), (.08, .03), (.09, .22), (.03, .26)], 'e_lampara', n=10); luz(s * 7.6, 1.9, z, 55, (1, .76, .48), .1)
for x in (1.2, 4.2, 7.0): luz(x, .5, S - .5, 30, (1, .78, .5), .08)
niveles('exterior', lambda n: exterior(n, 4.0, 3.6), -4.9, 5.1); alberca(*B); arbol(-6.5, 8.6, 4.2, 0)
for x, z in ((-7.5, 2.9), (-7.5, 4.0), (-7.5, 6.4), (-5.0, 9.5), (-3.8, 9.5), (-2.5, 9.5), (.2, 9.3), (7.5, 9.45)): pon('shrub_04', x, 0, z, x * 3, .85, meta=1500)
