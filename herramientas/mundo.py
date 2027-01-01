"""Construye y hornea una zona. python herramientas/mundo.py casino|pueblo SALIDA [rapido]"""
import bpy, sys, os, json, math, subprocess, numpy as np
from mathutils import Matrix, Vector
from PIL import Image
ZONA, SAL = sys.argv[1], sys.argv[2]; RAP = len(sys.argv) > 3; PH = 'recursos/ph/'; os.makedirs(SAL, exist_ok=True)
PL = json.loads(subprocess.run(['node', 'src/planos.js', 'json'], capture_output=True, text=True, encoding='utf-8').stdout); rg = np.random.default_rng(11 if ZONA == 'casino' else 29)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices()
for d in p.devices: d.use = d.type == 'OPTIX'
sc.cycles.device = 'GPU'; PI = math.pi
# nombre: (carpeta, metros por repetición, color promedio del ajuste, rugosidad)
MAT = json.load(open('herramientas/materiales.json', encoding='utf-8')); mats = {}; prom = {}
def lin(c): c = np.asarray(c, float); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def hexa(h): return tuple(lin([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]))
def material(n):
    if n in mats: return mats[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']
    if n[:2] == 'e_':
        c, e = {'e_ventana': ((1, .62, .3), 2.2), 'e_calido': ((1, .72, .42), 9), 'e_blanco': ((.9, .96, 1), 7), 'e_dorado': ((1, .6, .25), 5), 'e_lampara': ((1, .8, .55), 14), 'e_rojo': ((1, .12, .1), 5)}[n]; b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = e
    else:
        q = MAT[n]
        if n not in prom: prom[n] = np.ones(3) * .6 if q.get('g') else lin(np.asarray(Image.open(f'{PH}t/{q["t"]}/c.jpg').convert('RGB').resize((32, 32)), float) / 255).mean((0, 1)) if q.get('t') else np.ones(3)
        c = prom[n] * np.array(hexa(q.get('c', '#ffffff'))); a = t.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[6].default_value = (*np.clip(c, 0, .9), 1); t.links.new(a.outputs[0], mx.inputs[7]); t.links.new(mx.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .8
    mats[n] = m; return m
# --- geometría plana con mapa de luz. Todo en coordenadas del juego: (x, alto, z)
Q = []  # (p, u, v, w, h, mat, tinte, uv0)
COL = []; PISO = []
def cuad(p, u, v, w, h, mat, tin='#ffffff', giro=False, peso=1):
    if mat == 'pasto' or (mat == 'asfalto' and abs(p[0]) > 59): peso = min(peso, .22)
    if mat == 'e_ventana' or mat == 'vidrio' or mat[:2] == 'e_': peso = .1
    if w > .004 and h > .004: Q.append((np.array(p, float), np.array(u, float), np.array(v, float), w, h, mat, tin, giro, peso))
def suelo(x0, z0, x1, z1, y, mat, tin='#ffffff', giro=False): cuad((x0, y, z1), (1, 0, 0), (0, 0, -1), x1 - x0, z1 - z0, mat, tin, giro)
def techo(x0, z0, x1, z1, y, mat, tin='#ffffff'): cuad((x0, y, z0), (1, 0, 0), (0, 0, 1), x1 - x0, z1 - z0, mat, tin)
def caja(x0, y0, z0, x1, y1, z1, mat, tin='#ffffff', giro=False, sin='', col=False, peso=1):
    x0, x1 = sorted((x0, x1)); y0, y1 = sorted((y0, y1)); z0, z1 = sorted((z0, z1)); a, b, c = x1 - x0, y1 - y0, z1 - z0; k = dict(mat=mat, tin=tin, giro=giro, peso=peso)
    if 'S' not in sin: cuad((x0, y0, z1), (1, 0, 0), (0, 1, 0), a, b, **k)
    if 'N' not in sin: cuad((x1, y0, z0), (-1, 0, 0), (0, 1, 0), a, b, **k)
    if 'E' not in sin: cuad((x1, y0, z1), (0, 0, -1), (0, 1, 0), c, b, **k)
    if 'O' not in sin: cuad((x0, y0, z0), (0, 0, 1), (0, 1, 0), c, b, **k)
    if 'A' not in sin: cuad((x0, y1, z1), (1, 0, 0), (0, 0, -1), a, c, **k)
    if 'B' not in sin and y0 > .02: cuad((x0, y0, z0), (1, 0, 0), (0, 0, 1), a, c, **k)
    if col: COL.append([x0, z0, x1, z1, y1])
class Fren:
    """Marco local de una fachada: u a lo largo, h arriba, n hacia afuera"""
    def __init__(s, x, z, d): s.o = np.array((x, 0, z), float); U, N = {'S': ((1, 0, 0), (0, 0, 1)), 'N': ((-1, 0, 0), (0, 0, -1)), 'E': ((0, 0, -1), (1, 0, 0)), 'W': ((0, 0, 1), (-1, 0, 0))}[d]; s.U, s.N, s.d = np.array(U, float), np.array(N, float), d
    def p(s, u, h, n): return s.o + s.U * u + s.N * n + np.array((0, h, 0))
    def c(s, u0, h0, n0, u1, h1, n1, mat, tin='#ffffff', **k): a, b = s.p(u0, h0, n0), s.p(u1, h1, n1); caja(a[0], a[1], a[2], b[0], b[1], b[2], mat, tin, **k)
    def q(s, u0, h0, u1, h1, n, mat, tin='#ffffff', **k): cuad(s.p(u0, h0, n), s.U, (0, 1, 0), u1 - u0, h1 - h0, mat, tin, **k)
    def muro(s, W, H, van, mat, tin, n=0, h0=0):
        us = sorted({0, W, *[v[0] for v in van], *[v[2] for v in van]})
        for a, b in zip(us, us[1:]):
            h = h0
            for v in sorted([v for v in van if v[0] <= a + 1e-6 and v[2] >= b - 1e-6], key=lambda v: v[1]): s.q(a, h, b, v[1], n, mat, tin); h = v[3]
            s.q(a, h, b, H, n, mat, tin)
    def vano(s, u0, h0, u1, h1, f, mat, tin, n=0):
        i, d = u1 - u0, h1 - h0; cuad(s.p(u0, h0, n), -s.N, (0, 1, 0), f, d, mat, tin); cuad(s.p(u1, h0, n - f), s.N, (0, 1, 0), f, d, mat, tin); cuad(s.p(u0, h0, n), s.U, -s.N, i, f, mat, tin); cuad(s.p(u0, h1, n - f), s.U, s.N, i, f, mat, tin)
# --- geometría curva y modelos: luz por vértice
CUR = {}
def malla(n, V, F, UV, mat, tin='#ffffff', suave=True):
    me = bpy.data.meshes.new(n); V = np.asarray(V, float); me.from_pydata([(v[0], -v[2], v[1]) for v in V], [], [tuple(f) for f in F]); u = me.uv_layers.new(name='UVMap'); UV = np.asarray(UV, float)
    for l in me.loops: u.data[l.index].uv = UV[l.vertex_index]
    c = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.tile([*hexa(tin), 1], len(V)).astype(np.float32)); me.materials.append(material(mat)); o = bpy.data.objects.new(n, me); sc.collection.objects.link(o)
    if suave: me.shade_smooth()
    CUR.setdefault(('c_' + mat, tin), []).append(o); return o
def torno(x, y, z, perfil, mat, tin='#ffffff', n=28, eje='y', ang=2 * PI, a0=0):
    V, UV, F = [], [], []; L = 0
    for i, (r, h) in enumerate(perfil):
        if i: L += math.hypot(r - perfil[i - 1][0], h - perfil[i - 1][1])
        for k in range(n + 1): a = a0 + ang * k / n; q = (math.cos(a) * r, h, math.sin(a) * r); q = q if eje == 'y' else (q[1], q[0], q[2]) if eje == 'x' else (q[0], q[2], q[1]); V.append((x + q[0], y + q[1], z + q[2])); UV.append((k / n * ang * max(p[0] for p in perfil), L))
    for i in range(len(perfil) - 1):
        for k in range(n): a = i * (n + 1) + k; f = (a, a + n + 1, a + n + 2, a + 1); F.append(f if eje != 'z' and eje != 'x' else f[::-1])
    t = MAT.get(mat, {}).get('m', 1); o = malla('t', V, F, np.array(UV) / t, mat, tin); return o
def tubo(P, r, mat, tin='#ffffff', n=8):
    P = [np.array(p, float) for p in P]; V, UV, F = [], [], []; L = 0
    for i, p in enumerate(P):
        d = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]; d /= np.linalg.norm(d); a = np.cross(d, (0, 1, 0) if abs(d[1]) < .9 else (1, 0, 0)); a /= np.linalg.norm(a); b = np.cross(d, a); rr = r[i] if hasattr(r, '__len__') else r; L += np.linalg.norm(p - P[i - 1]) if i else 0
        for k in range(n + 1): t = 2 * PI * k / n; V.append(p + (a * math.cos(t) + b * math.sin(t)) * rr); UV.append((k / n, L))
    for i in range(len(P) - 1):
        for k in range(n): a = i * (n + 1) + k; F.append((a, a + 1, a + n + 2, a + n + 1))
    return malla('u', V, F, UV, mat, tin)
