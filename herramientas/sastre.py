"""El sastre: cose cuatro telas a la medida de los cuerpos de mujer y de hombre (arriba justa y holgada, pantalón recto y ancho).
Todos los de un mismo grupo comparten esqueleto y pose, así que cada tela se hace sobre el promedio de sus cuerpos y abraza a todos sus pantalones.
recursos/v/Scripts/python herramientas/sastre.py m|h|c  ->  publico/gente/telas_m.bin + telas_m.json"""
import json, os, struct, sys, numpy as np; from scipy import ndimage as nd; from scipy.spatial import cKDTree; from skimage.measure import marching_cubes; import bpy
MUJ = list(range(8)); PB = {'m': [3, 6, 7], 'h': [11, 12, 15]}; PP = {'m': [4], 'h': [8, 19]}; GR = {'m': (MUJ, [3, 6, 0]), 'h': (list(range(8, 20)), [11, 12, 14, 15])}; H = .8
def lee(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), b[28 + n:]
def acc(j, B, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; dt = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride'); w = np.dtype(dt).itemsize * k
    r = np.stack([np.frombuffer(B, dt, k, o + q * s) for q in range(a['count'])]) if s and s != w else np.frombuffer(B, dt, a['count'] * k, o).reshape(-1, k); return r.astype(np.float64) / (255 if a.get('normalized') and dt == 'u1' else 65535 if a.get('normalized') else 1)
def persona(i):
    """Cuerpo y cabeza: vértices, triángulos, pesos por nombre de hueso"""
    j, B = lee(f'publico/gente/{i}.glb'); R = {}; HU = {}
    for n in j['nodes']:
        if 'mesh' not in n: continue
        k = n['name'].split('_')[0].rstrip('0123456789'); sk = j['skins'][n['skin']]; no = [j['nodes'][q].get('name', '').replace('Bip02', 'Bip01').replace('Bip01_', '') for q in sk['joints']]; I = acc(j, B, sk['inverseBindMatrices'])
        for a, q in enumerate(no): HU[q] = np.linalg.inv(I[a].reshape(4, 4).T)[:3, 3]
        for p in j['meshes'][n['mesh']]['primitives']: at = p['attributes']; R.setdefault(k, []).append((acc(j, B, at['POSITION']), acc(j, B, p['indices']).astype(int).reshape(-1, 3), acc(j, B, at['JOINTS_0']).astype(int), acc(j, B, at['WEIGHTS_0']), no))
    return R, HU
O = np.array([-72., -30., -6.]); D = np.array([int(144 / H), int(58 / H), int(172 / H)]); G = [O[k] + H * np.arange(D[k]) for k in range(3)]; X, Y, Z = np.meshgrid(*G, indexing='ij')
def sdf(tri):
    a, b, c = tri[:, 0], tri[:, 1], tri[:, 2]; L = np.maximum(np.linalg.norm(b - a, axis=1), np.linalg.norm(c - a, axis=1)); s = np.zeros(D, bool)
    for n in range(1, 40):
        q = np.ceil(L / .4).clip(1, 39) == n
        if not q.any(): continue
        for u in range(n + 1):
            for v in range(n + 1 - u): p = a[q] + (b - a)[q] * u / n + (c - a)[q] * v / n; k = np.round((p - O) / H).astype(int); k = k[((k >= 0) & (k < D)).all(1)]; s[k[:, 0], k[:, 1], k[:, 2]] = True
    d = nd.distance_transform_edt(~s) * H; e, _ = nd.label(d > 1.3); f = e == e[0, 0, 0]; dentro = nd.distance_transform_edt(~f) * H - 1.3  # cierra huecos de hasta 2.6 cm
    return np.where(f, d, -dentro)
paso = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); cam = lambda x, m, s: np.exp(-((x - m) / s) ** 2)
def brazo(HU, x, y, z):
    """Distancia a lo largo del brazo (0 en el hombro, 1 en el codo, 2 en la muñeca) y ángulo alrededor"""
    A, B, C = [HU['L_' + k] for k in ('UpperArm', 'Forearm', 'Hand')]; P = np.stack([np.abs(x), y, z], -1); o = []
    for a, b in ((A, B), (B, C)): d = b - a; L = np.linalg.norm(d); d = d / L; q = P - a; t = q @ d; r = np.linalg.norm(q - t[..., None] * d, axis=-1); o.append((t / L, r, L))
    (t0, r0, l0), (t1, r1, l1) = o; s = np.where(t1 > 0, 1 + t1, np.minimum(1, t0)); r = np.where(t1 > 0, r1, r0); u = B - A; u = u / np.linalg.norm(u); v = np.cross(u, [0, 1, 0]); v /= np.linalg.norm(v); w = np.cross(u, v); q = P - B; return s, r, np.arctan2(q @ v, q @ w)
