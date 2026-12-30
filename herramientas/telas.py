# Estampados de la tienda: mosaicos sin costura. Verde = segundo color, azul = tercero. python herramientas/telas.py
import math, random, numpy as np; from PIL import Image, ImageDraw, ImageFilter
N, S = 256, 4; W = N * S; R = random.Random(7)
class Tela:
    def __init__(s): s.c = [Image.new('L', (W, W)) for _ in range(2)]; s.d = [ImageDraw.Draw(c) for c in s.c]
    def pol(s, k, pts, f=255):
        for dx in (-W, 0, W):
            for dy in (-W, 0, W): s.d[k].polygon([(x * W + dx, y * W + dy) for x, y in pts], fill=f)
    def cir(s, k, x, y, r, f=255, ry=None): s.pol(k, [(x + r * math.cos(a / 24 * math.tau), y + (ry or r) * math.sin(a / 24 * math.tau)) for a in range(24)], f)
    def lin(s, k, pts, g, f=255):
        for a, b in zip(pts, pts[1:]):
            dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1; nx, ny = -dy / l * g / 2, dx / l * g / 2; s.pol(k, [(a[0] + nx, a[1] + ny), (b[0] + nx, b[1] + ny), (b[0] - nx, b[1] - ny), (a[0] - nx, a[1] - ny)], f); s.cir(k, *b, g / 2, f)
    def fin(s, n):
        a = np.stack([np.zeros((N, N), 'u1')] + [np.asarray(c.resize((N, N), Image.BOX)) for c in s.c], -1); Image.fromarray(a).save(f'publico/mat/t_{n}.webp', lossless=True, method=6); return a
def rec(t, k, x0, y0, x1, y1, f=255): t.pol(k, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], f)
def ruido(fs, sem):
    q = np.random.default_rng(sem); y, x = np.mgrid[0:N, 0:N] / N * math.tau; r = np.zeros((N, N))
    for f in fs:
        for _ in range(9): a, b = q.integers(-f, f + 1, 2); r += np.cos(a * x + b * y + q.random() * 7) / math.sqrt(f)
    return r
def arr(n, g, b=None): z = np.zeros((N, N)); a = np.stack([z, g, z if b is None else b], -1); Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1')).save(f'publico/mat/t_{n}.webp', lossless=True, method=6)
T = {}
t = Tela(); [rec(t, 0, 0, i / 4, 1, i / 4 + .11) for i in range(4)]; t.fin('rayas')
t = Tela(); [rec(t, 0, i / 4, 0, i / 4 + .09, 1) for i in range(4)]; t.fin('vertical')
t = Tela(); [rec(t, 0, i / 8, 0, i / 8 + .012, 1, 170) for i in range(8)]; t.fin('fina')
y, x = np.mgrid[0:N, 0:N] / N; b = lambda v, a, c: ((v % 1 >= a) & (v % 1 < c)).astype(float); sar = (((x + y) * 64).astype(int) % 2)
v, h = b(x * 2, .1, .5), b(y * 2, .1, .5); fv, fh = b(x * 2, .7, .76), b(y * 2, .7, .76); arr('cuadros', np.maximum(fv, fh) * .9, np.clip((v + h) * .5 + v * h * (sar * .3), 0, 1) * (1 - np.maximum(fv, fh)))
v, h = b(x * 4, 0, .5), b(y * 4, 0, .5); arr('mantel', 1 - (v + h) / 2)
t = Tela(); [t.cir(0, (i + (j % 2) * .5) / 4, j / 4, .042) for i in range(4) for j in range(4)]; t.fin('lunares')
t = Tela()
for i in range(4):
    for j in range(2): cx, cy = (i + .5) / 4, (j + .5) / 2; t.pol((i + j) % 2, [(cx, cy - .25), (cx + .125, cy), (cx, cy + .25), (cx - .125, cy)], 235)