def esfera(x, y, z, r, mat, tin='#ffffff', n=16): return torno(x, y, z, [(max(1e-4, math.sin(PI * i / 10)) * r, -math.cos(PI * i / 10) * r) for i in range(11)], mat, tin, n)
MOD = {}; INS = {}
SINO = {'metal_trash_can': 'rust', 'fire_hydrant': 'aged', 'shrub_02': '_[acd]', 'exterior_aircon_unit': 'rusted'}; import re  # variantes que se descartan
SINO.update(calathea_orbifolia_01='_[b-e]$', anthurium_botany_01='(?<!01_b)$', pachira_aquatica_01='_[abc]$')  # traen varias matas en fila: se usa una
def modelo(k, meta=4000):
    if k in MOD: return MOD[k]
    a = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}m/{k}/{k}.gltf'); n = [o for o in bpy.data.objects if o not in a]; bpy.context.view_layer.update(); ms = [o for o in n if o.type == 'MESH' and not (k in SINO and re.search(SINO[k], o.name))]; [o.shape_key_clear() for o in ms if o.data.shape_keys]
    for o in ms: mw = o.matrix_world.copy(); o.parent = None; o.data = o.data.copy(); o.data.transform(mw); o.matrix_world.identity()
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ms]; bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    o = ms[0]; [bpy.data.objects.remove(q) for q in n if q not in ms]; nt = sum(len(f.vertices) - 2 for f in o.data.polygons)
    if nt > meta: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = meta / nt; bpy.ops.object.modifier_apply(modifier='d')
    c = np.array([v.co for v in o.data.vertices]); o.data.transform(Matrix.Translation((-(c[:, 0].min() + c[:, 0].max()) / 2, -(c[:, 1].min() + c[:, 1].max()) / 2, -c[:, 2].min()))); t = c.max(0) - c.min(0); o.hide_render = True; print('  modelo', k, nt, 'tam', t.round(2)); MOD[k] = (o, t); return MOD[k]
