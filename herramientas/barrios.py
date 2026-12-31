"""Las cámaras del tablero de la eléctrica: seis tomas del pueblo de noche, prendidas arriba y a oscuras abajo.
Las tomas salen del juego mismo (pruebas/_barrios.mjs las deja en recursos/f2). Uso: python herramientas/barrios.py"""
from PIL import Image, ImageEnhance, ImageFilter
import random
W, H = 256, 144
TOMAS = [('bar-4', None), ('bar-7', None), ('bar-5', None), ('bar-3', None), ('bar-6', None), ('bar-0', (150, 20, 936, 462))]  # Centro, Mirador, Puerto, Mercado, Malecón, Casino
A = Image.new('RGB', (W * 3, H * 4)); random.seed(7)
for k, (n, r) in enumerate(TOMAS):
    m = Image.open(f'recursos/f2/{n}.jpg').convert('RGB')
    if r: m = m.crop(r)
    e = max(W / m.width, H / m.height); m = m.resize((round(m.width * e), round(m.height * e)), Image.LANCZOS); x, y = (m.width - W) // 2, (m.height - H) // 2; m = m.crop((x, y, x + W, y + H))
    luz = ImageEnhance.Color(ImageEnhance.Brightness(m).enhance(1.32)).enhance(1.12)
    osc = m.convert('L').filter(ImageFilter.GaussianBlur(.8)).point(lambda v: int(7 + 30 * (min(v, 120) / 120) ** .8)); osc = Image.merge('RGB', [osc.point(lambda v, q=q: int(v * q)) for q in (.72, .86, 1.12)])
    p = osc.load()
    for _ in range(5200):
        i, j = random.randrange(W), random.randrange(H); d = random.randint(-6, 9); p[i, j] = tuple(max(0, min(255, c + d)) for c in p[i, j])
    A.paste(luz, (k % 3 * W, k // 3 * H)); A.paste(osc, (k % 3 * W, (2 + k // 3) * H))
A.save('publico/mat/barrios.webp', quality=88, method=6); print(A.size)