for i in range(4): [t.lin(0, [(i / 4 + q * k / 4, k / 2) for k in range(-1, 4)], .007, 160) for q in (1, -1)]
t.fin('rombos')
t = Tela()
for j in range(4): t.lin(0 if j % 2 else 1, [(k / 8, j / 4 + (.09 if k % 2 else 0) + .06) for k in range(9)], .07)
t.fin('zigzag')
def hoja(t, k, x, y, a, l, w, f=255): p = [(x + math.cos(a) * l * u + math.cos(a + 1.571) * w * math.sin(u * math.pi) ** .8 * s, y + math.sin(a) * l * u + math.sin(a + 1.571) * w * math.sin(u * math.pi) ** .8 * s) for s, r in ((1, range(11)), (-1, range(10, -1, -1))) for u in [q / 10 for q in r]]; t.pol(k, p, f)
t = Tela(); P = [(.2, .22, .15), (.7, .16, .11), (.52, .55, .17), (.08, .7, .12), (.86, .78, .15), (.38, .9, .1)]
for px, py, r in P:
    a0 = R.random() * 6
    for q in range(3): hoja(t, 1, px, py, a0 + q * 2.1 + .5, r * 1.75, r * .34)
for px, py, r in P:
    a0 = R.random() * 6
    for q in range(5): a = a0 + q * math.tau / 5; t.cir(1, px + math.cos(a) * r * .52, py + math.sin(a) * r * .52, r * .5, 0); t.cir(0, px + math.cos(a) * r * .52, py + math.sin(a) * r * .52, r * .46)
    for q in range(5): a = a0 + q * math.tau / 5; t.lin(0, [(px, py), (px + math.cos(a) * r * .55, py + math.sin(a) * r * .55)], r * .06, 120)
    t.cir(0, px, py, r * .2, 0); t.cir(1, px, py, r * .17)
t.fin('flores')
t = Tela()
for px, py, a0, k in ((.25, .3, -1.2, 0), (.75, .22, -2, 1), (.55, .75, -1.5, 0), (.05, .85, -.9, 1)):
    for q in range(7): a = a0 + (q - 3) * .42; hoja(t, k, px, py, a, .27 - abs(q - 3) * .025, .028)
    t.lin(k, [(px, py), (px - math.cos(a0) * .14, py - math.sin(a0) * .14)], .014)
t.fin('hojas')
r1, r2 = ruido([2, 3, 4], 3), ruido([2, 3, 5], 11); s = lambda r, u: np.clip((r - u) * 6 + .5, 0, 1); g = s(r1, .9); arr('camo', g, s(r2, .5) * (1 - g))
t = Tela(); pts = []
while len(pts) < 46:
    p = (R.random(), R.random())
    if all(min(abs(p[0] - q[0]), 1 - abs(p[0] - q[0])) ** 2 + min(abs(p[1] - q[1]), 1 - abs(p[1] - q[1])) ** 2 > .0125 for q in pts) or R.random() < .002: pts.append(p)
for px, py in pts:
    r = .042 + R.random() * .02; t.cir(1, px, py, r * .8, 235, r * .65); a0 = R.random() * 6
    for q in range(3): a = a0 + q * 2.09; t.lin(0, [(px + math.cos(a + e * .22) * r, py + math.sin(a + e * .22) * r * .85) for e in range(6)], .021)
t.fin('leopardo')
w = np.sin(y * math.tau * 5 + ruido([1, 2, 3], 5) * 1.15); arr('cebra', np.clip((w - .05) * 5 + .5, 0, 1))
def estrella(t, k, x, y, r, a=0): t.pol(k, [(x + math.sin(a + i * math.pi / 5) * (r if i % 2 == 0 else r * .42), y - math.cos(a + i * math.pi / 5) * (r if i % 2 == 0 else r * .42)) for i in range(10)])
t = Tela(); [estrella(t, 0, (i + (j % 2) * .5) / 3, j / 4 + .08, .062 if (i + j) % 2 else .04, .1) for i in range(3) for j in range(4)]; t.fin('estrellas')
def corazon(t, k, x, y, r, s=1): t.pol(k, [(x + r * math.sin(a) ** 3, y - s * r * (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)) / 16) for a in [q / 40 * math.tau for q in range(40)]])
def naipe(t, k, x, y, r, q):
    if q == 0: corazon(t, k, x, y, r)
    if q == 1: t.pol(k, [(x, y - r * 1.15), (x + r * .8, y), (x, y + r * 1.15), (x - r * .8, y)])
    if q == 2: corazon(t, k, x, y - r * .15, r, -1); t.pol(k, [(x, y), (x + r * .42, y + r * 1.15), (x - r * .42, y + r * 1.15)])
    if q == 3: [t.cir(k, x + a * r, y + b_ * r, r * .5) for a, b_ in ((0, -.55), (.52, .2), (-.52, .2))]; t.pol(k, [(x, y - r * .2), (x + r * .4, y + r * 1.1), (x - r * .4, y + r * 1.1)])