def pon(k, x, y, z, giro=0, esc=1, col=False, meta=4000, vuelta=None):
    o, t = modelo(k, meta); q = o.copy(); q.data = o.data.copy(); q.hide_render = False; sc.collection.objects.link(q); q.data.transform(Matrix.Translation((x, -z, y)) @ (vuelta or Matrix()) @ Matrix.Rotation(giro, 4, 'Z') @ Matrix.Scale(esc, 4)); INS.setdefault(k, []).append(q)
    if col: a, b = t[0] * esc / 2, t[1] * esc / 2; c, s = abs(math.cos(giro)), abs(math.sin(giro)); A, B = a * c + b * s, a * s + b * c; COL.append([x - A, z - B, x + A, z + B, y + t[2] * esc])
    return t * esc
SOMB = []  # estorban la luz al hornear, pero el juego los dibuja aparte
def bulto(x0, y0, z0, x1, y1, z1): bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, -(z0 + z1) / 2, (y0 + y1) / 2)); o = bpy.context.object; o.scale = (x1 - x0, z1 - z0, y1 - y0); o.data.materials.append(material('madera')); SOMB.append(o)
LUC = []  # luces que también tiñen a los personajes en el juego
def luz(x, y, z, w, col, r=.12, tipo='POINT', tam=None, dir=None, viva=1):
    l = bpy.data.lights.new('l', tipo); l.energy = w; l.color = col
    if tipo == 'AREA': l.shape = 'RECTANGLE'; l.size, l.size_y = tam
    elif tipo == 'SPOT': l.spot_size = tam; l.spot_blend = .6; l.shadow_soft_size = r
    else: l.shadow_soft_size = r
    o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = (x, -z, y)
    if dir: o.rotation_euler = Vector((dir[0], -dir[2], dir[1])).to_track_quat('-Z', 'Y').to_euler()
    if viva: LUC.append([round(x, 2), round(y, 2), round(z, 2), round(w * viva, 1), *[round(c, 2) for c in col], *([round(v, 2) for v in dir] if dir else [0, 0, 0])])
