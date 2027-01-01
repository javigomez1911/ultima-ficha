# Ventanas, puertas y casas de pueblo para las zonas nuevas. Son las mismas de zona_pueblo.py. Pide AB y tonos
def ventana(f, u0, h0, u1, h1, luz_, reja, marco='#ffffff'):
    f.vano(u0, h0, u1, h1, .16, 'pintura', marco); f.q(u0, h0, u1, h1, -.16, 'e_ventana' if luz_ else 'vidrio')
    for a, b, c, d in ((u0, h0, u0 + .06, h1), (u1 - .06, h0, u1, h1), (u0, h0, u1, h0 + .06), (u0, h1 - .06, u1, h1), ((u0 + u1) / 2 - .025, h0, (u0 + u1) / 2 + .025, h1), (u0, h0 + (h1 - h0) * .68, u1, h0 + (h1 - h0) * .68 + .04)): f.c(a, b, -.15, c, d, -.1, 'tabla', '#c8a888')
    f.c(u0 - .1, h0 - .1, 0, u1 + .1, h0, .12, 'pintura', marco)
    if reja:
        n = int((u1 - u0) / .13)
        for i in range(n + 1): u = u0 + (u1 - u0) * i / n; f.c(u - .009, h0 + .02, .06, u + .009, h1 - .02, .078, 'hierro', peso=.5)
        for h in (h0 + .08, (h0 + h1) / 2, h1 - .08): f.c(u0, h - .012, .05, u1, h + .012, .09, 'hierro', peso=.5)
def puerta(f, u0, u1, h, tin, h0=0):
    f.vano(u0, h0, u1, h, .2, 'pintura', '#efe6d2'); f.c(u0, h0, -.26, u1, h, -.2, 'puerta', tin); n = 2
    for i in range(2):
        a = u0 + .1 + i * (u1 - u0 - .1) / 2
        for y0, y1 in ((h0 + .15, h0 + .85), (h0 + 1, h - .15)): f.c(a, y0, -.2, a + (u1 - u0 - .3) / 2, y1, -.175, 'puerta', tonos(tin, 1.15))
    f.c(u1 - .13, h0 + .95, -.2, u1 - .08, h0 + 1.15, -.13, 'laton'); f.c(u0 - .14, h0, 0, u0, h + .14, .04, 'pintura', '#efe6d2'); f.c(u1, h0, 0, u1 + .14, h + .14, .04, 'pintura', '#efe6d2'); f.c(u0, h, 0, u1, h + .14, .04, 'pintura', '#efe6d2')
