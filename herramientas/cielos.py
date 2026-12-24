"""Cielo de fondo (webp) y luz ambiental chica (RGBE) a partir de los HDR."""
import bpy, numpy as np, os; from PIL import Image
os.makedirs('publico/cielo', exist_ok=True)
for n, f, k in (('noche', 'qwantani_dusk_2_puresky', 1), ('salon', 'warm_restaurant_night', 1)):
    i = bpy.data.images.load(os.path.abspath(f'recursos/ph/c/{f}.hdr')); w, h = i.size; a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1, :, :3]; print(n, w, h, 'media', a.mean((0, 1)), 'pct', np.percentile(a, [50, 90, 99, 99.9]))
    s = w // 256; b = a[:h // s * s, :256 * s].reshape(h // s, s, 256, s, 3).mean((1, 3)); m = np.maximum(b.max(2), 1e-8); e = np.ceil(np.log2(m)); r = np.dstack((np.clip(b / 2 ** e[..., None] * 256, 0, 255), e + 128)).astype(np.uint8); r.tofile(f'publico/cielo/{n}.bin')
    if n == 'noche': Image.fromarray((np.clip(1 - np.exp(-a * np.array([.3, .36, .5]) * .75), 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).save('publico/cielo/noche.webp', quality=90)
