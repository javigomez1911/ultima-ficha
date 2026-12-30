# Departamento: arriba de una casa de la Avenida del Puerto. Ventanas al oriente (la calle) y al sur
H = 2.6; S_ = 'S'
cuarto(-.6, -3.6, 4.2, 3.6, 'parquet', '#e8cfae', mold=False); cuarto(-4.2, -.2, -.6, 3.6, 'parquet', '#e8cfae'); cuarto(-4.2, -3.6, -.6, -.2, 'marmolB', '#e9e6df')
muro(-4.2, -3.6, 4.2, -3.6, [(3.95, 4.9, 0, 2.15, 'p')], fuera='N'); muro(-4.2, 3.6, 4.2, 3.6, [(.9, 2.5, .9, 2.2, 'v'), (5.1, 7.3, .9, 2.2, 'v')], fuera='S'); muro(-4.2, -3.6, -4.2, 3.6, fuera='O'); muro(4.2, -3.6, 4.2, 3.6, [(1.2, 2.7, .9, 2.2, 'v'), (4.4, 6.2, .9, 2.2, 'v')], fuera='E')
muro(-.6, -3.6, -.6, 3.6, [(2.0, 2.9, 0, 2.12, 'p'), (3.8, 4.7, 0, 2.12, 'p')], g=.12); muro(-4.2, -.2, -.6, -.2, g=.12); losa(-4.3, -3.7, 4.3, 3.7)
entrada(.225, -3.6, 0); plafon(2.0, 1.7); plafon(2.2, -1.5, .16, 70); plafon(-2.4, 1.7, .17, 70); plafon(-2.4, -1.9, .17, 78, col=(1, .93, .82))
with En(-2.5, 3.6 - g_ - .05, PI): riel(-.8, .8, 0, 2.32)
with En(2.0, 3.6 - g_ - .05, PI): riel(-1.1, 1.1, 0, 2.32)
niveles('cocina', lambda n: cocina(n, 2.9), 2.67, -3.6 + g_); niveles('comedor', lambda n: comedor(n, 1.6), 2.75, -.95); niveles('sala', lambda n: sala(n, 4.6, 2.8), 4.2 - g_, 1.95, -PI / 2); niveles('cama', cama, -4.2 + g_, 1.75, PI / 2); niveles('bano', lambda n: bano(n, 3.27, 3.47, {'C': [(-1.295, -.195)]}, [('B', 2.02, 2.6)]), -4.2 + g_, -1.895, PI / 2)
niveles('espejo', lambda n: espejo(n, mx=.72), -.54, -.25, PI / 2); cuadros([(-4.2 + g_, 1.72, 1.75, PI / 2), (4.2 - g_, 1.6, .25, -PI / 2), (-2.2, 1.6, -.14, 0), (-.54, 1.6, -2.6, PI / 2), (3.66, 1.6, 3.6 - g_, PI)]); plantas([(3.8, 3.2), (-.15, 3.2), (-1.0, 3.2)])