t = Tela(); [naipe(t, 0 if (i + j) % 2 else 1, (i + .5) / 4 + (j % 2) * .0, (j + .5) / 4, .068, (i + 2 * j + j // 2) % 4) for i in range(4) for j in range(4)]; t.fin('naipes')
am = .5 + .16 * np.sin(x * math.tau * 2) + .1 * np.sin(x * math.tau * 5 + 1 + np.sin(y * math.tau) * .8) + .07 * np.sin(x * math.tau * 9 + 2); ho = lambda u: np.clip((y - u) * 40, 0, 1) * np.clip((.985 - y) * 60, 0, 1); g = ho(am + .17); arr('llamas', g, ho(am) * (1 - g))
t = Tela()
def voluta(t, k, x, y, a, r, s): t.lin(k, [(x + math.cos(a + s * u * .33) * r * (1 - u / 17), y + math.sin(a + s * u * .33) * r * (1 - u / 17)) for u in range(16)], .017)
for ox, oy in ((.25, .25), (.75, .75)):
    for q in range(4):
        a = q * math.pi / 2 + .785; vx, vy = ox + math.cos(a) * .135, oy + math.sin(a) * .135
        voluta(t, 0, vx, vy, a + 2.2, .078, 1); voluta(t, 0, vx, vy, a - 2.2, .078, -1); hoja(t, 0, ox, oy, a, .15, .024); hoja(t, 0, ox + math.cos(a) * .16, oy + math.sin(a) * .16, a, .09, .02); hoja(t, 1, ox, oy, a + .785, .12, .03)
    t.cir(0, ox, oy, .034); t.cir(1, ox, oy, .017)
for ox, oy in ((.75, .25), (.25, .75)): naipe(t, 0, ox, oy, .05, 2); [t.cir(1, ox + math.cos(q * .785) * .1, oy + math.sin(q * .785) * .1, .009) for q in range(8)]
t.fin('barroco')
q = np.random.default_rng(2); d = (((x + y) * 128).astype(int) % 4 < 2) * .5 + q.random((N, N)) * .4 + q.random((N, 1)) * .25; arr('mezclilla', d * .55)
t = Tela()
for j in range(8):
    for i in range(8): cx, cy = (i + (j % 2) * .5) / 8, j / 8; t.pol(0, [(cx - .056, cy - .054), (cx + .056, cy - .054), (cx + .05, cy + .054), (cx - .05, cy + .054)], 0)
t.c[0] = Image.new('L', (W, W), 255); t.d[0] = ImageDraw.Draw(t.c[0])
for j in range(8):
    for i in range(8): cx, cy = (i + (j % 2) * .5) / 8, j / 8; t.pol(0, [(cx - .054, cy - .04), (cx - .04, cy - .053), (cx + .04, cy - .053), (cx + .054, cy - .04), (cx + .054, cy + .04), (cx + .04, cy + .053), (cx - .04, cy + .053), (cx - .054, cy + .04)], 0)
t.fin('escamas')
import glob, os; F = sorted(glob.glob('publico/mat/t_*.webp')); H = Image.new('RGB', (7 * 260, (len(F) + 6) // 7 * 260))
for i, f in enumerate(F):
    a = np.asarray(Image.open(f).convert('RGB')).astype(float) / 255; A, B = np.array([165, 29, 34]), np.array([233, 220, 196]); C = (A + B) / 2 * [.7, 1, .8]; o = A * (1 - a[..., 1:2]) + B * a[..., 1:2]; o = o * (1 - a[..., 2:]) + C * a[..., 2:]; H.paste(Image.fromarray(o.astype('u1')), (i % 7 * 260, i // 7 * 260))
H.save('recursos/f2/telas.jpg'); print(len(F), sum(os.path.getsize(f) for f in F) // 1024, 'KB')
# las máscaras ya revisadas pasan a la ropa de cada persona
for i in range(20): Image.open(f'recursos/f2/ms{i}.png').save(f'publico/gente/{i}_m.webp', lossless=True, method=6)