ruido = lambda sem, sg: (lambda q: q / q.std())(nd.gaussian_filter(np.random.default_rng(sem).standard_normal(D), sg / H, mode='wrap'))
def tela(F, meta, nivel=0.):
    """Isosuperficie, diezmada, con normales finas y sombra propia"""
    V, T, _, _ = marching_cubes(F, nivel, spacing=(H,) * 3, allow_degenerate=False); V = V + O; m = bpy.data.meshes.new('t'); m.from_pydata(V.tolist(), [], T[:, ::-1].tolist()); m.update(); o = bpy.data.objects.new('t', m); bpy.context.scene.collection.objects.link(o)
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = 3; d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, meta / len(T)); g = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); g.calc_loop_triangles(); P = np.array([v.co[:] for v in g.vertices]); I = np.array([t.vertices[:] for t in g.loop_triangles]); bpy.data.objects.remove(o)
    # la pieza más grande
    import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc; E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]]]); _, l = cc(sp.coo_matrix((np.ones(len(E)), E.T), shape=(len(P),) * 2)); c = np.bincount(l); ok = c[l] > c.max() * .4; nu = np.cumsum(ok) - 1; I = nu[I[ok[I].all(1)]]; P = P[ok]
    gr = np.stack([nd.map_coordinates(x, ((P - O) / H).T, order=1) for x in np.gradient(nd.gaussian_filter(F, .55))], 1); N = gr / np.linalg.norm(gr, axis=1)[:, None]
    fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]])
    if (fn * N[I[:, 0]]).sum() < 0: I = I[:, ::-1]
    S = nd.gaussian_filter(F, 1.5); A = np.mean([np.clip(nd.map_coordinates(S, ((P + N * k - O) / H).T, order=1, mode='nearest') / k, 0, 1) for k in (4, 9)], 0); return P, I, N, A
def pesos(P, I, pers, brazos):
    """Cada punto se mueve como los cuerpos que tiene debajo; luego se suaviza sobre la tela"""
    W = {}; n = 0
    for R, _ in pers:
        p, _, ji, jw, no = R['body'][0]; d, k = cKDTree(p).query(P, 6); w = 1 / (d ** 2 + 1.2); w /= w.sum(1)[:, None]; n += 1
        for a in range(6):
            for b in range(4):
                q = ji[k[:, a], b]; v = jw[k[:, a], b] * w[:, a]
                for h in np.unique(q[v > 0]): h_ = no[h]; h_ = h_.split('_')[0] + '_Hand' if 'Finger' in h_ else 'Spine2' if h_ in ('Head', 'Bip01') else h_; W.setdefault(h_, np.zeros(len(P)))[q == h] += v[q == h]
    nom = sorted(W); M = np.stack([W[k] / n for k in nom], 1); E = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); import scipy.sparse as sp; S = sp.coo_matrix((np.ones(len(E)), E.T), shape=(len(P),) * 2).tocsr(); S = S + S.T; S = sp.diags(1 / np.asarray(S.sum(1)).ravel()) @ S
    for _ in range(6): M = .5 * M + .5 * (S @ M)
    o = np.argsort(-M, 1)[:, :4]; w = np.take_along_axis(M, o, 1); w /= w.sum(1)[:, None]; return nom, o, w
def memo(i, R):
    f = f'recursos/sas/{i}.npy'; os.makedirs('recursos/sas', exist_ok=True)
    if not os.path.exists(f): np.save(f, sdf(np.concatenate([p[t] for k in ('body', 'head') for p, t, *_ in R.get(k, [])])).astype(np.float32))
    return np.load(f)