if os.environ.get('REVISA'): pon = lambda k, x, y, z, giro=0, esc=1, *r, **q: np.ones(3) * .5 * esc; malla = lambda *r, **q: None  # sólo interesan las caras planas
exec(open('herramientas/muebles.py', encoding='utf-8').read()); HOG = ZONA in ('estudio', 'loft', 'resi', 'depto', 'casa', 'suite', 'mansion', 'garaje', 'garajeg'); exec(open(f'herramientas/zona_{"hogar" if HOG else ZONA}.py', encoding='utf-8').read())
# --- dos caras al mismo lado, en el mismo plano y encimadas parpadean: se buscan antes de hornear
def encimadas(tol=.0035, amin=.004):
    G = {}; L = []
    for i, (p, u, v, w, h, m, tin, _, _) in enumerate(Q):
        n = np.cross(u, v); e = int(np.argmax(np.abs(n)))
        if abs(n[e]) < .999: continue
        o = [k for k in range(3) if k != e]; c = np.array([p, p + u * w + v * h]); lo, hi = c.min(0), c.max(0); G.setdefault((e, int(np.sign(n[e]))), []).append((float(p[e]), lo[o[0]], lo[o[1]], hi[o[0]], hi[o[1]], m, tin, i))
    for (e, sg), l in G.items():
        l.sort(key=lambda q: q[0])
        for a in range(len(l)):
            for b in range(a + 1, len(l)):
                A, B = l[a], l[b]
                if B[0] - A[0] > tol: break
                if A[5] == B[5] and A[6] == B[6] and B[0] - A[0] < 1e-6 and not os.environ.get('TODO'): continue
                x, z = min(A[3], B[3]) - max(A[1], B[1]), min(A[4], B[4]) - max(A[2], B[2])
                if x > .012 and z > .012 and x * z > amin and 'pintura' not in (A[5], B[5]): L.append((round(x * z, 3), 'xyz'[e] + '+-'[sg < 0], round(A[0], 3), round(B[0] - A[0], 4), [round(float(max(A[1], B[1])), 2), round(float(max(A[2], B[2])), 2), round(float(min(A[3], B[3])), 2), round(float(min(A[4], B[4])), 2)], A[5] + A[6], B[5] + B[6], A[7], B[7]))
    return sorted(L, reverse=True)
