# Cuatro coches para el autolavado, por superficies implícitas (diseños propios, sin marcas). recursos/v/Scripts/python herramientas/coches.py TIPO SALIDA.glb
# El coche mira a +x, y es la altura desde el piso y z el costado. Se calcula medio coche y se refleja.
import sys, numpy as np, bpy, bmesh
from skimage.measure import marching_cubes
from scipy.interpolate import PchipInterpolator as Pc
T = sys.argv[1]; h = .0095
C = {
 'sedan': dict(L=2.28, W=.895, bot=.19, wx=(1.38, -1.36), R=.335, nz=4.4, ny=4.2, px=11, tum=.34, wc=.80, cur=.16, cre=.74,
   belt=[(-2.3, .93), (-2.0, 1.0), (-1.5, 1.015), (-.8, .985), (0, .96), (.8, .945), (1.15, .925), (1.7, .84), (2.05, .745), (2.3, .66)], plan=[(-2.3, .80), (-1.7, .955), (-.6, 1), (.6, 1), (1.5, .965), (2.0, .86), (2.3, .74)],
   cab=[(1.20, .86), (.36, 1.395), (-.10, 1.435), (-.72, 1.405), (-1.68, .96)], lad=[[(.86, .985), (.30, 1.335), (-.16, 1.365), (-.17, .985)], [(-.26, .985), (-.25, 1.365), (-.70, 1.335), (-1.22, 1.06), (-1.24, .99)]], par=(1.0, 1.335, .70, .56), tra=(1.05, 1.33, .64, .52),
   faro=[[(.46, .60), (.46, .69), (.98, .78), (.98, .655)]], fx=.42, rojo=[[(.40, .80), (.40, .90), (.98, .93), (.98, .79)]], rx=.36, neg=[[(-.1, .43), (-.1, .64), (.38, .64), (.33, .43)], [(-.1, .25), (-.1, .36), (.62, .36), (.66, .25)]], atr=[[(-.1, .24), (-.1, .36), (.62, .36), (.62, .24)]]),
 'pickup': dict(L=2.66, W=.955, bot=.36, wx=(1.72, -1.66), R=.40, nz=5.5, ny=6, px=16, tum=.22, wc=.86, cur=.10, cre=.86,
   belt=[(-2.7, 1.15), (-1.0, 1.15), (-.5, 1.135), (.6, 1.12), (1.2, 1.115), (1.9, 1.09), (2.35, 1.05), (2.7, .99)], plan=[(-2.7, .96), (-2.0, 1), (.6, 1), (1.8, .99), (2.35, .94), (2.7, .86)],
   cab=[(1.30, 1.02), (.60, 1.715), (.1, 1.785), (-.52, 1.765), (-.80, 1.02)], lad=[[(.98, 1.18), (.54, 1.635), (.04, 1.69), (.03, 1.18)], [(-.07, 1.18), (-.06, 1.69), (-.47, 1.675), (-.60, 1.18)]], par=(1.20, 1.66, .76, .64), tra=(1.27, 1.65, .66, .58),
   faro=[[(.60, .82), (.60, .99), (1.0, 1.0), (1.0, .80)]], fx=.34, rojo=[[(.80, .74), (.80, 1.08), (1.0, 1.08), (1.0, .74)]], rx=.13, neg=[[(-.1, .70), (-.1, .98), (.55, .98), (.55, .70)], [(-.1, .42), (-.1, .56), (.74, .56), (.74, .42)]], atr=[[(-.1, .44), (-.1, .58), (.9, .58), (.9, .44)]], caja=(-2.52, -.96, .63, .74), mold=1),
 'familiar': dict(L=2.42, W=.94, bot=.25, wx=(1.46, -1.44), R=.375, nz=4.8, ny=5, px=13, tum=.25, wc=.86, cur=.12, cre=.84,
   belt=[(-2.45, 1.05), (-2.0, 1.105), (-1.0, 1.09), (0, 1.07), (.8, 1.055), (1.3, 1.035), (1.9, .965), (2.2, .90), (2.45, .80)], plan=[(-2.45, .90), (-1.9, .975), (-.6, 1), (.8, 1), (1.6, .975), (2.1, .89), (2.45, .78)],
   cab=[(1.40, .95), (.58, 1.635), (0, 1.725), (-1.55, 1.71), (-2.02, 1.64), (-2.36, 1.02)], lad=[[(1.0, 1.125), (.52, 1.56), (-.03, 1.625), (-.04, 1.125)], [(-.14, 1.125), (-.13, 1.63), (-1.04, 1.625), (-1.05, 1.125)], [(-1.15, 1.13), (-1.14, 1.62), (-1.66, 1.585), (-1.90, 1.20), (-1.90, 1.14)]], par=(1.13, 1.58, .76, .62), tra=(1.18, 1.58, .70, .60),
   faro=[[(.50, .73), (.50, .84), (1.0, .92), (1.0, .76)]], fx=.42, rojo=[[(.62, .86), (.62, 1.04), (1.0, 1.10), (1.0, .84)]], rx=.36, neg=[[(-.1, .55), (-.1, .84), (.42, .84), (.36, .55)], [(-.1, .32), (-.1, .45), (.70, .45), (.74, .32)]], atr=[[(-.1, .32), (-.1, .48), (.80, .48), (.80, .32)]], mold=1),
 'deportivo': dict(L=2.27, W=.955, bot=.13, wx=(1.36, -1.30), R=.345, nz=3.6, ny=3.4, px=8, tum=.55, wc=.76, cur=.22, cre=.55,
   belt=[(-2.3, .84), (-1.9, .905), (-1.3, .90), (-.6, .845), (0, .80), (.6, .765), (1.0, .745), (1.36, .73), (1.8, .625), (2.1, .515), (2.3, .42)], plan=[(-2.3, .88), (-1.8, .99), (-1.2, 1.02), (-.4, .955), (.4, .955), (1.2, 1.0), (1.8, .94), (2.3, .74)],
   cab=[(1.10, .67), (.18, 1.135), (-.20, 1.185), (-.62, 1.165), (-1.95, .83)], lad=[[(.66, .845), (.16, 1.085), (-.20, 1.125), (-.56, 1.10), (-1.06, .93), (-.86, .87)]], par=(.80, 1.10, .62, .47), tra=(.955, 1.10, .44, .38),
   faro=[[(.50, .46), (.52, .525), (.94, .64), (.98, .55)]], fx=.72, rojo=[[(-.1, .72), (-.1, .765), (1.0, .785), (1.0, .70)]], rx=.26, neg=[[(-.1, .19), (-.1, .33), (.30, .33), (.28, .19)], [(.38, .20), (.42, .38), (.84, .42), (.84, .22)]], atr=[[(-.1, .18), (-.1, .40), (.62, .40), (.70, .18)], [(-.1, .50), (-.1, .66), (.72, .67), (.72, .50)]], toma=[(-.66, .40), (-.94, .74), (-.80, .74), (-.50, .55)], aler=1, hom=1, pmx=.90, tmn=-1.90),
}[T]
L, W, R = C['L'], C['W'], C['R']; top_ = max(q[1] for q in C['cab']) + .08
X = np.arange(-L - .12, L + .12, h, np.float32); Y = np.arange(.06, top_ + (.10 if C.get('aler') else .02), h, np.float32); Z = np.arange(h / 2, W + .20, h, np.float32); x, y = np.meshgrid(X, Y, indexing='ij'); z = Z[None, None, :]
pc = lambda k: Pc(*np.array(sorted(C[k])).T, extrapolate=True)
def norma(F): g = np.gradient(F, h); return np.clip(F / np.sqrt(sum(a * a for a in g) + 1e-4), -.3, .3).astype(np.float32)
def smin(a, b, k): q = np.clip(.5 + .5 * (b - a) / k, 0, 1); return (b * (1 - q) + a * q - k * q * (1 - q)).astype(np.float32)
smax = lambda a, b, k: -smin(-a, -b, k)
def poli(P, U, V_, ro=.03): # distancia con signo a un polígono, con esquinas redondas
    P = np.array(P, float); m = P.mean(0); P = np.array([m + (p - m) * (1 - ro / max(.05, np.hypot(*(p - m)))) for p in P]); d = np.full(np.broadcast(U, V_).shape, 1e9, np.float32); ins = np.zeros(d.shape, bool); n = len(P)
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]; e = b - a; wx, wy = U - a[0], V_ - a[1]; t = np.clip((wx * e[0] + wy * e[1]) / (e @ e), 0, 1); d = np.minimum(d, np.hypot(wx - e[0] * t, wy - e[1] * t)); c1 = (a[1] > V_) != (b[1] > V_); ins ^= c1 & (U < (b[0] - a[0]) * (V_ - a[1]) / (b[1] - a[1] + 1e-12) + a[0])
    return (np.where(ins, -d, d) - ro).astype(np.float32)