def cose(g):
    sal = {}; blo = b''; todos, don = GR[g]
    pe = {i: persona(i) for i in todos}; HU = pe[don[0]][1]; campos = {}; print(g, {k: HU[k].round(1).tolist() for k in ('L_UpperArm', 'L_Forearm', 'L_Hand', 'L_Thigh', 'L_Calf', 'L_Foot', 'L_Toe0', 'Neck', 'Head')}, flush=True)
    for i in todos: campos[i] = memo(i, pe[i][0])
    s, r, an = brazo(HU, X, Y, Z); eb = ((r < 11) & (s > .12)).astype(float) * paso(.1, .45, s); zc = HU['L_Thigh'][2] - 7; M = np.mean([campos[i] for i in don], 0); U = np.min([campos[i] for i in todos], 0); f1, f2 = ruido(5, 2.4), ruido(9, 6); cad = HU['L_Thigh'][2]; zf = HU['L_Foot'][2]
    ab = paso(cad + 21, cad + 9, Z) * (1 - eb); T0 = nd.gaussian_filter(M, 1.6) * (1 - ab) + nd.gaussian_filter(np.minimum(U, M), 1.4) * ab; ce = np.cos(an)
    ondas = lambda q, l, k: np.sin(2 * np.pi * (q + .35 * f2 * l) / l + .5 * f1) * k
    L1 = np.linalg.norm(HU['L_Forearm'] - HU['L_UpperArm']); la = s * L1
    just = .9 + .5 * (1 - eb) * cam(Z, cad + 22, 14) + eb * .15 + .12 * f1 * .6 + eb * cam(s, 1, .28) * ondas(la, 2.6, .22) + (1 - eb) * cam(Z, cad + 14, 9) * ondas(Z + abs(X) * .35, 4.2, .2)
    holg = 2.3 + (1 - eb) * (1.5 * cam(Z, cad + 24, 15) - .5 * paso(cad + 5, cad, Z)) + eb * (.9 - 1.5 * paso(1.72, 1.97, s)) + .22 * f1 * .7 + eb * (cam(s, 1, .3) * ondas(la, 3.4, .4) + cam(s, 1.72, .16) * ondas(la, 2.8, .42)) + (1 - eb) * (cam(Z, cad + 9, 7) * ondas(Z + abs(X) * .2, 3.6, .38) + cam(Z, cad + 38, 9) * paso(7, 15, abs(X)) * ondas(Z * .8 - abs(X), 4.6, .3))
    # cuello: la tela no aprieta la garganta y no sube por la cara
    piso = np.maximum(0, Z - HU['Head'][2] - 1); tope = np.maximum(cad - 13 - Z, np.where(s > 1.5, (s - 2.04) * L1, -9.))
    # piernas: abajo del tobillo sigue derecho, sin forma de pie; las dos piernas nunca se pegan
    B = nd.gaussian_filter(np.min([campos[i] for i in todos], 0) * .5 + M * .5, 1.3); k0 = int((zf + 7 - O[2]) / H); rx = (HU['L_Foot'] - HU['L_Calf']) / (HU['L_Calf'][2] - HU['L_Foot'][2])
    for k in range(k0):
        dz = (k0 - k) * H; c = B[:, :, k0]
        for sg in (1, -1): q = nd.shift(c, (sg * rx[0] * dz / H, rx[1] * dz / H), order=1, mode='nearest'); m = X[:, 0, 0] * sg >= 0; B[m, :, k] = q[m]
    pier = lambda e, sep: np.maximum(np.maximum(B - e, nd.gaussian_filter(np.where(Z < zc, sep - np.abs(X), -9.), .7)), Z - cad - 17)
    zr = HU['L_Calf'][2]; at = np.arctan2(np.abs(X) - np.abs(HU['L_Calf'][0]), -Y)
    rect = .8 + 1.0 * paso(zr + 12, zf + 8, Z) + .12 * f1 * .6 + cam(Z, zr, 8) * ondas(Z, 3.6, .28) + cam(Z, zf + 3, 6) * ondas(Z, 3.2, .38) + cam(Z, zc + 3, 6) * ondas(Z * .7 + np.abs(X), 3.6, .22)
    anch = 1.0 + 1.6 * paso(cad + 2, zc - 8, Z) + 1.7 * paso(zr + 14, zf + 10, Z) + .2 * f1 * .7 + cam(Z, zr - 2, 10) * ondas(Z, 5, .42) + cam(Z, zf + 6, 9) * ondas(Z, 4.2, .7) + cam(Z, zc + 1, 8) * ondas(Z * .7 + np.abs(X), 4.6, .35)
    pp = [pe[i] for i in don]; Ab = nd.gaussian_filter(np.mean([campos[i] for i in (PB[g])], 0), .7); Pb = nd.gaussian_filter(np.mean([campos[i] for i in PP[g]], 0), .8)
    piel = lambda F: F + .12
    bra = np.maximum(piel(Ab), np.maximum(np.maximum((.3 - s) * L1, (s - 2.03) * L1), r - 11)); pie = np.maximum(np.maximum(piel(Pb), np.maximum(zf - 4.5 - Z, Z - zc + 9)), .3 - np.abs(X))
    for n, F, meta in (('justa', np.maximum(T0 - just + piso, tope), 5000), ('holgada', np.maximum(T0 - holg + piso, tope), 5400), ('recto', pier(rect, .25), 4200), ('ancho', pier(anch, .25), 4400), ('brazo', bra, 1500), ('pierna', pie, 1500)):
        F = np.pad(F[1:-1, 1:-1, 1:-1], 1, constant_values=9.); P, I, N, A = tela(F, meta); nom, o, w = pesos(P, I, pp, 'usta' in n or 'olg' in n); w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
        q = {'v': len(P), 't': len(I), 'h': nom, 'o': len(blo)}; blo += np.round(P * 100).astype('<i2').tobytes(); blo += np.column_stack([np.round(N * 127), np.round(A * 127)]).astype('i1').tobytes(); blo += o.astype('u1').tobytes(); blo += w8.clip(0, 255).astype('u1').tobytes(); blo += b'\0' * (-len(blo) % 4); q['i'] = len(blo); blo += I.astype('<u2').tobytes(); blo += b'\0' * (-len(blo) % 4); sal[n] = q; print(g + n, len(P), len(I), P.min(0).round(1), P.max(0).round(1), 'sombra', A.mean().round(2), flush=True)
    sal['hu'] = {k: HU[k].round(3).tolist() for k in HU if 'Finger' not in k and k[0] in 'LRNHSP' and '_R' not in k}
    open(f'publico/gente/telas_{g}.bin', 'wb').write(blo); json.dump(sal, open(f'publico/gente/telas_{g}.json', 'w'), separators=(',', ':')); print('KB', len(blo) // 1024)
def cuerpos():
    """De qué es cada punto del cuerpo (0 piel, 1 arriba, 2 pantalón, 3 zapatos) y el color de la piel de sus manos"""
    from PIL import Image; b = b''; L = []
    for i in range(20):
        j, B = lee(f'publico/gente/{i}.glb'); m = np.asarray(Image.open(f'publico/gente/{i}_m.webp').convert('RGB')).astype(int); t = np.asarray(Image.open(f'publico/gente/{i}_b.webp').convert('RGB')).astype(float); R, HU = persona(i)
        for n in j['nodes']:
            if n.get('name', '').startswith('body') and 'mesh' in n: at = j['meshes'][n['mesh']]['primitives'][0]['attributes']; uv = acc(j, B, at['TEXCOORD_0']) % 1
        q = lambda im: im[((1 - uv[:, 1]) * im.shape[0]).astype(int).clip(0, im.shape[0] - 1), (uv[:, 0] * im.shape[1]).astype(int).clip(0, im.shape[1] - 1)]
        c = q(m); k = np.where(c.max(1) > 90, c.argmax(1) + 1, 0).astype('u1'); p, _, ji, jw, no = R['body'][0]; ma = np.array(['Hand' in h for h in no])[ji[np.arange(len(p)), jw.argmax(1)]] & (k == 0); co = np.median(q(t)[ma], 0).round().astype(int).tolist(); pa = np.median(q(t)[k == 2], 0).round().astype(int).tolist(); L.append([len(k), '#%02x%02x%02x' % tuple(co), '#%02x%02x%02x' % tuple(pa), int(np.percentile(p[k == 2, 2], 2) > 28)]); b += k.tobytes(); print(i, np.bincount(k, minlength=4), L[-1])
    for i in (17, 18): L[i][2:] = ['#1a1b1f', 1]  # traen uniforme de futbol
    for l, h in zip(L, [-73, -85, -70, -71.5, -73, -68.7, -72, -70, -79, -88, -78, -81, -80, -71.3, -68.6, -80, -77.5, -73, -86, -78]): l.append(h)  # dónde termina la camisa original (window.bastilla en pruebas/ropero.js)
    open('publico/gente/cuerpos.bin', 'wb').write(b); json.dump(L, open('publico/gente/cuerpos.json', 'w'), separators=(',', ':'))
cuerpos() if sys.argv[1] == 'c' else cose(sys.argv[1])
