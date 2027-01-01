# Loft de la Torre Los Pinos: techo alto y todo el frente sur de vidrio, con la avenida y el mar abajo
K_ = [1.35]; luz_ = luz; luz = lambda x, y, z, w, *a, **k: luz_(x, y, z, w * K_[0], *a, **k)  # la luz de adentro, pareja con las otras casas
H = 3.4; N, C = -4.2, 4; MARCO = '#2a2c2e'
cuarto(-1.7, N, 6.5, C, 'parquet', '#d8b48c', mold=True); cuarto(-6.5, -.9, -1.7, C, 'parquet', '#d8b48c', mold=True); cuarto(-6.5, N, -1.7, -.9, 'marmolB', '#ffffff')
muro(-6.5, N, 6.5, N, [(5.2, 6.3, 0, 2.3, 'p')], fuera='N'); muro(-6.5, C, 6.5, C, [(.7, 4.1, .12, 2.95, 'v'), (5.5, 8.9, .12, 2.95, 'v'), (9.3, 12.4, .12, 2.95, 'v')], fuera='S'); muro(-6.5, N, -6.5, C, fuera='O'); muro(6.5, N, 6.5, C, [(4.6, 7.3, .12, 2.95, 'v')], fuera='E')
muro(-1.7, N, -1.7, C, [(3.55, 4.45, 0, 2.3, 'p')], g=.12); muro(-6.5, -.9, -1.7, -.9, [(3.6, 4.5, 0, 2.3, 'p')], g=.12); losa(-6.6, N - .1, 6.6, C + .1)
entrada(-.75, N, 0, 1.1, 2.3, tin='#4a5257')
[dicro(x, z, 110) for x in (.2, 2.4, 4.6) for z in (-2.9, -.7, 1.8)]; [dicro(x, z, 90) for x in (-5.3, -2.9) for z in (.3, 2.9)]; [dicro(x, -2.6, 110) for x in (-5.5, -4.1, -2.7)]; plafon(5.0, .9, .22, 110); plafon(-4.1, 1.6, .2, 80)
with En(-4.1, C - g_ - .06, PI): riel(-1.7, 1.7, 0, 3.1)
with En(2.45, C - g_ - .06, PI): riel(-3.45, 3.45, 0, 3.1)
niveles('cocina', lambda n: cocina(n, 4.6, True), 4.0, N + g_); niveles('comedor', lambda n: comedor(n, 2.0), 5.1, .9, PI / 2); niveles('sala', lambda n: sala(n, 4.6, 4.2), 2.96, 2.1, -PI / 2); niveles('cama', cama, -6.5 + g_, 1.6, PI / 2); niveles('bano', lambda n: bano(n, 4.67, 3.17, {'C': [(1.095, 2.195)]}, [('C', -.66, 3.2)]), -4.095, N + g_)
niveles('espejo', lambda n: espejo(n), -1.64, -3.1, PI / 2); cuadros([(-6.5 + g_, 1.95, 1.6, PI / 2), (.76, 1.7, N + g_, 0), (6.5 - g_, 1.7, -.75, -PI / 2), (-5.4, 1.7, -.84, 0), (-1.64, 1.7, -1.5, PI / 2)]); plantas([(6.05, 3.5), (3.75, 3.52), (-2.2, 3.5), (1.34, -3.76)])