# carrocería baja: caja muy redondeada, con hombro y cola que se cierran
bel = pc('belt')(X); wi = W * pc('plan')(X); ym = (bel + C['bot']) / 2; ht = (bel - C['bot']) / 2; dy = (y - C['cre']) / .5; ancho = wi[:, None] * (1 - .045 * np.abs(dy) ** 1.7 - .05 * np.clip(-dy, 0, 2) ** 2)
F = np.clip(z / ancho[:, :, None], 0, 3) ** C['nz'] + (np.clip(np.abs((y - ym[:, None]) / ht[:, None]), 0, 3) ** C['ny'] + np.clip(np.abs(x) / L, 0, 1.3) ** C['px'])[:, :, None] - 1; baja = norma(F.astype(np.float32)); del F
# cabina: perfil lateral, parabrisas curvo y costados que se meten hacia arriba
xm = (C['cab'][0][0] + C['cab'][-1][0]) / 2; xc = x[:, :, None] + np.sign(x - xm)[:, :, None] * C['cur'] * z ** 2; cab = poli(C['cab'], xc, y[:, :, None], .06); del xc
b0 = C['cab'][0][1]; la = z - (C['wc'] - C['tum'] * np.clip(y - b0 - .08, 0, 2))[:, :, None] * (1 - .05 * np.clip(np.abs(x - xm) / 1.4, 0, 1.4) ** 3)[:, :, None]; cab = smax(cab, la, .09); del la
c0 = smin(baja, cab, .035); del baja, cab
if C.get('hom'): # hombros anchos sobre las llantas
    for s in C['wx']: q = norma((np.abs((x - s) / .56) ** 2.4 + np.abs((y - .42) / .46) ** 2.4)[:, :, None] + np.abs((z - .70) / .295) ** 2.6 - 1); c0 = smin(c0, q, .06)