def separa(paso=.006, gran=.02):  # la más chica es el detalle: sale seis milímetros. Lo grande se queda donde está
    for vez in range(9):
        L = encimadas(); ya = set()
        if vez == 0: print('ENCIMADAS', ZONA, len(L)); [print('  ', *q[:7]) for q in L[:int(os.environ.get('REVISA') or 0)]]
        if not L: return print('SEPARADAS en', vez, 'pasadas')
        for q in L:
            a, b = q[-2:]; A, B = Q[a][3] * Q[a][4], Q[b][3] * Q[b][4]; g = a if A < B * .999 else b if B < A * .999 else max(a, b)
            if a in ya or b in ya: continue
            ya.add(g); o = b if g == a else a; Q[g] = (Q[g][0] + np.cross(Q[g][1], Q[g][2]) * ((gran if q[0] > 3 else paso) + max(0., float((Q[o][0] - Q[g][0]) @ np.cross(Q[g][1], Q[g][2])))),) + Q[g][1:]
    raise SystemExit(f'QUEDAN CARAS ENCIMADAS: {encimadas()[:5]}')
separa()
if os.environ.get('REVISA'): sys.exit()
# --- acomoda cada rectángulo en el mapa de luz
T = (1536 if ZONA in ('mansion', 'resi') and not RAP else 1024) if HOG else 2048 if RAP else 4096 if ZONA == 'casino' else 2048 if ZONA in ('recta', 'banco') else 3072; q = sorted(range(len(Q)), key=lambda i: -min(Q[i][3], Q[i][4]))
def acomoda(d):
    R = {}; x = y = h = 0
    for i in q:
        w, a = [max(2, int(round(t * d * Q[i][8]))) for t in (Q[i][3], Q[i][4])]; rot = a > w; w, a = (a, w) if rot else (w, a)
        if w + 4 > T: return None
        if x + w + 4 > T: x = 0; y += h; h = 0
        if y + a + 4 > T: return None
        R[i] = (x + 2, y + 2, w, a, rot); x += w + 4; h = max(h, a + 4)
    return R
lo, hi = 1, 400
while hi - lo > .5: md = (lo + hi) / 2; lo, hi = (md, hi) if acomoda(md) else (lo, md)
R = acomoda(lo); print('puntos de luz por metro', round(lo, 1), 'rectangulos', len(Q)); V, F, U0, U1, CC, MI = [], [], [], [], [], []; nom = []
for i, (p, u, v, w, h, m, tin, giro, _) in enumerate(Q):
    b = len(V); V += [p, p + u * w, p + u * w + v * h, p + v * h]; F.append((b, b + 1, b + 2, b + 3)); m in nom or nom.append(m); MI.append(nom.index(m)); t = MAT[m]['m'] if m in MAT else 1
    if m[:2] == 'e_' or m in ('vidrio',): uv = [(0, 0), (1, 0), (1, 1), (0, 1)]
    else: ax = 2 if abs(u[2]) > .5 else 0; ov = 2 if abs(v[2]) > .5 else 1; s0, t0 = p @ u, p @ v; uv = [(s0 / t, t0 / t), ((s0 + w) / t, t0 / t), ((s0 + w) / t, (t0 + h) / t), (s0 / t, (t0 + h) / t)]; uv = [(b_, a_) for a_, b_ in uv] if giro else uv
    U0 += uv; x, y, W, H, rot = R[i]; e = .5; a = [(x + e, y + e), (x + W - e, y + e), (x + W - e, y + H - e), (x + e, y + H - e)]; a = [a[0], a[3], a[2], a[1]] if rot else a; U1 += [(s / T, t_ / T) for s, t_ in a]; CC += [[*hexa(tin), 1]] * 4
