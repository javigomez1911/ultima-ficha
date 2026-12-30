"""Cielos de fondo (webp) y luz ambiental chica (RGBE) a partir de los HDR. El sol de cada foto se gira hacia donde lo pone el horneado (mundo.py, AZ)."""
import bpy, numpy as np, os, math, json; from PIL import Image; from scipy.ndimage import gaussian_filter
os.makedirs('publico/cielo', exist_ok=True); AZ = math.atan2(.94, -.35) / (2 * math.pi) + .5; INFO = {}
# nombre: foto, exposición, tinte, saturación
C = dict(dia=('kloofendal_48d_partly_cloudy_puresky', .52, (1, 1, 1), 1.12), tarde=('belfast_sunset_puresky', .5, (1.2, .8, .62), 1.55), ocaso=('qwantani_dusk_2_puresky', .75, (.3, .36, .5), 1), noche=('qwantani_moonrise_puresky', .105, (.62, .7, 1.05), .8), nublado=('overcast_soil_puresky', .62, (.95, 1, 1.07), 1), salon=('warm_restaurant_night', 1, None, 1))
for n, (f, k, tin, sat) in C.items():
    i = bpy.data.images.load(os.path.abspath(f'recursos/ph/c/{f}.hdr')); w, h = i.size; a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1, :, :3].copy(); L = a.sum(2); y, x = np.unravel_index(L[:h // 2].argmax(), (h // 2, w)); print(n, w, h, 'sol', round(x / w, 3), 'alto', round(90 - y / h * 180, 1), 'pct', np.percentile(a, [50, 90, 99, 99.9]).round(3))
    if tin: a = np.roll(a, int(round((AZ - x / w) * w)), 1); a = a / np.median(a[:h // 2].mean(2)) * k
    s = w // 256; b = np.minimum(a, 60)[:h // s * s, :256 * s].reshape(h // s, s, 256, s, 3).mean((1, 3)); m = np.maximum(b.max(2), 1e-8); e = np.ceil(np.log2(m)); r = np.dstack((np.clip(b / 2 ** e[..., None] * 256, 0, 255), e + 128)).astype(np.uint8); r.tofile(f'publico/cielo/{n}.bin')
    if not tin: continue
    if n in ('noche', 'tarde'):  # el resplandor de la foto se come media pantalla: se baja lo parejo y se queda el detalle
        q = np.log(a.mean(2) + 1e-4); q = np.concatenate((q, q, q), 1); B = np.exp(gaussian_filter(q, (h * .05, w * .04), mode='nearest')[:, w:2 * w]); med = np.median(B[:h // 2]); ex = .62 if n == 'noche' else .34; d = a.mean(2) / B; a = a * ((B / med) ** -ex)[..., None]
        if n == 'noche': a = a * np.clip(d, .2, 9)[..., None] ** 1.15
    c = a * np.array(tin); g = c.mean(2, keepdims=True); c = np.maximum(g + (c - g) * sat, g * .32); c = 1 - np.exp(-c); im = Image.fromarray((np.clip(c, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)); im.save(f'publico/cielo/{n}.webp', quality=88, method=6)
    hz = c[int(h * .485):int(h * .5)].mean((0, 1)); up = c[:h // 2].mean((0, 1)); INFO[n] = dict(niebla=hz.round(3).tolist(), alto=round(90 - y / h * 180, 1)); print('   horizonte', hz.round(3), 'arriba', up.round(3))
