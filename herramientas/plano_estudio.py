# Estudio de la Calle Mirador: un solo cuarto con recámara al fondo, cocina y baño. Ventanas al sur, al oriente y al poniente
H = 2.8; MARCO = '#2f3436'; N, S = -3.4, 3.4
cuarto(-.6, N, 4.2, S, 'parquet', '#c9a27a', mold=False); cuarto(-4.2, .1, -.6, S, 'parquet', '#c9a27a'); cuarto(-4.2, N, -.6, .1, 'marmolB', '#e9e6df')
muro(-4.2, N, 4.2, N, [(3.95, 4.9, 0, 2.15, 'p')], fuera='N'); muro(-4.2, S, 4.2, S, [(5.1, 7.2, .8, 2.3, 'v')], fuera='S'); muro(-4.2, N, -4.2, S, [(4.7, 6.1, .9, 2.25, 'v')], fuera='O'); muro(4.2, N, 4.2, S, [(1.2, 2.6, .9, 2.25, 'v')], fuera='E')
muro(-.6, N, -.6, .1, [(2.0, 2.9, 0, 2.12, 'p')], g=.12); muro(-4.2, .1, -.6, .1, g=.12); losa(-4.3, N - .1, 4.3, S + .1)
entrada(.225, N, 0, tin='#35566b'); plafon(2.0, 1.2); plafon(2.2, -1.5, .16, 70); plafon(-2.4, 1.8, .17, 70); plafon(-2.4, -1.65, .17, 78, col=(1, .93, .82))
with En(1.95, S - g_ - .05, PI): riel(-1.05, 1.05, 0, 2.42)
with En(-4.2 + g_ + .05, 2.0, PI / 2): riel(-.7, .7, 0, 2.38)
niveles('cocina', lambda n: cocina(n, 2.9), 2.67, N + g_); niveles('sala', lambda n: sala(n, 4.1, 2.8), .03, 1.2, PI / 2); niveles('cama', cama, -2.4, S - g_, PI); niveles('bano', lambda n: bano(n, 3.27, 3.47, {'C': [(-1.295, -.195)]}, [('B', 2.02, 2.6)]), -4.2 + g_, -1.645, PI / 2)
niveles('espejo', lambda n: espejo(n, mx=.85), -.54, -2.45, PI / 2); cuadros([(-2.4, 1.78, S - g_, PI), (3.66, 1.6, S - g_, PI), (-1.5, 1.6, .16, 0), (-3.2, 1.6, .16, 0)]); plantas([(3.8, 3.04), (.35, 3.06), (3.84, -.72)])