me = bpy.data.meshes.new('fijo'); me.from_pydata([(v[0], -v[2], v[1]) for v in V], [], F); casa = bpy.data.objects.new('fijo', me); sc.collection.objects.link(casa); [me.materials.append(material(m)) for m in nom]; me.polygons.foreach_set('material_index', MI)
a = me.uv_layers.new(name='UVMap'); b = me.uv_layers.new(name='Luz'); a.data.foreach_set('uv', np.array(U0, np.float32).ravel()); b.data.foreach_set('uv', np.array(U1, np.float32).ravel()); c = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.array(CC, np.float32).ravel()); me.update()
# --- junta curvas y modelos por material
def junta(L, n): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; len(L) > 1 and bpy.ops.object.join(); L[0].name = n; return L[0]
[bpy.data.objects.remove(o) for o, _ in MOD.values()]; cosas = [junta(L, f'{k}|{t[1:]}') for (k, t), L in CUR.items()] + [junta(L, 'm_' + k) for k, L in INS.items()]
if os.environ.get('VISTA'): exec(open('recursos/vista.py', encoding='utf-8').read()); sys.exit()  # foto rápida sin hornear
# --- horneado. Afuera van aparte las lámparas, el cielo, el sol alto y el del atardecer: el juego los mezcla según la hora
from scipy.ndimage import median_filter
FUERA = ZONA != 'casino'; TOPE = 1.25  # techo de lo que se guarda de cielo y sol
def solo(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 5; sc.cycles.sample_clamp_indirect = 6; bk = sc.render.bake; bk.use_pass_color = False; bk.use_pass_direct = bk.use_pass_indirect = True; bk.margin = 3
im = bpy.data.images.new('luz', T, T, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'
for o in cosas:
    A = o.data.color_attributes; A.new('Luz', 'FLOAT_COLOR', 'POINT'); i = [a.name for a in A].index('Luz'); A.active_color_index = i; A.render_color_index = i
def hacia(s): return Vector((s[0], -s[2], s[1]))
def sol(az, el): c = math.cos(math.radians(el)); n = math.hypot(*az); return (az[0] / n * c, math.sin(math.radians(el)), az[1] / n * c)
S_ALTO, S_BAJO = sol((-.35, .94), 46), sol((-.35, .94), 13); LAMP = [o for o in sc.objects if o.type == 'LIGHT']; EMI = [(b, b.inputs['Emission Strength'].default_value) for m in bpy.data.materials if m.use_nodes for b in m.node_tree.nodes if b.type == 'BSDF_PRINCIPLED']; fondo = sc.world.node_tree.nodes['Background']
def fase(q):
    for o in LAMP: o.hide_render = q != 'lamp'
    for b, v in EMI: b.inputs['Emission Strength'].default_value = v if q == 'lamp' else 0
    for o in [o for o in sc.objects if o.name.startswith('sol_')]: bpy.data.objects.remove(o)
    [fondo.id_data.links.remove(l) for l in list(fondo.inputs[0].links)]; fondo.inputs[0].default_value = (1, 1, 1, 1); fondo.inputs[1].default_value = 1 if q == 'cielo' else 0
    if q in ('alto', 'bajo'): l = bpy.data.lights.new('sol_', 'SUN'); l.energy = PI; l.angle = math.radians(.6 if q == 'alto' else 1.4); o = bpy.data.objects.new('sol_', l); sc.collection.objects.link(o); o.rotation_euler = (-hacia(S_ALTO if q == 'alto' else S_BAJO)).to_track_quat('-Z', 'Y').to_euler()
def suaviza(q):
    """Quita el grano del mapa de luz sin borrar sombras: promedia sólo lo que se parece"""
    from scipy.ndimage import gaussian_filter
    L = np.log(gaussian_filter(q, (1, 1, 0)).mean(2) + .004); S = np.zeros_like(q); W = np.zeros(q.shape[:2], np.float32); hay = q.sum(2) > 0
    for dy in range(-4, 5):
        for dx in range(-4, 5):
            r = np.roll(q, (dy, dx), (0, 1)); w = np.exp(-(dx * dx + dy * dy) / 11 - ((np.roll(L, (dy, dx), (0, 1)) - L) / .13) ** 2 / 2) * np.roll(hay, (dy, dx), (0, 1)); S += r * w[..., None]; W += w
    return np.where((hay & (W > 0))[..., None], S / np.maximum(W, 1e-6)[..., None], q).astype(np.float32)
def a_mapa(n):
    for m in me.materials: nd = m.node_tree.nodes.new('ShaderNodeTexImage'); nd.image = im; m.node_tree.nodes.active = nd
    me.uv_layers.active = me.uv_layers['Luz']; sc.cycles.samples = 48 if RAP else int(n * .8) if HOG else n; bk.target = 'IMAGE_TEXTURES'; solo(casa); bpy.ops.object.bake(type='DIFFUSE'); q = np.empty(T * T * 4, np.float32); im.pixels.foreach_get(q)
    for m in me.materials: t = m.node_tree; t.nodes.remove(t.nodes.active)
    me.uv_layers.active = me.uv_layers['UVMap']; q = median_filter(np.nan_to_num(q.reshape(T, T, 4)[::-1, :, :3]), (3, 3, 1)); return suaviza(q) if HOG else q
def nivs(o): m = re.search(r'@[a-z]+(\d+)', o.name); return m and m[1]
def ver(L): # casas: sólo estorban la luz los muebles de ese nivel
    for o in cosas: q = nivs(o); o.hide_render = q is not None and str(L) not in q
def a_vert(n):
    sc.cycles.samples = 48 if RAP else 64 if HOG else n; bk.target = 'VERTEX_COLORS'; r = []; ya = set()
    for L in ((3, 2, 1, 0) if HOG else (0,)):
        if HOG: ver(L)
        l = [o for o in cosas if o.name not in ya and not o.hide_render]; ya |= {o.name for o in l}
        if l: bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in l]; bpy.context.view_layer.objects.active = l[0]; bpy.ops.object.bake(type='DIFFUSE')
    if HOG: ver(0)
    for o in cosas: c = o.data.color_attributes['Luz']; q = np.empty(len(c.data) * 4, np.float32); c.data.foreach_get('color', q); r.append(np.nan_to_num(q.reshape(-1, 4)[:, :3]).copy())
    return r
def guarda(a, n): Image.fromarray((np.clip(a, 0, 1) * 255).round().astype(np.uint8)).save(f'{SAL}/{ZONA}_{n}.webp', quality=92, method=6)
def rellena(o, v):
    """Un vértice que quedó dentro de otro mueble sale negro y mancha todo lo que lo rodea: toma parte de la luz de sus vecinos"""
    e = np.empty(len(o.data.edges) * 2, np.int32); o.data.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); a, b = np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]]; v = v.copy()
    for f in (.6, .5):
        l = v.sum(1) > .02; s = np.zeros_like(v); c = np.zeros(len(v)); np.add.at(s, a[l[b]], v[b[l[b]]]); np.add.at(c, a[l[b]], 1); k = c > 0; s[k] *= f / c[k, None]; v = np.maximum(v, s)
    if re.match(r'c_(azulejoB|marmolB|yeso|muro)', o.name): # paños grandes: se empareja el grano del horneado
        c = np.zeros(len(v)); np.add.at(c, a, 1); c = np.maximum(c, 1)[:, None]
        for _ in range(3): s = np.zeros_like(v); np.add.at(s, a, v[b]); v = .4 * v + .6 * s / c
    return v