sx = C['lad'][0][0][0] - .02; sy = C['lad'][0][0][1] + .02; ez = W - (.10 if C.get('hom') else .02); q = norma(np.abs((x - sx) / .075)[:, :, None] ** 2.6 + np.abs((y - sy - .035) / .062)[:, :, None] ** 2.6 + np.abs((z - ez - .045) / .105) ** 2.6 - 1); c0 = smin(c0, q, .015) # espejo
c = c0
if C.get('aler'): q = np.maximum(np.maximum(np.abs(x + 2.08 + (y - 1.04) * .8) - .13, np.abs(y - 1.04 - (x + 2.08) * -.10) - .03)[:, :, None], z - .80); q = np.minimum(q, np.maximum(np.maximum(np.abs(x + 2.05) - .07, np.abs(y - .95) - .09)[:, :, None], np.abs(z - .55) - .026)); c = smin(c, q, .012)
if C.get('caja'): x0, x1, zz_, y0 = C['caja']; c = smax(c, -np.maximum(np.maximum(np.maximum(x0 - x, x - x1), y0 - y)[:, :, None], z - zz_), .02)
rl = [np.sqrt((x - s) ** 2 + (y - R) ** 2)[:, :, None] for s in C['wx']]; ra = R + .05
if C.get('mold') or T == 'sedan':
    for r in rl: c = smin(c, np.maximum(np.maximum(np.abs(r - ra - .012) - .022, np.abs(z - W + .035) - .035), (C['bot'] + .10 - y)[:, :, None]), .02)
