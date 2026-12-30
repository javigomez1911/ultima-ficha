"""Dibujos propios para playeras, sudaderas y chamarras, y el relieve fino de los tejidos.
python herramientas/graficos.py  ->  publico/mat/graf.webp (6 x 6), publico/mat/t_micro.webp"""
import math, random, numpy as np; from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
W, S, C = 340, 4, 6; Q = W * S; TA = math.tau; FU = 'C:/Windows/Fonts/'
ORO, ROJO, NEG, CRE, VER, AZU = (226, 173, 69), (186, 34, 38), (22, 22, 26), (244, 236, 218), (28, 120, 76), (38, 86, 176)
hoja = Image.new('RGBA', (W * C, W * C)); R = random.Random(4)
class Lz:
    """Lienzo de una celda, en coordenadas de 0 a 1"""
    def __init__(s): s.i = Image.new('RGBA', (Q, Q)); s.d = ImageDraw.Draw(s.i)
    def pol(s, p, c): s.d.polygon([(x * Q, y * Q) for x, y in p], fill=c)
    def cir(s, x, y, r, c, ry=None): ry = ry or r; s.d.ellipse([(x - r) * Q, (y - ry) * Q, (x + r) * Q, (y + ry) * Q], fill=c)
    def lin(s, p, g, c):
        g_ = lambda t: g(t) if callable(g) else g; n = len(p) - 1
        for k in range(n):
            (x0, y0), (x1, y1) = p[k], p[k + 1]; m = max(1, int(math.hypot(x1 - x0, y1 - y0) * Q / 5))
            for j in range(m + 1): t = (k + j / m) / n; r = g_(t) / 2 * Q; x = (x0 + (x1 - x0) * j / m) * Q; y = (y0 + (y1 - y0) * j / m) * Q; s.d.ellipse([x - r, y - r, x + r, y + r], fill=c(t) if callable(c) else c)
    def cur(s, P, g, c, n=60): s.lin(curva(P, n), g, c)
    def txt(s, t, x, y, h, c, f='impact.ttf', borde=0, cb=None, ancho=None, gi=0):
        """Texto centrado; ancho lo estira o encoge a esa medida"""
        fo = ImageFont.truetype(FU + f, int(h * Q * 1.3)); b = fo.getbbox(t); m = int(borde * Q) + 4; q = Image.new('RGBA', (b[2] - b[0] + 2 * m, b[3] - b[1] + 2 * m)); d = ImageDraw.Draw(q); d.text((m - b[0], m - b[1]), t, font=fo, fill=c, stroke_width=int(borde * Q), stroke_fill=cb); k = h * Q / (b[3] - b[1]); w = ancho * Q if ancho else q.width * k; q = q.resize((max(1, int(w)), max(1, int(q.height * k))), Image.LANCZOS)
        if gi: q = q.rotate(gi, expand=True, resample=Image.BICUBIC)
        s.i.alpha_composite(q, (max(0, int(x * Q - q.width / 2)), max(0, int(y * Q - q.height / 2))))
    def arco(s, t, x, y, r, h, c, f='impact.ttf', borde=0, cb=None, a0=-90, paso=None, dentro=False):
        fo = ImageFont.truetype(FU + f, int(h * Q * 1.3)); an = [fo.getlength(q) / Q * 1.06 for q in t]; tot = sum(an); a = -tot / 2
        for q, w in zip(t, an):
            m = (a + w / 2) / r; a += w; g = Image.new('RGBA', (int(h * Q * 2.4),) * 2); d = ImageDraw.Draw(g); d.text((g.width / 2, g.height / 2), q, font=fo, fill=c, anchor='mm', stroke_width=int(borde * Q), stroke_fill=cb); sg = -1 if dentro else 1; g = g.rotate(-math.degrees(m) * sg, resample=Image.BICUBIC); s.i.alpha_composite(g, (int((x + math.sin(m) * r) * Q - g.width / 2), int((y - math.cos(m) * r * sg) * Q - g.height / 2)))
    def contorno(s, g, c):
        """Una orilla alrededor de todo lo dibujado"""
        a = s.i.getchannel('A'); e = a.resize((Q // 4, Q // 4)).filter(ImageFilter.MaxFilter(int(g * Q / 4) * 2 + 1)).resize((Q, Q), Image.BICUBIC); n = Image.new('RGBA', (Q, Q), c + (0,)); n.putalpha(e); n.alpha_composite(s.i); s.i = n; s.d = ImageDraw.Draw(n)
    def fin(s, k, gasta=0):
        i = s.i.resize((W, W), Image.LANCZOS)
        if gasta: q = np.random.default_rng(k).random((W // 2, W // 2)); q = Image.fromarray((q * 255).astype('u1')).resize((W, W), Image.BICUBIC).filter(ImageFilter.GaussianBlur(.8)); a = np.asarray(i).copy(); m = np.asarray(q) / 255; a[..., 3] = (a[..., 3] * np.clip((m - gasta) * 14, 0, 1)).astype('u1'); i = Image.fromarray(a)
        a = np.asarray(i).astype(float); hoja.paste(i, (k % C * W, k // C * W))
def curva(P, n=60):
    """Catmull-Rom por los puntos"""
    P = [P[0], *P, P[-1]]; o = []
    for i in range(1, len(P) - 2):
        for j in range(n // (len(P) - 3) + 1): t = j / (n // (len(P) - 3) + 1); a, b, c, d = P[i - 1:i + 3]; o.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return o + [P[-1]]
bz = lambda a, b, c, d, n=24: [tuple((1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k] for k in (0, 1)) for t in [i / n for i in range(n + 1)]]
esp = lambda p, x=.5: [(2 * x - a, b) for a, b in reversed(p)]
def pica(x, y, s): d = bz((0, -1), (.28, -.45), (.92, -.2), (.88, .3)) + bz((.88, .3), (.84, .8), (.28, .78), (.12, .42)) + [(.34, 1), (0, 1)]; d = d + [(-a, b) for a, b in reversed(d)]; return [(x + a * s, y + b * s) for a, b in d]
def corazon(x, y, s): d = bz((0, -.5), (.18, -1.05), (1.05, -1), (.98, -.25)) + bz((.98, -.25), (.92, .3), (.3, .62), (0, 1)); return [(x + a * s, y + b * s) for a, b in d + [(-a, b) for a, b in reversed(d)]]
def corona(x, y, s): return [(x + a * s, y + b * s) for a, b in [(-1, .55), (-1.1, -.45), (-.55, .02), (0, -.75), (.55, .02), (1.1, -.45), (1, .55)]]
def estre(x, y, r, q=.42, n=5, g=0): return [(x + math.sin(i * math.pi / n + g) * (q * r if i % 2 else r), y - math.cos(i * math.pi / n + g) * (q * r if i % 2 else r)) for i in range(2 * n)]
def flama(z, x, y, w, h, sem=1, cs=((186, 34, 22), (236, 110, 24), (250, 196, 60))):
    r = random.Random(sem)
    for k, c in enumerate(cs):
        for i in range(9): u = i / 8 * 2 - 1; hh = h * (1 - k * .27) * (.55 + .45 * r.random()) * (1 - .4 * u * u); b = w / 9 * (1.25 - k * .2); X = x + u * w / 2; f = (r.random() - .5) * w * .22; L = bz((X - b, y), (X - b * 1.3, y - hh * .5), (X + f - b * .2, y - hh * .5), (X + f, y - hh)); z.pol(L + list(reversed(bz((X + b, y), (X + b * 1.2, y - hh * .4), (X + f + b * .7, y - hh * .45), (X + f, y - hh)))), c)
def ala(z, x, y, s, sg, c, c2):
    for n, l0, l1, k in ((9, .62, 1, c2), (8, .4, .66, c), (6, .22, .38, c2)):
        for i in range(n): t = i / (n - 1); a = -.35 + t * 1.5; l = (l0 + (l1 - l0) * math.sin((1 - t) * 1.5)) * s; X = x + sg * (.08 + .25 * (1 - t)) * s; Y = y - .28 * s * (1 - t) ** 1.4; ex, ey = X + sg * math.cos(a) * l, Y + math.sin(a) * l * .8; w = .075 * s; nx, ny = -math.sin(a) * w, math.cos(a) * w * sg; P = bz((X, Y), (X + sg * l * .3 + nx, Y + ny), (ex - sg * l * .1 + nx, ey - .05 * s + ny), (ex, ey)) + list(reversed(bz((X, Y), (X + sg * l * .3 - nx, Y - ny), (ex - sg * l * .1 - nx, ey - .05 * s - ny), (ex, ey)))); z.pol(P, k); z.lin([(X, Y), (ex, ey)], .004, NEG)
def calavera(z, x, y, s, c=CRE, n=NEG):
    z.cir(x, y - .15 * s, .62 * s, c, .58 * s); z.pol([(x - .4 * s, y + .2 * s), (x + .4 * s, y + .2 * s), (x + .33 * s, y + .72 * s), (x - .33 * s, y + .72 * s)], c); z.cir(x - .47 * s, y + .12 * s, .14 * s, c); z.cir(x + .47 * s, y + .12 * s, .14 * s, c)
    for k in (-1, 1): z.cir(x + k * .25 * s, y - .02 * s, .175 * s, n, .19 * s); z.lin([(x + k * .12 * s, y - .3 * s), (x + k * .42 * s, y - .24 * s)], .02 * s, n)
    z.pol([(x, y + .14 * s), (x + .1 * s, y + .34 * s), (x, y + .29 * s), (x - .1 * s, y + .34 * s)], n)
    for i in range(-2, 3): z.lin([(x + i * .12 * s, y + .48 * s), (x + i * .115 * s, y + .74 * s)], .022 * s, n)
    z.lin([(x - .32 * s, y + .5 * s), (x + .32 * s, y + .5 * s)], .018 * s, n)
def voluta(z, x, y, s, a0, sg, c, g=.03): z.lin([(x + math.cos(a0 + sg * t * 7.5) * s * (1 - t) ** 1.2, y + math.sin(a0 + sg * t * 7.5) * s * (1 - t) ** 1.2) for t in [i / 60 for i in range(58)]], lambda t: g * (1 - .5 * t), c)
# 0 letrero universitario
z = Lz(); z.arco('MIRADOR', .5, .92, .6, .125, CRE, 'georgiab.ttf', .012, ROJO); z.txt('CASINO', .5, .6, .15, ORO, 'georgiab.ttf', .01, NEG, .62); z.pol(pica(.5, .84, .1), CRE); z.lin([(.14, .84), (.36, .84)], .012, CRE); z.lin([(.64, .84), (.86, .84)], .012, CRE); z.fin(0)
# 1 pica en llamas
z = Lz(); flama(z, .5, .8, .84, .74, 3); z.pol(pica(.5, .6, .3), NEG); z.pol(pica(.5, .6, .22), (44, 44, 52)); z.pol(pica(.5, .59, .12), CRE); z.fin(1)
# 2 calavera con baraja
z = Lz()
for k, a in enumerate((-32, -11, 11, 32)): q = Image.new('RGBA', (int(.3 * Q), int(.42 * Q))); d = ImageDraw.Draw(q); d.rounded_rectangle([4, 4, q.width - 4, q.height - 4], .03 * Q, fill=CRE, outline=NEG, width=8); d.text((.03 * Q, .012 * Q), 'AKQJ'[k], font=ImageFont.truetype(FU + 'georgiab.ttf', int(.085 * Q)), fill=ROJO if k % 2 else NEG); q = q.rotate(-a, expand=True, resample=Image.BICUBIC); z.i.alpha_composite(q, (int((.5 + math.sin(math.radians(a)) * .42) * Q - q.width / 2), int((.62 - math.cos(math.radians(a)) * .34) * Q - q.height / 2)))
z.cir(.5, .62, .27, NEG, .29); calavera(z, .5, .62, .36); z.fin(2)
# 3 serpiente coral
z = Lz(); P = [(.62, .09), (.42, .12), (.3, .25), (.5, .36), (.74, .46), (.68, .64), (.42, .62), (.24, .7), (.34, .88), (.62, .9), (.84, .82)]; z.cur(P, lambda t: .135 * (1 - t ** 3) + .012, NEG, 200); an = [ROJO, NEG, (240, 226, 190), NEG]; z.cur(P, lambda t: .11 * (1 - t ** 3) + .004, lambda t: an[int(t * 52) % 4] if t > .06 else NEG, 200); z.cir(.66, .1, .095, NEG, .07); z.cir(.665, .1, .078, ROJO, .054); z.cir(.69, .075, .016, CRE); z.cir(.694, .075, .008, NEG); z.lin([(.74, .11), (.82, .12), (.87, .09)], .008, ROJO); z.lin([(.82, .12), (.87, .15)], .008, ROJO); z.fin(3)
# 4 cruz gótica
z = Lz()
def cruz(z, x, y, s, c, c2):
    for a, l in ((-90, .82), (0, .66), (180, .66), (90, 1.02)): r = math.radians(a); ux, uy = math.cos(r), math.sin(r); f = lambda u, v: (x + (ux * u - uy * v) * s, y + (uy * u + ux * v) * s); z.pol([f(0, -.12), f(l * .55, -.1), f(l * .62, -.24), f(l * .86, -.2), f(l, 0), f(l * .86, .2), f(l * .62, .24), f(l * .55, .1), f(0, .12)], c); z.pol([f(0, -.05), f(l * .6, -.04), f(l * .7, -.12), f(l * .88, 0), f(l * .7, .12), f(l * .6, .04), f(0, .05)], c2)
    z.pol(estre(x, y, .3 * s, .6, 4, math.pi / 4), c); z.cir(x, y, .12 * s, c2)
cruz(z, .5, .44, .46, CRE, NEG)
for sx in (-1, 1):
    for sy, yy in ((-1, .26), (1, .62)): voluta(z, .5 + sx * .2, yy, .11, math.pi * (0 if sx < 0 else 1), sx * sy, CRE, .022)
z.fin(4)
# 5 corazón con alas
z = Lz(); ala(z, .42, .46, .42, -1, CRE, (206, 210, 220)); ala(z, .58, .46, .42, 1, CRE, (206, 210, 220)); flama(z, .5, .34, .2, .26, 5); z.pol(corazon(.5, .56, .235), NEG); z.pol(corazon(.5, .56, .205), ROJO); z.lin([(.33, .72), (.67, .42)], .018, ORO); z.pol([(.29, .755), (.35, .66), (.4, .72)], ORO); z.cir(.4, .46, .03, (240, 130, 130), .045); z.fin(5)
# 6 dados
z = Lz()
def dado(x, y, s, g, a, b, c_):
    q = lambda u, v, w: (x + (math.cos(g) * u - math.sin(g) * w) * s, y + (-v + (math.sin(g) * u + math.cos(g) * w) * .42) * s); K = {1: [(0, 0)], 2: [(-.5, -.5), (.5, .5)], 3: [(-.5, -.5), (0, 0), (.5, .5)], 4: [(i, j) for i in (-.5, .5) for j in (-.5, .5)], 5: [(i, j) for i in (-.5, .5) for j in (-.5, .5)] + [(0, 0)], 6: [(i, j) for i in (-.5, .5) for j in (-.55, 0, .55)]}
    for n, f, co in ((a, lambda u, v: q(u, 1, v), (250, 244, 230)), (b, lambda u, v: q(u, v, 1), (226, 212, 186)), (c_, lambda u, v: q(1, v, -u), (190, 172, 146))):
        z.pol([f(-1, -1), f(1, -1), f(1, 1), f(-1, 1)], co); z.lin([f(-1, -1), f(1, -1), f(1, 1), f(-1, 1), f(-1, -1)], .012, NEG)
        for u, v in K[n]: z.pol([f(u + .19 * math.cos(t / 14 * TA), v + .19 * math.sin(t / 14 * TA)) for t in range(14)], ROJO if n == 1 else NEG)
dado(.33, .6, .2, .5, 5, 6, 3); dado(.68, .42, .17, -.45, 1, 4, 2); z.contorno(.012, ORO); z.fin(6)
# 7 ficha
z = Lz(); z.cir(.5, .5, .44, NEG); z.cir(.5, .5, .425, ORO)
for i in range(8): a = i / 8 * TA; z.pol([(.5 + math.cos(a + d) * r, .5 + math.sin(a + d) * r) for d, r in ((-.17, .425), (0, .43), (.17, .425), (.17, .33), (-.17, .33))], CRE)
z.cir(.5, .5, .32, NEG); z.cir(.5, .5, .305, ORO); z.cir(.5, .5, .28, ROJO); z.pol(pica(.5, .51, .17), CRE); z.arco('LA ÚLTIMA FICHA', .5, .5, .232, .045, CRE, 'georgiab.ttf'); z.fin(7)
# 8 oso de peluche
z = Lz(); c1, c2 = (150, 98, 54), (214, 172, 120)
for x, y, r, ry in ((.5, .68, .23, .24), (.3, .6, .085, .12), (.7, .6, .085, .12), (.35, .88, .1, .085), (.65, .88, .1, .085), (.32, .16, .085, .085), (.68, .16, .085, .085), (.5, .32, .235, .21)): z.cir(x, y, r + .012, (70, 42, 22), ry + .012); z.cir(x, y, r, c1, ry)
z.cir(.5, .7, .14, c2, .16); z.cir(.5, .39, .105, c2, .08); z.cir(.32, .16, .045, c2); z.cir(.68, .16, .045, c2); z.cir(.35, .89, .05, c2); z.cir(.65, .89, .05, c2)
for x in (.41, .59): z.cir(x, .28, .026, NEG); z.cir(x + .008, .272, .008, CRE)
z.cir(.5, .355, .034, NEG, .024); z.lin([(.5, .37), (.5, .41)], .008, NEG); z.cur([(.44, .41), (.47, .43), (.5, .41), (.53, .43), (.56, .41)], .008, NEG)
for k in (-1, 1): z.pol([(.5, .53), (.5 + k * .13, .47), (.5 + k * .13, .59)], ROJO)
z.cir(.5, .53, .03, (140, 20, 26)); z.fin(8)
# 9 costillas
z = Lz()
for i in range(8): y = .14 + i * .085; w = .16 + .19 * math.sin((i + 1) / 8.5 * math.pi); [z.cur([(.5 + k * .03, y), (.5 + k * w * .7, y - .035), (.5 + k * w, y + .035), (.5 + k * w * .82, y + .085), (.5 + k * .09, y + .1)], lambda t: .034 - .014 * t, CRE) for k in (-1, 1)]
for i in range(10): z.pol([(.46, .11 + i * .078), (.54, .11 + i * .078), (.527, .17 + i * .078), (.473, .17 + i * .078)], CRE)
z.pol([(.475, .2), (.525, .2), (.515, .5), (.5, .56), (.485, .5)], CRE); [z.cur([(.5, .1), (.5 + k * .2, .06), (.5 + k * .4, .09)], .03, CRE) for k in (-1, 1)]; z.fin(9, .16)
# 10 llamas
z = Lz(); flama(z, .5, .98, 1.02, .92, 9); z.fin(10)
# 11 relámpago
z = Lz(); P = [(.6, .04), (.24, .54), (.46, .54), (.36, .96), (.78, .4), (.54, .4), (.72, .04)]; z.pol(P, (250, 200, 50)); z.contorno(.022, NEG); z.contorno(.012, CRE); z.fin(11)
# 12 rosa
z = Lz(); z.cur([(.5, .5), (.52, .72), (.47, .96)], .028, (30, 92, 52))
for k, y in ((-1, .74), (1, .82)): z.pol(bz((.5, y), (.5 + k * .1, y - .16), (.5 + k * .26, y - .14), (.5 + k * .3, y - .1)) + bz((.5 + k * .3, y - .1), (.5 + k * .24, y + .04), (.5 + k * .1, y + .05), (.5, y)), (34, 110, 62))
for r, n, g in ((.27, 7, 0), (.215, 6, .5), (.16, 5, .2), (.105, 4, .8), (.055, 3, .1)):
    for i in range(n): a = g + i / n * TA; x, y = .5 + math.cos(a) * r * .55, .34 + math.sin(a) * r * .52; q = 150 + int(80 * (1 - r / .3)); z.cir(x, y, r * .62, (70, 8, 16)); z.cir(x + .004, y - .006, r * .58, (q if i % 2 else q - 22, 24, 38))
z.fin(12)
# 13 medallón barroco
z = Lz()
for i in range(12): a = i / 12 * TA; x, y = .5 + math.cos(a) * .33, .5 + math.sin(a) * .33; voluta(z, x, y, .095, a + (0 if i % 2 else math.pi), 1 if i % 2 else -1, ORO, .026); z.cir(.5 + math.cos(a + .26) * .435, .5 + math.sin(a + .26) * .435, .018, ORO)
z.cir(.5, .5, .24, ORO); z.cir(.5, .5, .222, NEG)
for i in range(40): a = i / 40 * TA; z.cir(.5 + math.cos(a) * .2, .5 + math.sin(a) * .2, .009, ORO)
z.pol(corona(.5, .4, .085), ORO); z.pol(pica(.5, .57, .1), ORO); z.fin(13)
# 14 atardecer
z = Lz(); g = Image.new('RGBA', (Q, Q)); d = ImageDraw.Draw(g)
for y in range(Q): t = y / Q; d.line([(0, y), (Q, y)], fill=tuple(int(a + (b - a) * min(1, max(0, (t - .12) / .6))) for a, b in zip((250, 190, 60), (214, 50, 92))) + (255,))
m = Image.new('L', (Q, Q)); d = ImageDraw.Draw(m); d.ellipse([.14 * Q, .1 * Q, .86 * Q, .82 * Q], fill=255)
for i in range(6): d.rectangle([0, (.52 + i * .052) * Q, Q, (.527 + i * .052 + i * .0045) * Q], fill=0)
z.i.paste(g, (0, 0), m); z.d = ImageDraw.Draw(z.i)
for x, y, h, b in ((.36, .3, .56, -.06), (.62, .42, .44, .05)):
    z.cur([(x + b, y + h), (x + b * .3, y + h * .5), (x, y)], lambda t: .026 - .012 * t, NEG)
    for i in range(8): a = -math.pi + i / 7 * math.pi; l = .2 if x < .5 else .16; ex, ey = x + math.cos(a) * l, y + math.sin(a) * l * .55 + .07; z.pol(bz((x, y), (x + math.cos(a) * l * .5, y + math.sin(a) * l * .7 - .02), (ex, ey - .06), (ex, ey)) + bz((ex, ey), (ex - math.cos(a) * l * .3, ey - .05), (x + math.cos(a) * l * .3, y + math.sin(a) * l * .3 + .025), (x, y)), NEG)
z.txt('LA COSTERA', .5, .92, .085, CRE, 'impact.ttf', .006, NEG, .7); z.fin(14)
# 15 abeja
z = Lz(); [z.pol(bz((.5, .4), (.5 + k * .1, .08), (.5 + k * .5, .1), (.5 + k * .42, .34)) + bz((.5 + k * .42, .34), (.5 + k * .34, .5), (.5 + k * .14, .5), (.5, .44)), (226, 220, 200)) for k in (-1, 1)]; [z.pol(bz((.5, .44), (.5 + k * .2, .4), (.5 + k * .36, .52), (.5 + k * .26, .6)) + [(.5, .5)], (206, 198, 176)) for k in (-1, 1)]
z.cir(.5, .64, .135, ORO, .24)
for i in range(4): y = .52 + i * .09; w = .135 * math.sqrt(max(0, 1 - ((y - .64) / .24) ** 2)); z.pol([(.5 - w, y - .02), (.5 + w, y - .02), (.5 + w, y + .022), (.5 - w, y + .022)], NEG)
z.cir(.5, .4, .1, NEG, .09); z.cir(.5, .27, .075, NEG); [z.cur([(.5 + k * .03, .22), (.5 + k * .07, .13), (.5 + k * .13, .1)], .012, NEG) for k in (-1, 1)]; [z.cir(.5 + k * .035, .26, .014, ORO) for k in (-1, 1)]; z.contorno(.01, ORO); z.fin(15)
# 16 mariposa
z = Lz()
for e, c in ((1, NEG), (.86, AZU), (.55, (120, 190, 230))):
    for k in (-1, 1): z.pol([(.5 + k * (x - .5) * e + k * (1 - e) * .1, y + (1 - e) * (.4 - y)) for x, y in bz((.5, .46), (.56, .1), (.96, .02), (.94, .3)) + bz((.94, .3), (.92, .5), (.68, .52), (.5, .5))], c); z.pol([(.5 + k * (x - .5) * e + k * (1 - e) * .08, y + (1 - e) * (.66 - y)) for x, y in bz((.5, .5), (.68, .5), (.88, .58), (.8, .78)) + bz((.8, .78), (.74, .96), (.56, .84), (.5, .54))], c)
z.cir(.5, .52, .024, NEG, .17); [z.cur([(.5, .37), (.5 + k * .05, .24), (.5 + k * .13, .2)], .01, NEG) for k in (-1, 1)]; [z.cir(.5 + k * .39, .16 + i * .06, .014, CRE) for k in (-1, 1) for i in range(3)]; z.contorno(.01, CRE); z.fin(16)
# 17 bola 8
z = Lz(); flama(z, .5, .62, .8, .58, 12); z.cir(.5, .6, .33, CRE); z.cir(.5, .6, .315, NEG); z.cir(.4, .46, .08, (70, 70, 80), .05); z.cir(.5, .6, .15, CRE); z.txt('8', .5, .6, .19, NEG, 'georgiab.ttf'); z.fin(17)
# 18 el 21
z = Lz(); z.txt('21', .5, .46, .56, CRE, 'impact.ttf', .03, ROJO, .78); z.contorno(.014, CRE); z.txt('BLACKJACK', .5, .86, .11, CRE, 'impact.ttf', 0, None, .72); z.fin(18, .12)
# 19 cien por ciento azar
z = Lz(); z.txt('100%', .5, .3, .3, CRE, 'impact.ttf', 0, None, .84); z.txt('AZAR', .5, .68, .34, ROJO, 'impact.ttf', 0, None, .84); z.lin([(.08, .9), (.92, .9)], .02, CRE); z.fin(19, .2)
# 20 comodín
z = Lz(); [z.pol(bz((.5, .5), (.5 + a, .3), (.5 + a * 2.2, .06), (.5 + a * 3.1, .32)) + bz((.5 + a * 3.1, .32), (.5 + a * 2.2, .26), (.5 + a * 1.6, .42), (.5 + a * 1.1, .58)), c) for a, c in ((-.12, ROJO), (.12, VER))]; z.pol(bz((.36, .5), (.38, .1), (.62, .1), (.64, .5)), ORO); [z.cir(x, y, .034, CRE) for x, y in ((.13, .33), (.87, .33), (.5, .16))]; z.pol(bz((.32, .48), (.3, .9), (.7, .9), (.68, .48)), CRE); z.pol([(.29, .46), (.71, .46), (.68, .54), (.32, .54)], NEG)
for k in (-1, 1): z.pol(estre(.5 + k * .085, .62, .05, .3, 4), NEG); z.cir(.5 + k * .13, .71, .025, ROJO)
z.cur([(.38, .72), (.44, .79), (.5, .8), (.56, .79), (.62, .72)], .016, NEG); z.cir(.5, .69, .022, ROJO); z.txt('COMODÍN', .5, .93, .09, CRE, 'georgiab.ttf', .008, NEG, .66); z.fin(20)
# 21 ojo
z = Lz()
for i in range(24): a = i / 24 * TA; r = .46 if i % 2 else .38; z.pol([(.5 + math.cos(a - .05) * .24, .5 + math.sin(a - .05) * .24), (.5 + math.cos(a) * r, .5 + math.sin(a) * r), (.5 + math.cos(a + .05) * .24, .5 + math.sin(a + .05) * .24)], ORO)
z.pol(bz((.2, .5), (.34, .28), (.66, .28), (.8, .5)) + bz((.8, .5), (.66, .72), (.34, .72), (.2, .5)), NEG); z.pol(bz((.24, .5), (.37, .32), (.63, .32), (.76, .5)) + bz((.76, .5), (.63, .68), (.37, .68), (.24, .5)), CRE); z.cir(.5, .5, .13, AZU); z.cir(.5, .5, .1, (90, 160, 220)); z.pol(pica(.5, .5, .06), NEG); z.fin(21)
# 22 luna
z = Lz(); z.cir(.46, .5, .38, (238, 214, 150)); q = Image.new('L', (Q, Q)); ImageDraw.Draw(q).ellipse([.3 * Q, .06 * Q, .98 * Q, .78 * Q], fill=255); z.i.paste((0, 0, 0, 0), (0, 0), q); z.d = ImageDraw.Draw(z.i); [z.pol(estre(x, y, r, .36, 4), CRE) for x, y, r in ((.66, .36, .13), (.84, .2, .06), (.56, .18, .05), (.84, .56, .05), (.52, .52, .035))]; z.fin(22)
# 23 carreras
z = Lz()
for j in range(4):
    for i in range(16): z.pol([(i / 16, .06 + j * .045), ((i + 1) / 16, .06 + j * .045), ((i + 1) / 16, .105 + j * .045), (i / 16, .105 + j * .045)], CRE if (i + j) % 2 else NEG)
z.txt('MOTORES', .5, .36, .16, CRE, 'ariblk.ttf', .012, NEG, .9); z.txt('DEL PUERTO', .5, .53, .12, ROJO, 'ariblk.ttf', .01, CRE, .9); P = bz((.08, .8), (.1, .7), (.26, .72), (.36, .7)) + bz((.36, .7), (.46, .6), (.62, .6), (.7, .69)) + bz((.7, .69), (.86, .7), (.95, .74), (.93, .82)) + [(.08, .82)]; z.pol(P, ROJO); z.pol(bz((.41, .7), (.48, .63), (.6, .63), (.65, .7)), (30, 34, 44)); [(z.cir(x, .82, .066, NEG), z.cir(x, .82, .036, CRE)) for x in (.24, .77)]; z.lin([(.02, .92), (.98, .92)], .014, CRE); z.fin(23)
# 24 diamante
z = Lz(); T_ = [(.12, .36), (.28, .16), (.5, .16), (.72, .16), (.88, .36)]; z.pol([*T_, (.5, .9)], (120, 196, 226))
for P, c in (([(.12, .36), (.28, .16), (.36, .36)], (206, 238, 250)), ([(.28, .16), (.5, .16), (.36, .36)], (160, 216, 238)), ([(.5, .16), (.64, .36), (.36, .36)], (232, 248, 255)), ([(.5, .16), (.72, .16), (.64, .36)], (146, 206, 232)), ([(.72, .16), (.88, .36), (.64, .36)], (96, 172, 210)), ([(.12, .36), (.36, .36), (.5, .9)], (160, 218, 240)), ([(.36, .36), (.64, .36), (.5, .9)], (206, 238, 250)), ([(.64, .36), (.88, .36), (.5, .9)], (84, 156, 198))): z.pol(P, c)
z.contorno(.012, NEG); [z.pol(estre(x, y, r, .2, 4), (255, 255, 255)) for x, y, r in ((.2, .14, .09), (.86, .62, .07))]; z.fin(24)
# 25 tres sietes
z = Lz(); [z.txt('7', x, y, h, ROJO, 'georgiaz.ttf', .022, ORO) for x, y, h in ((.24, .54, .42), (.76, .54, .42), (.5, .48, .58))]; z.txt('JACKPOT', .5, .9, .1, CRE, 'impact.ttf', .008, NEG, .7); z.fin(25)
# 26 as de corazones
z = Lz(); q = Image.new('RGBA', (int(.6 * Q), int(.84 * Q))); d = ImageDraw.Draw(q); d.rounded_rectangle([6, 6, q.width - 6, q.height - 6], .05 * Q, fill=CRE, outline=NEG, width=14); f = ImageFont.truetype(FU + 'georgiab.ttf', int(.15 * Q)); d.text((.04 * Q, .01 * Q), 'A', font=f, fill=ROJO); d.polygon([((x + .3) * Q, (y + .42) * Q) for x, y in corazon(0, 0, .17)], fill=ROJO); r = Image.new('RGBA', q.size); ImageDraw.Draw(r).text((.04 * Q, .01 * Q), 'A', font=f, fill=ROJO); q.alpha_composite(r.rotate(180)); q = q.rotate(-9, expand=True, resample=Image.BICUBIC); z.i.alpha_composite(q, (int(.5 * Q - q.width / 2), int(.5 * Q - q.height / 2))); z.fin(26)
# 27 corona grande
z = Lz(); z.pol(corona(.5, .5, .38), ORO); z.pol([(.12, .66), (.88, .66), (.86, .8), (.14, .8)], (196, 140, 44)); [z.cir(x, y, .045, ORO) for x, y in ((.08, .3), (.5, .18), (.92, .3))]; [z.pol([(x, .68), (x + .045, .73), (x, .78), (x - .045, .73)], c) for x, c in ((.26, ROJO), (.42, VER), (.58, ROJO), (.74, VER))]; z.contorno(.012, NEG); z.fin(27)
# 28-31 bordados chicos
z = Lz(); z.cir(.5, .5, .4, CRE); z.cir(.5, .5, .36, VER); z.pol(pica(.5, .5, .22), CRE); z.fin(28)
z = Lz(); z.txt('U', .4, .46, .6, ORO, 'georgiab.ttf', .012, NEG); z.txt('F', .62, .56, .6, ORO, 'georgiab.ttf', .012, NEG); z.fin(29)
z = Lz(); z.pol(corona(.5, .5, .36), ORO); z.pol([(.14, .74), (.86, .74), (.86, .84), (.14, .84)], ORO); z.fin(30)
def flecha(z, x0, y0, x1, y1, c, g=.045):
    a = math.atan2(y1 - y0, x1 - x0); z.lin([(x0, y0), (x1, y1)], g, c); p = lambda u, v: (x1 + math.cos(a) * u - math.sin(a) * v, y1 + math.sin(a) * u + math.cos(a) * v); z.pol([p(.1, 0), p(-.1, -.1), p(-.04, 0), p(-.1, .1)], c); q = lambda u, v: (x0 + math.cos(a) * u - math.sin(a) * v, y0 + math.sin(a) * u + math.cos(a) * v); [z.pol([q(i * .055, 0), q(i * .055 - .07, -.08), q(i * .055 - .03, -.08), q(i * .055 + .04, 0), q(i * .055 - .03, .08), q(i * .055 - .07, .08)], c) for i in range(3)]
z = Lz(); flecha(z, .16, .84, .8, .2, CRE); flecha(z, .84, .84, .2, .2, CRE); z.fin(31)
# 32 mezclilla rota: forro oscuro e hilos blancos
z = Lz(); r = random.Random(8)
for cy, w, h in ((.3, .36, .1), (.62, .42, .14)):
    P = [(.5 + math.cos(t / 40 * TA) * w * (1 + .1 * r.random()), cy + math.sin(t / 40 * TA) * h * (1 + .22 * r.random())) for t in range(40)]; z.pol([(.5 + (x - .5) * 1.08, cy + (y - cy) * 1.2) for x, y in P], (214, 220, 226)); z.pol(P, (24, 27, 36))
    for i in range(26): y = cy - h + 2 * h * (i + .5) / 26; u = w * math.sqrt(max(0, 1 - ((y - cy) / h) ** 2)); r.random() < .8 and z.cur([(.5 - u * 1.04, y), (.5 - u * .3, y + .012 * (r.random() - .3)), (.5 + u * .3, y + .014 * (r.random() - .3)), (.5 + u * 1.04, y)], .0055, (226, 230, 234))
z.fin(32)
# 33 parches de cruces
z = Lz(); [(cruz(z, x, y, s, NEG, (70, 70, 80))) for x, y, s in ((.3, .24, .2), (.7, .5, .22), (.32, .76, .2))]; z.contorno(.008, CRE); z.fin(33)
# 34 pintura chorreada
z = Lz(); r = random.Random(21); cs = [ROJO, AZU, ORO, VER, CRE, (206, 80, 130)]
for i in range(26): x, y, q, c = r.random(), r.random() * .55, .012 + r.random() ** 2 * .06, cs[i % 6]; z.cir(x, y, q, c); z.lin([(x, y), (x, y + q * (2 + r.random() * 7))], lambda t, q=q: q * .55 * (1 - .4 * t), c); [z.cir(x + (r.random() - .5) * q * 6, y + (r.random() - .5) * q * 6, q * .16, c) for _ in range(5)]
z.fin(34)
# 35 espalda de gira
z = Lz(); z.arco('LA ÚLTIMA FICHA', .5, 1.12, .92, .1, CRE, 'impact.ttf'); flecha(z, .22, .72, .74, .3, ORO, .03); flecha(z, .78, .72, .26, .3, ORO, .03); z.pol(pica(.5, .5, .13), NEG); z.pol(pica(.5, .5, .1), CRE)
for i, t in enumerate(('RULETA · BACCARAT', 'BLACKJACK · PÓKER')): z.txt(t, .5, .82 + i * .085, .05, CRE, 'impact.ttf', 0, None, .6)
z.fin(35)
# color de orilla bajo lo transparente, para que no salgan halos
a = np.asarray(hoja).copy(); from scipy import ndimage as nd
_, k = nd.distance_transform_edt(a[..., 3] < 128, return_indices=True); a[..., :3] = a[k[0], k[1], :3]; hoja = Image.fromarray(a); hoja.save('publico/mat/graf.webp', quality=90, method=6, exact=True); f = Image.new('RGB', hoja.size, (96, 104, 112)); f.paste(hoja, (0, 0), hoja); f.save('recursos/f2/graf.jpg', quality=88)
# relieve de los tejidos: rojo punto, verde sarga, azul grano de piel
N = 256; y, x = np.mgrid[0:N, 0:N] / N; pu = .5 + .5 * np.cos(TA * 16 * x) * np.cos(TA * 16 * y + np.abs(np.sin(TA * 8 * x)) * 2); sa = .5 + .35 * np.sin(TA * (20 * x + 20 * y)) + .15 * np.sin(TA * 40 * x); rn = np.random.default_rng(5); p = rn.random((420, 2)); d = np.full((2, N, N), 9.)
for a, b in p:
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            if -.15 < a + i < 1.15 and -.15 < b + j < 1.15: q = np.hypot(x - a - i, y - b - j); d[1] = np.where(q < d[0], d[0], np.minimum(d[1], q)); d[0] = np.minimum(d[0], q)
pl = np.clip((d[1] - d[0]) * 45, 0, 1); g = rn.random((N, N)); g = nd.gaussian_filter(g, 1, mode='wrap'); g = (g - g.min()) / np.ptp(g); Image.fromarray((np.stack([np.clip(pu * .8 + g * .2, 0, 1), np.clip(sa * .75 + g * .25, 0, 1), pl], -1) * 255).astype('u1')).save('publico/mat/t_micro.webp', quality=92, method=6)
