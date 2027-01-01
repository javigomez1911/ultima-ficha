"""El billete del pueblo, dibujado de cero (no copia ninguno real). recursos/v/Scripts/python herramientas/billete.py"""
import math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, S = 1380, 600, 2; im = Image.new('RGB', (W * S, H * S), '#b9cda4'); d = ImageDraw.Draw(im); V, O = '#3f6b4b', '#244a33'; F = lambda n, t: ImageFont.truetype('C:/Windows/Fonts/' + n, t * S)
def l(P, c, w): d.line([(x * S, y * S) for x, y in P], fill=c, width=w, joint='curve')
for k in range(34): l([(x, H * k / 33 + 13 * math.sin(x / 47 + k * .55) * math.cos(x / 210)) for x in range(0, W + 8, 6)], '#8fab7f', 2)
def rosa(cx, cy, r, c, n=11, v=16, w=2):
    for k in range(n): l([(cx + (r * (.45 + .55 * k / n) + r * .13 * math.sin(v * t / 90 * math.pi / 2 + k)) * math.cos(t / 180 * math.pi), cy + (r * (.45 + .55 * k / n) + r * .13 * math.sin(v * t / 90 * math.pi / 2 + k)) * math.sin(t / 180 * math.pi)) for t in range(0, 364, 2)], c, w)
rosa(W * .5, H * .5, 205, V, 16); rosa(190, H * .5, 120, V, 9); rosa(W - 190, H * .5, 120, V, 9)
for m, w, c in ((18, 10, O), (34, 3, V), (44, 3, V)): d.rectangle([m * S, m * S, (W - m) * S, (H - m) * S], outline=c, width=w)
d.ellipse([(W / 2 - 120) * S, (H / 2 - 120) * S, (W / 2 + 120) * S, (H / 2 + 120) * S], fill='#b9cda4', outline=O, width=8)
# una palmera en el centro
x, y = W / 2, H / 2; l([(x - 6 + 10 * math.sin(k / 9), y + 92 - k * 1.25) for k in range(0, 112, 4)], O, 22)
for a in (-165, -140, -112, -68, -40, -15): P = [(x + 5 + math.cos(math.radians(a)) * r, y - 46 + math.sin(math.radians(a)) * r * .8 + (r / 88) ** 2 * 46) for r in range(0, 92, 6)]; l(P, O, 16); [l([(p, q), (p + (6 if a > -90 else -6), q + 20)], O, 7) for p, q in P[3:]]
def t(s, x, y, f, c=O): d.text((x * S, y * S), s, font=f, fill=c, anchor='mm')
t('BANCO DEL MIRADOR', W / 2, 92, F('georgiab.ttf', 42)); t('MIL', W / 2, H - 88, F('georgiab.ttf', 52)); [t('1000', x, H / 2, F('timesbd.ttf', 88)) for x in (190, W - 190)]; [t('1000', x, y, F('timesbd.ttf', 50)) for x in (120, W - 120) for y in (88, H - 88)]
im.resize((W, H), Image.LANCZOS).save('recursos/billete.png')