import time; t0 = time.time()
if HOG:
    ver(0)
    for o in cosas:
        if re.match(r'c_(cristal|agua|cascada|espejo)', o.name): o.visible_shadow = o.visible_diffuse = False
if FUERA: fase('lamp')
q = a_mapa(160); VL = [] if os.environ.get('SOLOLUZ') else a_vert(128)
if HOG: VL = [rellena(o, v) for o, v in zip(cosas, VL)]
print('luz media', q[q.sum(2) > 0].mean(0).round(3), 'alta', np.percentile(q, [50, 90, 99, 99.9]).round(2), round(time.time() - t0)); guarda(np.sqrt(np.clip(q / 6, 0, 1)), 'luz')
if os.environ.get('SOLOLUZ'): sys.exit()
if FUERA:
    M, VD = [], []
    for k, n in (('cielo', 112), ('alto', 64), ('bajo', 64)): fase(k); q = a_mapa(n); M.append(q.mean(2)); VD.append([a.mean(1) for a in a_vert(n)]); print('  ', k, 'media', M[-1].mean().round(3), 'pct', np.percentile(M[-1], [50, 90, 99]).round(2), round(time.time() - t0))
    guarda(np.sqrt(np.clip(np.dstack(M) / TOPE, 0, 1)), 'dia')