for r in rl: c = np.maximum(c, -np.maximum(r - ra, W - .30 - z))
c = np.maximum(c, (C['bot'] - y)[:, :, None])
yy, zz = np.meshgrid(Y, Z, indexing='ij')
def fr(P, ro=.025): return poli([(p[1], p[0]) for p in P], yy, zz, ro)[None]
def tr(q): a, b, u, v = q; return fr([(-.4, a), (u, a), (v, b), (-.4, b)], .05)
lad = np.minimum.reduce([poli(P, x, y, .035) for P in C['lad']])[:, :, None]; lad = np.maximum(lad, .36 - z)
pr = np.minimum(lad, np.minimum(np.maximum(np.maximum(tr(C['par']), (xm + .25 - x)[:, :, None]), (x - C.get('pmx', 9))[:, :, None]), np.maximum(np.maximum(tr(C['tra']), (x - xm + .25)[:, :, None]), (C.get('tmn', -9) - x)[:, :, None])))
casc = lambda a, b, m: np.maximum(np.maximum(c0 - a, -(c0 + b)), m) # una cáscara delgada que sigue la forma del coche
car = np.maximum(c, -np.maximum(pr, -(c0 + .022))); vid = np.maximum(c0 + .012, pr - .012); jun = casc(.004, .02, np.abs(pr) - .010)
una = lambda k: np.minimum.reduce([fr(P) for P in C[k]])
fa = np.maximum(una('faro'), (L - C['fx'] - x)[:, :, None]); ro = np.maximum(una('rojo'), (x + L - C['rx'])[:, :, None]); ne = np.minimum(np.maximum(una('neg'), (L - .5 - x)[:, :, None]), np.maximum(una('atr'), (x + L - .5)[:, :, None]))
if C.get('toma'): ne = np.minimum(ne, np.maximum(poli(C['toma'], x, y)[:, :, None], .5 - z))
if C.get('mold'): # molduras negras: zócalo y arcos
    ne = np.minimum(ne, np.maximum((y - C['bot'] - .10)[:, :, None], .6 - z))
    for r in rl: ne = np.minimum(ne, np.maximum(r - ra - .055, .6 - z))
arc = np.minimum.reduce([r - ra for r in rl]); fuera = -(arc - .004)
M = {'cuerpo': (car, 46000, .10), 'vidrio': (vid, 5000, .16), 'junta': (jun, 9000, 9), 'faro': (np.maximum(casc(.005, .02, fa), fuera), 3500, 9), 'rojo': (np.maximum(casc(.005, .02, ro), fuera), 3500, 9), 'negro': (np.maximum(casc(.0055, .02, np.maximum(ne, -np.minimum(fa, ro) + .012)), fuera), 9000, 9)}
bpy.ops.wm.read_factory_settings(use_empty=True)
for n, (V, caras, lim) in M.items():
    v, f, _, _ = marching_cubes(np.concatenate((V[:, :, ::-1], V), 2), 0, spacing=(h, h, h)); v += (X[0], Y[0], -Z[-1]); me = bpy.data.meshes.new(n); me.from_pydata([(a, -b, q) for a, q, b in v.tolist()], [], f.tolist()); o = bpy.data.objects.new('m_' + n, me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = 6 if n in ('cuerpo', 'vidrio') else 2; m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, caras / len(f))
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[q for q in bm.verts if not q.link_faces], context='VERTS')
    for _ in range(2): # sin aristas largas: la tierra se dibuja en los vértices
        e = [q for q in bm.edges if q.calc_length() > lim]
        if not e: break
        bmesh.ops.subdivide_edges(bm, edges=e, cuts=1); bmesh.ops.triangulate(bm, faces=[q for q in bm.faces if len(q.verts) > 3])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); bpy.ops.object.shade_smooth(); mt = bpy.data.materials.new(n); o.data.materials.append(mt); o.select_set(False); print(T, n, len(o.data.polygons), len(o.data.vertices), flush=True)
bpy.ops.export_scene.gltf(filepath=sys.argv[2], export_format='GLB', export_apply=True)
