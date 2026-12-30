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
# ---- línea de lujo
t = Tela()
for i in range(2): # monograma propio: pica en rombo, trébol y ficha
    for j in range(2):
        cx, cy = (i + .25) / 2, (j + .25) / 2; k = (i + j) % 2; q = .1; t.pol(0, [(cx, cy - q), (cx + q, cy), (cx, cy + q), (cx - q, cy)]); t.pol(0, [(cx, cy - .085), (cx + .085, cy), (cx, cy + .085), (cx - .085, cy)], 0); naipe(t, 0, cx, cy, .04, 2 if k else 0); cx, cy = cx + .25, cy + .25; t.cir(0, cx, cy, .085); t.cir(0, cx, cy, .072, 0); [t.cir(0, cx + math.cos(a * math.pi / 2 + .785) * .03, cy + math.sin(a * math.pi / 2 + .785) * .03, .026) for a in range(4)]; t.cir(1, cx, cy, .013); cx -= .25; [t.pol(0, [(x_, y_ - .022), (x_ + .022, y_), (x_, y_ + .022), (x_ - .022, y_)]) for x_, y_ in ((cx, cy), (cx + .25, cy - .25))]
t.fin('mono')
t = Tela()
for i in range(4): # greca
    for j in range(4): x0, y0 = i / 4, j / 4; g = .026; t.lin(0, [(x0, y0 + .2), (x0 + .2, y0 + .2), (x0 + .2, y0 + .04), (x0 + .06, y0 + .04), (x0 + .06, y0 + .13), (x0 + .13, y0 + .13)], g); t.lin(0, [(x0 + .2, y0 + .2), (x0 + .25, y0 + .2)], g)
t.fin('greca')
t = Tela(); [rec(t, 0, i / 4, j / 4 + .1, i / 4 + .25, j / 4 + .15) or rec(t, 0, i / 4 + .1, j / 4, i / 4 + .15, j / 4 + .25) or t.pol(1, [(i / 4 + .125, j / 4 + .085), (i / 4 + .165, j / 4 + .125), (i / 4 + .125, j / 4 + .165), (i / 4 + .085, j / 4 + .125)]) for i in range(4) for j in range(4)]; t.fin('cruces')
t = Tela(); [t.pol(0, [(i / 4, 0), (i / 4 + .11, 0), (i / 4 + 1.11, 1), (i / 4 + 1, 1)]) for i in range(-4, 4)]; t.fin('diagonal')
r1, r2, r3 = ruido([1, 2, 3, 5, 8], 21), ruido([2, 4, 7], 33), ruido([1, 2], 8); arr('acido', np.clip(r1 * .75 + .3, 0, 1) * .85, np.clip(r2 * .9 - .15, 0, 1) * .7)
an = np.arctan2(y - .5, x - .5); ra = np.hypot(x - .5, y - .5); e_ = np.sin(an * 3 + ra * 26 + r1 * .5); bo_ = np.clip((np.minimum.reduce([x, y, 1 - x, 1 - y])) * 12, 0, 1); arr('tiedye', np.clip(e_ * 1.6 * bo_ + .4 * (1 - bo_), 0, 1), np.clip(-e_ * 1.6 - .3, 0, 1) * bo_)
t = Tela(); R2 = random.Random(77)
for _ in range(70): px, py, q, k = R2.random(), R2.random(), .004 + R2.random() ** 3 * .045, R2.random() < .5; t.cir(int(k), px, py, q); [t.cir(int(k), px + (R2.random() - .5) * q * 6, py + (R2.random() - .5) * q * 6, q * .22) for _ in range(4)]
t.fin('salpica')
t = Tela()
from PIL import ImageFont
fo = ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf', int(W * .105)); fs = ImageFont.truetype('C:/Windows/Fonts/impact.ttf', int(W * .1)); an_ = fs.getlength('ÚLTIMA FICHA  ')
for j in range(8):
    for q in range(-2, 3): z_ = Image.new('L', (int(an_), int(W * .125)), 0); ImageDraw.Draw(z_).text((0, W * .062), 'ÚLTIMA FICHA', font=fs, fill=255, anchor='lm'); z_ = z_.resize((W // 2, z_.height)); t.c[j % 2].paste(255, (int(q * W / 2 + (j % 2) * W / 4), int(j * W / 8)), z_)
t.fin('letrero')
t = Tela()
for i in range(3): # medallas barrocas grandes con orla de greca
    pass
for ox, oy, f_ in ((.25, .25, 1), (.75, .75, 1), (.75, .25, .72), (.25, .75, .72)): [t.cir(k, ox, oy, r_ * f_, v_) for k, r_, v_ in ((0, .205, 255), (0, .19, 0), (0, .165, 255), (0, .155, 0))]; [t.cir(1, ox + math.cos(q * math.tau / 20) * .178 * f_, oy + math.sin(q * math.tau / 20) * .178 * f_, .008) for q in range(20)]; [voluta(t, 0, ox + math.cos(q * 1.5708 + .785) * .085 * f_, oy + math.sin(q * 1.5708 + .785) * .085 * f_, q * 1.5708, .06 * f_, 1) for q in range(4)]; naipe(t, 1, ox, oy, .05 * f_, 2)
t.fin('medalla')
t = Tela(); [(t.pol(0, [(cx + math.cos(a * math.pi / 3) * .118, cy + math.sin(a * math.pi / 3) * .118) for a in range(6)]), t.pol(0, [(cx + math.cos(a * math.pi / 3) * .1, cy + math.sin(a * math.pi / 3) * .1) for a in range(6)], 0)) for i in range(3) for j in range(4) for cx, cy in [((i + .5) / 3 - .1667 + (.1667 if j % 2 else 0), (j + .5) / 4)]]; t.fin('panal')
import glob, os; F = sorted(glob.glob('publico/mat/t_*.webp')); H = Image.new('RGB', (7 * 260, (len(F) + 6) // 7 * 260))
for i, f in enumerate(F):
    a = np.asarray(Image.open(f).convert('RGB')).astype(float) / 255; A, B = np.array([165, 29, 34]), np.array([233, 220, 196]); C = (A + B) / 2 * [.7, 1, .8]; o = A * (1 - a[..., 1:2]) + B * a[..., 1:2]; o = o * (1 - a[..., 2:]) + C * a[..., 2:]; H.paste(Image.fromarray(o.astype('u1')), (i % 7 * 260, i // 7 * 260))
H.save('recursos/f2/telas.jpg'); print(len(F), sum(os.path.getsize(f) for f in F) // 1024, 'KB')
# las máscaras ya revisadas pasan a la ropa de cada persona
for i in range(20): Image.open(f'recursos/f2/ms{i}.png').save(f'publico/gente/{i}_m.webp', lossless=True, method=6)
