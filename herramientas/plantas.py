# Faroles, palmeras y árboles que comparten las zonas de afuera. Pide AB, el alto de la banqueta
def farol(x, z):
    torno(x, AB, z, [(.16, 0), (.16, .12), (.1, .2), (.08, .7), (.055, .8), (.045, 3.3), (.07, 3.36), (.05, 3.42)], 'hierro', n=14); torno(x, AB + 3.42, z, [(.06, 0), (.15, .1), (.19, .42)], 'e_lampara', n=8); torno(x, AB + 3.84, z, [(.23, 0), (.2, .06), (.07, .18), (.03, .3), (.001, .34)], 'hierro', n=8); luz(x, AB + 3.6, z, 330, (1, .7, .42), .2); COL.append([x - .12, z - .12, x + .12, z + .12, 4])
def palma(x, z, h, y=AB):
    a = rg.uniform(0, 6.28); P = [(x + math.cos(a) * .5 * (t / 8) ** 2, y + h * t / 8, z + math.sin(a) * .5 * (t / 8) ** 2) for t in range(9)]; tubo(P, [.2 - .085 * t / 8 + .05 * (t == 0) for t in range(9)], 'tronco', n=10); cx, cy, cz = P[-1]; COL.append([x - .2, z - .2, x + .2, z + .2, 6])
    for k in range(22):
        g = k * 2.4 + rg.uniform(-.2, .2); e = .95 - k / 22 * 1.5; L = rg.uniform(2.3, 2.9); V, U, F = [], [], []; dx, dz = math.cos(g), math.sin(g); px, py, pz = cx, cy, cz; an = e
        for i in range(9):
            t = i / 8; w = .42 * (1 - .3 * t)
            for s in (-1, 0, 1): V.append((px - dz * w * s, py - abs(s) * w * .45, pz + dx * w * s)); U.append((t, .5 + s * .5))
            px += dx * math.cos(an) * L / 8; pz += dz * math.cos(an) * L / 8; py += math.sin(an) * L / 8; an -= .2 + .06 * i / 4
        for i in range(8):
            for s in (0, 1): q = i * 3 + s; F.append((q, q + 1, q + 4, q + 3))
        malla('p', V, F, U, 'palmera')
def arbol(x, z, h=4.6, y=AB):
    P = [(x + .12 * math.sin(t), y + h * .5 * t / 5, z + .1 * math.cos(t * 1.3)) for t in range(6)]; tubo(P, [.17, .13, .12, .11, .1, .09], 'tronco', n=9); cx, cy, cz = P[-1]; COL.append([x - .18, z - .18, x + .18, z + .18, 3]); N_ = 95; V, U, F = [], [], []
    for k in range(5): g = k * 1.26 + x; tubo([(cx, cy - .3, cz), (cx + math.cos(g) * .6, cy + .5, cz + math.sin(g) * .6), (cx + math.cos(g) * 1.1, cy + 1.2, cz + math.sin(g) * 1.1)], [.06, .04, .02], 'tronco', n=6)
    for k in range(N_):
        v = rg.normal(size=3); v /= np.linalg.norm(v); r = rg.uniform(.6, 1); c = np.array((cx, cy + 1.1, cz)) + v * np.array((1.65, 1.25, 1.65)) * r; n = v + rg.normal(size=3) * .35; n /= np.linalg.norm(n); a = np.cross(n, (0, 1, .1)); a /= np.linalg.norm(a); b = np.cross(n, a); s = rg.uniform(.45, .7); q = len(V); V += [c - a * s - b * s, c + a * s - b * s, c + a * s + b * s, c - a * s + b * s]; U += [(0, 0), (1, 0), (1, 1), (0, 1)]; F.append((q, q + 1, q + 2, q + 3))
    malla('h', V, F, U, 'copa')
