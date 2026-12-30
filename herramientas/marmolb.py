# Mármol blanco en losas de 60 cm, a partir del mármol escaneado (marble_01, CC0): se aclara, se le quita el tono café y se le marcan las juntas.
# python herramientas/marmolb.py   (deja la textura para hornear y la del juego)
from PIL import Image, ImageFilter; import numpy as np, os
O = 'recursos/ph/t/marmol_blanco/'; os.makedirs(O, exist_ok=True); N = 1024
g = np.asarray(Image.open('recursos/ph/t/marble_01/c.jpg').convert('L').resize((N, N)), float); s = np.asarray(Image.fromarray(g.astype('uint8')).filter(ImageFilter.GaussianBlur(90)), float)
v = np.clip((g - s) / max(4, (g - s).std()), -3.2, 2.2); L = 226 + v * 8.5 + (s - s.mean()) * .12; M = np.zeros((N, N)); h = N // 2
for i in range(2):
    for j in range(2): q = np.roll(L, (137 * i + 311 * j, 419 * i - 97 * j), (0, 1)); L2 = q[:h, :h] + (i * 2 - j * 3) * 1.4; M[i * h:(i + 1) * h, j * h:(j + 1) * h] = L2
u = np.minimum(np.arange(N) % h, h - 1 - np.arange(N) % h); d = np.minimum(u[:, None], u[None]); j = np.clip((d - 1.2) / 1.6, 0, 1); M = M * j + 176 * (1 - j)
C = np.clip(np.stack((M * 1., M * .992, M * .975), 2), 0, 255).astype('uint8'); Image.fromarray(C).save(O + 'c.jpg', quality=94)
n = np.zeros((N, N, 3)); b = np.clip((d - 1.) / 4, 0, 1); gy, gx = np.gradient(b); n[..., 0] = 128 - gx * 190; n[..., 1] = 128 + gy * 190; n[..., 2] = 255; Image.fromarray(np.clip(n, 0, 255).astype('uint8')).save(O + 'n.jpg', quality=95)
Image.fromarray(np.where(d < 2.5, 200, 62).astype('uint8')).save(O + 'r.jpg', quality=92)
for k, z, q in (('c', N, 82), ('n', 512, 78), ('r', 512, 66)): Image.open(O + k + '.jpg').convert('RGB').resize((z, z), Image.LANCZOS).save(f'publico/mat/marmolB_{k}.webp', quality=q)
print(C.mean((0, 1)))