for i, o in enumerate(cosas):
    c = o.data.color_attributes['Luz']; q = np.ones((len(c.data), 4), np.float32); q[:, :3] = np.sqrt(np.clip(VL[i] / 6, 0, 1)); c.data.foreach_set('color', q.ravel())
    [o.data.color_attributes.remove(o.data.color_attributes[n]) for n in [a.name for a in o.data.color_attributes] if n != 'Luz']; o.data.color_attributes.active_color_index = 0
    if FUERA: a = o.data.attributes.new('_DIA', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.sqrt(np.clip(np.stack([v[i] for v in VD], 1) / TOPE, 0, 1)).astype(np.float32).ravel())
# --- rejilla para la gente, los carros y la lluvia: cuánto cielo ve cada medio metro, si le da el sol y a qué altura hay techo
if FUERA:
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get(); BV = [BVHTree.FromObject(o, dg) for o in [casa] + ([] if HOG else cosas)]; x0, z0, x1, z1 = REJ; P_ = .5; nx, nz = int((x1 - x0) / P_), int((z1 - z0) / P_); G = np.zeros((nz, nx, 4), np.uint8); L_ = 30
    pega = lambda p, d: any(b.ray_cast(p, d, 90)[0] is not None for b in BV); rr = np.random.default_rng(5)
    DS = [hacia((math.sqrt(1 - y * y) * math.cos(a), y, math.sqrt(1 - y * y) * math.sin(a))) for y, a in ((math.sqrt((k + .5) / 14), k * 2.39996) for k in range(14))]
    def soles(p, s): return sum(not pega(p, hacia(np.array(s) + rr.normal(0, .012, 3)).normalized()) for _ in range(3)) / 3
    for j in range(nz):
        for i in range(nx):
            x, z = x0 + (i + .5) * P_, z0 + (j + .5) * P_; h = max((q[0].z for q in (b.ray_cast(Vector((x, -z, L_)), Vector((0, 0, -1)), 60) for b in BV) if q[0] is not None), default=-1); p = Vector((x, -z, 1.15)); G[j, i, 3] = int(np.clip((h + 1) / 12 * 255, 0, 255))
            if h > 1.2 and (i + j) % 2 and False: continue
            G[j, i, :3] = [int(255 * v) for v in (sum(not pega(p, d) for d in DS) / 14, soles(p, S_ALTO), soles(p, S_BAJO))]
    import base64, zlib; EXTRA['rej'] = dict(x=x0, z=z0, p=P_, nx=nx, nz=nz, d=base64.b64encode(G.tobytes()).decode()); Image.fromarray(np.dstack((G[..., :3],))).save(f'{SAL}/{ZONA}_rej.png'); print('rejilla', nx, nz, round(time.time() - t0))
# los materiales propios se reemplazan en el juego por su nombre: aquí salen lisos
for m in bpy.data.materials:
    if m.name in mats:
        for l in list(m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].links): m.node_tree.links.remove(l)
for i in bpy.data.images:
    if max(i.size) > 512 and i.name != 'luz': i.scale(512, 512)
[setattr(o, 'hide_render', False) for o in cosas]; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in cosas + [casa]]; bpy.ops.export_scene.gltf(filepath=f'{SAL}/{ZONA}.glb', use_selection=True, export_format='GLB', export_animations=False, export_image_format='AUTO', export_vertex_color='ACTIVE', export_attributes=True, export_yup=True)
r = lambda l: [[round(float(v), 3) for v in q] for q in l]; json.dump(dict(col=r(COL), piso=r(PISO), luces=LUC, **(EXTRA if 'EXTRA' in globals() else {})), open(f'{SAL}/{ZONA}.json', 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False, default=lambda v: round(float(v), 3))
print('ZONA', ZONA, 'caras', len(me.polygons), 'triangulos sueltos', sum(sum(len(f.vertices) - 2 for f in o.data.polygons) for o in cosas), os.path.getsize(f'{SAL}/{ZONA}.glb') // 1024, 'KB')
