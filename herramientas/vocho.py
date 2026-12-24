# Vocho: carrocería por superficies implícitas (sin modelos con derechos). python herramientas/vocho.py SALIDA.glb
import sys, numpy as np, bpy
from skimage.measure import marching_cubes
h = .0085; X = np.arange(-1.98, 1.98, h, np.float32); Y = np.arange(.16, 1.56, h, np.float32); Z = np.arange(h / 2, .86, h, np.float32); x, y = np.meshgrid(X, Y, indexing='ij'); z = Z[None, None, :]
def norma(F): g = np.gradient(F, h); return np.clip(F / np.sqrt(sum(a * a for a in g) + 1e-4), -.3, .3).astype(np.float32)
def smin(a, b, k): q = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - q) + a * q - k * q * (1 - q)
from scipy.interpolate import PchipInterpolator as Pc
top = Pc([-1.98, -1.86, -1.70, -1.45, -1.15, -.8, -.45, -.1, .2, .40, .60, .82, 1.05, 1.35, 1.58, 1.72, 1.79, 1.98], [.30, .62, .83, 1.045, 1.225, 1.375, 1.468, 1.50, 1.475, 1.405, 1.215, 1.0, .955, .875, .765, .62, .45, .30])(X)
wid = Pc([-1.98, -1.75, -1.4, -1.0, -.5, 0, .5, .8, 1.1, 1.5, 1.75, 1.98], [.36, .47, .60, .70, .745, .75, .73, .66, .575, .47, .38, .30])(X)
qu = Pc([-1.98, -1.2, -.6, 0, .4, .8, 1.2, 1.98], [2.2, 2.2, 2.6, 2.9, 2.9, 2.5, 2.3, 2.2])(X)
yb = np.minimum(.80, .30 + (top - .30) * .52); hh = (y - yb[:, None]) / np.maximum(top - yb, .02)[:, None]
up = np.clip(hh, 0, 3) ** 2.35; ab = (np.clip(-hh, 0, 9) * (np.maximum(top - yb, .02) / .62)[:, None]) ** 3
F = (z / wid[:, None, None]) ** qu[:, None, None] + (up + ab)[:, :, None] - 1; cu = norma(F.astype(np.float32)); cu = np.maximum(cu, (.24 - y)[:, :, None]); del F
def salpi(xc, yc, a, b, c, zc, n=2.3): return norma((np.abs((x - xc) / a) ** n + np.abs((y - yc) / b) ** n)[:, :, None] + np.abs((z - zc) / c) ** 2.6 - 1)
fa = salpi(1.235, .36, .615, .475, .215, .565); fb = salpi(-1.225, .37, .615, .485, .215, .565)
faro = norma((((x - 1.52) / .30)[:, :, None]) ** 2 + (((y - .665) / .125)[:, :, None]) ** 2 + ((z - .565) / .125) ** 2 - 1); fa = smin(fa, faro, .07)
c = smin(smin(cu, fa, .045), fb, .045); est = np.maximum(np.maximum(np.abs(x) - .78, np.abs(y - .315) - .028)[:, :, None], np.abs(z - .66) - .125); c = smin(c, est, .02); c = np.maximum(c, (.255 - y)[:, :, None])
for s in (1, -1):
    r = np.sqrt((x - s * 1.2) ** 2 + (y - .315) ** 2)[:, :, None] - .372; c = np.maximum(c, -np.maximum(r, .44 - z))
def poli(P, U, W, ro=.05): # distancia con signo a un polígono, esquinas redondas
    P = np.array(P, float); cx = P.mean(0); d = np.full(U.shape, 1e9); ins = np.zeros(U.shape, bool); n = len(P)
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]; e = b - a; wx, wy = U - a[0], W - a[1]; t = np.clip((wx * e[0] + wy * e[1]) / (e @ e), 0, 1); d = np.minimum(d, np.hypot(wx - e[0] * t, wy - e[1] * t)); c1 = (a[1] > W) != (b[1] > W); ins ^= c1 & (U < (b[0] - a[0]) * (W - a[1]) / (b[1] - a[1] + 1e-12) + a[0])
    return (np.where(ins, -d, d) - ro).astype(np.float32)
def enc(P, r=.05): P = np.array(P, float); m = P.mean(0); return [m + (p - m) * (1 - r / max(.06, np.hypot(*(p - m)))) for p in P]
lad1 = poli(enc([(.52, .985), (.27, 1.335), (-.13, 1.40), (-.15, .985)]), x, y)[:, :, None]; lad2 = poli(enc([(-.25, .985), (-.23, 1.40), (-.55, 1.345), (-.90, 1.10), (-.92, .985)]), x, y)[:, :, None]
yy, zz = np.meshgrid(Y, Z, indexing='ij'); par = poli([(1.045, -.6), (1.045, .455), (1.30, .37), (1.30, -.6)], yy, zz)[None]; tra = poli([(1.115, -.5), (1.115, .33), (1.27, .27), (1.27, -.5)], yy, zz)[None]
lad = np.maximum(np.minimum(lad1, lad2), .40 - z); par = np.maximum(par, (.22 - x)[:, :, None]); tra = np.maximum(tra, (x + .62)[:, :, None]); pr = np.minimum(np.minimum(lad, par), tra)
car = np.maximum(c, -np.maximum(pr, -(cu + .022))); vid = np.maximum(cu + .014, pr - .012); jun = np.maximum(np.maximum(cu - .0045, -(cu + .02)), np.abs(pr) - .0095)
bpy.ops.wm.read_factory_settings(use_empty=True)
def obj(n, V, caras, col, suave=True):
    v, f, _, _ = marching_cubes(np.concatenate((V[:, :, ::-1], V), 2), 0, spacing=(h, h, h)); v += (X[0], Y[0], -Z[-1]); me = bpy.data.meshes.new(n); me.from_pydata([(a, -b, q) for a, q, b in v.tolist()], [], f.tolist()); o = bpy.data.objects.new('m_' + n, me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    m = o.modifiers.new('s', 'CORRECTIVE_SMOOTH' if 0 else 'SMOOTH'); m.factor = .5; m.iterations = 6 if n != 'junta' else 2; m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, caras / len(f))
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.delete_loose(); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.shade_smooth(); mt = bpy.data.materials.new(n); mt.diffuse_color = col; o.data.materials.append(mt); o.select_set(False); print(n, len(o.data.polygons), len(o.data.vertices))
obj('cuerpo', car, 74000, (.6, .1, .1, 1)); obj('vidrio', vid, 5000, (.1, .1, .1, 1)); obj('junta', jun, 7000, (.02, .02, .02, 1)); bpy.ops.export_scene.gltf(filepath=sys.argv[1], export_format='GLB', export_apply=True)
