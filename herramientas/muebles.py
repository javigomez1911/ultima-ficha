# Mesas (sólo sombra), sillas y piezas del foro
if ZONA == 'casino': exec(open('herramientas/club.py', encoding='utf-8').read())
def mesas():
  for k, m in PL['MESA'].items():
    k = k[0]; x, z = m['x'], m['z'] + (0 if k[0] == 'r' else .1); w = 1.5 if k[0] == 'r' else .95; y = 2.62; HT = PL['SALON']['alto'] if abs(x) > 18 else H
    if k[0] == 'r': x += .1
    caja(x - w, y, z - .3, x + w, y + .2, z + .3, 'nogal', '#b98a68', sin='B'); caja(x - w - .015, y - .012, z - .315, x + w + .015, y + .02, z + .315, 'laton', sin='AB'); techo(x - w + .02, z - .28, x + w - .02, z + .28, y + .06, 'e_lampara'); caja(x - w * .72, y + .2, z - .015, x - w * .7, HT, z + .015, 'laton', peso=.3); caja(x + w * .7, y + .2, z - .015, x + w * .72, HT, z + .015, 'laton', peso=.3)
    luz(x, y - .02, z, 62, (1, .88, .7), tipo='AREA', tam=(w * 2 - .1, .5), dir=(0, -1, 0), viva=0)
    # cuerpo de la mesa (sólo sombra) y bancos
    X, Z = m['x'], m['z']
    if k == 'd': bulto(X + m['x0'], .84, Z + m['z0'], X + m['x1'], .95, Z + m['z1']); bulto(X - .9, 0, Z - .35, X + .9, .84, Z + .35); COL.append([X + m['x0'], Z + m['z0'], X + m['x1'], Z + m['z1'], 1])
    elif m['forma'] == 'r': bulto(X + m['x0'], .84, Z + m['z0'], X + m['x1'], .95, Z + m['z1']); bulto(X - 1.5, 0, Z - .35, X - .7, .84, Z + .35); bulto(X + .9, 0, Z - .35, X + 1.7, .84, Z + .35); COL.append([X + m['x0'], Z + m['z0'], X + m['x1'], Z + m['z1'], 1])
    else:
        for i in range(8): s = (i + .5) / 8; a = m['a'] * (math.sqrt(1 - s * s * .96) if m['forma'] == 'd' else (1 - abs(2 * s - 1) ** 2.7) ** .37); bulto(X - a, .84, Z + m['z0'] + s * m['b'] - m['b'] / 16, X + a, .95, Z + m['z0'] + s * m['b'] + m['b'] / 16)
        bulto(X - .5, 0, Z - .25, X + .5, .84, Z + .25); COL.append([X - m['a'], Z + m['z0'], X + m['a'], Z + m['z0'] + m['b'] * (.8 if m['forma'] == 'd' else 1), 1])
    for (sx_, sz_, g) in m['as']: silla_j(X + sx_, Z + sz_, g)
def telon(x0, x1, z, y0, y1, mat, amp=.09, paso=.34):
    n = max(8, int((x1 - x0) / .045)); m = 7; V, UV, F = [], [], []
    for j in range(m + 1):
        for i in range(n + 1): x = x0 + (x1 - x0) * i / n; f = i * (x1 - x0) / n / paso * 2 * PI; V.append((x, y0 + (y1 - y0) * j / m, z + math.sin(f) * amp + math.sin(f * .37 + 1) * amp * .5)); UV.append((x / .8 * 1.6, V[-1][1] / .8))
    for j in range(m):
        for i in range(n): a = j * (n + 1) + i; F.append((a, a + 1, a + n + 2, a + n + 1))
    return malla('telon', V, F, UV, mat)
def foco(x, y, z, r=.05): esfera(x, y, z, r, 'e_lampara', n=8)
