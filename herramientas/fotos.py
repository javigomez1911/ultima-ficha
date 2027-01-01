"""Deja listas las imágenes de los objetivos: tiras de cofres, cofre cerrado y abierto, y fotos. recursos/v/Scripts/python herramientas/fotos.py cofres|premios|objetivos [carpetas...]"""
import sys, os, glob
from PIL import Image
if sys.argv[1] == 'cofres':
    os.makedirs('publico/cofres', exist_ok=True); L = 440
    for n in range(3):
        F = [Image.open(f'recursos/cofres/k{n}-{i}.png').convert('RGBA') for i in range(10)]; T = Image.new('RGBA', (L * 10, L))
        for i, f in enumerate(F): T.paste(f.resize((L, L), Image.LANCZOS), (i * L, 0))
        T.save(f'publico/cofres/{n}.webp', quality=84, method=6, alpha_quality=90)
        for i, s in ((0, 'c'), (9, 'a')):  # sin la sombra del piso: en la tarjeta la pone el estilo
            f = F[i]; a = f.getchannel('A').point(lambda v: 255 if v > 200 else 0); q = a.getbbox(); m = f.getchannel('A').point(lambda v: 0 if v < 120 else min(255, int((v - 120) * 1.9))); f = f.copy(); f.putalpha(m); f = f.crop((q[0] - 3, q[1] - 3, q[2] + 3, q[3] + 3)); f.thumbnail((300, 300), Image.LANCZOS); f.save(f'publico/cofres/{n}{s}.webp', quality=88, method=6)
elif sys.argv[1] == 'premios':  # recorta cada objeto y le quita la neblina del piso
    os.makedirs('publico/premios', exist_ok=True)
    for f in sorted(glob.glob('recursos/premios/[rmtp]*.png')):
        k = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGBA'); a = im.getchannel('A').point(lambda v: 0 if v < 14 else min(255, int((v - 14) * 1.06))); im.putalpha(a); q = a.point(lambda v: 255 if v > 90 else 0).getbbox(); m = 10 if k[0] == 'r' else 2
        im = im.crop((max(0, q[0] - m), max(0, q[1] - m), min(im.width, q[2] + m), min(im.height, q[3] + m * 2))); im.thumbnail((190, 190) if k[0] == 't' else (120, 120) if k == 'p' else (290, 290), Image.LANCZOS); im.save(f'publico/premios/{k}.webp', quality=86, method=6, alpha_quality=92)
else:
    os.makedirs('publico/objetivos', exist_ok=True)
    for a in sys.argv[2:]:
        k, f = a.split('='); im = Image.open(f).convert('RGB'); w, h = im.size; r = 1.5; c = (int((w - h * r) / 2), 0, int((w + h * r) / 2), h) if w / h > r else (0, int((h - w / r) / 2), w, int((h + w / r) / 2)); im.crop(c).resize((480, 320), Image.LANCZOS).save(f'publico/objetivos/{k}.webp', quality=80, method=6)
print(sum(os.path.getsize(f) for f in glob.glob('publico/cofres/*') + glob.glob('publico/objetivos/*') + glob.glob('publico/premios/*')) // 1024, 'KB')
