# Azulejo blanco de 7.5 x 15 cm, cuatrapeado, con junta clara. Dibujado aquí, sin fotos de nadie.
# python herramientas/azulejob.py   (deja la textura para hornear y la del juego)
from PIL import Image, ImageFilter; import numpy as np, os
O = 'recursos/ph/t/azulejo_blanco/'; os.makedirs(O, exist_ok=True); N = 1024; R = np.random.default_rng(7); nx, ny = 6, 12; w, h = N / nx, N / ny
Y, X = np.mgrid[0:N, 0:N].astype(float); f = (Y // h).astype(int); X2 = (X + (f % 2) * w / 2) % N; c = (X2 // w).astype(int); u, v = X2 % w, Y % h; d = np.minimum(np.minimum(u, w - u), np.minimum(v, h - v))
tono = R.normal(0, 2.2, (ny, nx))[f, c]; o = np.asarray(Image.fromarray((R.random((N, N)) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(14)), float); o = (o - o.mean()) / o.std()
b = np.clip((d - 2.2) / 1.5, 0, 1); L = (238 + tono + o * .9 - 5 * np.clip(1 - (d - 3) / 6, 0, 1)) * b + 203 * (1 - b)
C = np.clip(np.stack((L, L * .994, L * .98), 2), 0, 255).astype('uint8'); Image.fromarray(C).save(O + 'c.jpg', quality=94)
a = np.clip((d - 2) / 8, 0, 1); a = a * a * (3 - 2 * a) * 5 + o * .1; gy, gx = np.gradient(a); n = np.stack((128 - gx * 95, 128 + gy * 95, np.full((N, N), 255.)), 2); Image.fromarray(np.clip(n, 0, 255).astype('uint8')).save(O + 'n.jpg', quality=95)
Image.fromarray(np.where(d < 3, 205, 58).astype('uint8')).save(O + 'r.jpg', quality=92)
for k, z, q in (('c', 512, 86), ('n', 512, 82), ('r', 256, 70)): Image.open(O + k + '.jpg').convert('RGB').resize((z, z), Image.LANCZOS).save(f'publico/mat/azulejoB_{k}.webp', quality=q)
print(C.mean((0, 1)))