TP = ['#7a4a2c', '#2f5d50', '#3a4c6b', '#7d2f2a', '#57402e']; NUMS = []
def tinaco(x, y, z): torno(x, y, z, [(.55, 0), (.55, .85), (.5, 1), (.2, 1.12), (.18, 1.2), (.001, 1.21)], 'negro', n=20)
def casa_(i, x, z, W, d, pisos, col, num):
    f = Fren(x, z, d); H = 3.7 + (pisos - 1) * 3.1; PR = 10; du = W * .24; van = [(du - .55, .12, du + .55, 2.45)]; v0 = W * .52; v1 = min(W - .7, v0 + 1.9 if W > 8 else v0 + 1.6); van.append((v0, 1.0, v1, 2.45)); alt = []
    if pisos > 1:
        if i % 2: alt = [(du - .5, 3.95, du + .5, 6.0), (v0, 4.5, v1, 5.9)]
        else: alt = [(du - .55, 4.5, du + .55, 5.9), (v0, 4.5, v1, 5.9)]
        if pisos > 2: alt = [(u - .5, y, u + .5, y + 1.95) for y in (3.95, 7.05) for u in (W * .17, W * .5, W * .83)]
    f.muro(W, H, van + alt, 'pared', col); zc = tonos(col, .55)
    for a, b in ((0, du - .69), (du + .69, W)): f.c(a, 0, 0, b, .85, .035, 'pared', zc)
    puerta(f, du - .55, du + .55, 2.45, TP[i % 5], .12); f.c(du - .75, 0, 0, du + .75, .12, .35, 'granito'); lz = rg.random(8) < .62; ventana(f, v0, 1.0, v1, 2.45, lz[0], True)
    for q, a in enumerate(alt):
        ventana(f, *a, lz[1 + q], False)
        if a[1] < 4.2 or pisos > 2:
            y0 = a[1]; f.c(a[0] - .4, y0 - .13, 0, a[2] + .4, y0, .8, 'pintura', '#e9dfca')
            for k in range(14): u = a[0] - .36 + k * (a[2] - a[0] + .72) / 13; f.c(u - .01, y0, .74, u + .01, y0 + .9, .76, 'hierro', peso=.5)
            f.c(a[0] - .4, y0 + .9, .72, a[2] + .4, y0 + .94, .78, 'hierro', peso=.5)
            for u in (a[0] - .38, a[2] + .38): f.c(u - .012, y0 + .9, 0, u + .012, y0 + .94, .76, 'hierro', peso=.5); [f.c(u - .01, y0, n - .01, u + .01, y0 + .9, n + .01, 'hierro', peso=.5) for n in (.15, .35, .55)]
    # remate: teja o pretil
    if i % 3 == 0 and pisos < 3:
        n = f.N; a = f.p(-.15, H + .42, -.5); v = n * .95 + np.array((0, -.42, 0)); L = np.linalg.norm(v); cuad(a + n * .95 + np.array((0, -.42, 0)), f.U, -v / L, W + .3, L, 'teja'); f.c(-.15, H - .1, 0, W + .15, H - .02, .42, 'tabla', '#a08060'); f.muro(W, H + .45, [], 'pared', col, n=-.5, h0=H)
        for k in range(int(W / .6) + 1): f.c(k * .6 - .04 + .05, H - .18, 0, k * .6 + .04 + .05, H - .08, .38, 'tabla', '#8a6a4c')
    else: f.c(-.02, H - .06, -.02, W + .02, H + .02, .1, 'pintura', '#efe6d2'); f.c(0, H, -.18, W, H + .55, 0, 'pared', col); f.c(-.03, H + .55, -.22, W + .03, H + .62, .05, 'pintura', '#efe6d2')
    # costados, techo y azotea
    a, b = f.p(0, 0, 0), f.p(W, 0, -PR); X = sorted((a[0], b[0])); Z = sorted((a[2], b[2])); caja(X[0], 0, Z[0], X[1], H, Z[1], 'pared', tonos(col, .9), sin={'S': 'S', 'N': 'N', 'E': 'E', 'W': 'O'}[d], peso=.35); COL.append([X[0], Z[0], X[1], Z[1], H]); t = f.p(W * .7, 0, -4); tinaco(t[0], H, t[2])
    if i % 2 == 0: g = f.p(min(W - .4, v1 + .55) if W > 8 else W - .45, 2.7, .02); pon('exterior_aircon_unit', g[0] + f.N[0] * .18, g[1], g[2] + f.N[2] * .18, math.atan2(f.N[0], f.N[2]), .8, meta=1500)
    g = f.p(du + .95, 1.25, .07); pon('power_box_01', g[0], g[1] - .2, g[2], math.atan2(f.N[0], f.N[2]), .8, meta=900)
    q = f.p(du, 2.75, .02); NUMS.append([*q, math.atan2(f.N[0], f.N[2]), num]); f.c(du - .06, 2.92, 0, du + .06, 3.0, .2, 'hierro'); f.c(du - .05, 2.82, .1, du + .05, 2.92, .2, 'e_calido'); g = f.p(du, 2.7, .3); luz(g[0], g[1], g[2], 14, (1, .7, .4), .05)
    if i % 2: g = f.p(du + 1.0, 0, .3); pon('potted_plant_04', g[0], AB, g[2], i, 2.8, meta=1800)
