"""Retoca la foto aérea: el mar en vez del reflejo del cielo y un pasto más vivo.  recursos/v/Scripts/python herramientas/mapa_color.py"""
import numpy as np
from PIL import Image, ImageFilter
m = Image.open('recursos/mapa/todo.png').convert('RGB'); a = np.asarray(m).astype(np.float32) / 255; H, W, _ = a.shape; e = 8; z0 = -92
hsv = np.asarray(m.convert('HSV')).astype(np.float32); h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
pasto = ((h > 46) & (h < 78) & (s > .5) & (v < .62)).astype(np.float32)
pasto = np.asarray(Image.fromarray((pasto * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1))).astype(np.float32) / 255
l = a @ np.array([.3, .59, .11], np.float32); suave = np.asarray(Image.fromarray((l * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(np.float32) / 255
verde = np.stack([(suave * .6 + l * .4) * k for k in (.86, 1.2, .62)], -1) * 1.06; a = a * (1 - pasto[..., None]) + verde * pasto[..., None]
y0 = int((66.2 - z0) * e); yy, xx = np.mgrid[0:H, 0:W]; azul = (a[..., 2] > a[..., 0] * 1.02) | (a.min(-1) > .55); mar = ((yy >= y0) & azul).astype(np.float32); mar = np.asarray(Image.fromarray((mar * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(.7))).astype(np.float32) / 255
q = np.clip((yy - y0) / (H - y0), 0, 1); on = np.sin(xx * .021 + np.sin(yy * .05) * 2.2) * np.sin(yy * .11 + np.sin(xx * .013) * 3); esp = np.exp(-((yy - y0 - 5 - 3 * np.sin(xx * .03) - 2 * np.sin(xx * .083)) / 5.) ** 2)
ag = np.stack([.13 - .07 * q + on * .012, .47 - .17 * q + on * .025, .50 - .12 * q + on * .025], -1) + esp[..., None] * .42; a = a * (1 - mar[..., None]) + ag * mar[..., None]
o = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); o.save('publico/menu/mapa.webp', quality=74, method=6); o.resize((1656, 736), Image.LANCZOS).save('recursos/mapa/ver.jpg', quality=85)
