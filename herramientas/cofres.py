"""Los tres cofres de los objetivos, cuadro por cuadro mientras se abren. recursos/v/Scripts/python herramientas/cofres.py SALIDA [cofre] [prueba]"""
import bpy, sys, os, math, numpy as np
from mathutils import Matrix, Vector, Euler
SAL = sys.argv[1]; SOLO = [int(sys.argv[2])] if len(sys.argv) > 2 and sys.argv[2] != '-' else [0, 1, 2]; PRU = len(sys.argv) > 3; os.makedirs(SAL, exist_ok=True); PH = os.path.abspath('recursos/ph/t')
ANG = [0, 7, 20, 38, 57, 75, 90, 101, 107, 104]  # grados que lleva abierta la tapa en cada cuadro
W, D, H = 1.04, .66, .44  # ancho, fondo y alto de la caja
PI = math.pi
def lin(h): return tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5))
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices()
    for d in p.devices: d.use = d.type == 'OPTIX'
    s.cycles.device = 'GPU'; s.cycles.samples = 40 if PRU else 140; s.cycles.use_denoising = True; s.cycles.max_bounces = 7; s.render.film_transparent = True; s.render.resolution_x = s.render.resolution_y = 400 if PRU else 720; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .55
    return s
def metal(n, c, r=.3, ray=.12):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin(c), 1); b.inputs['Metallic'].default_value = 1
    no = t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 9; no.inputs['Detail'].default_value = 8; mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value = r - .1; mr.inputs[4].default_value = r + .16; t.links.new(no.outputs[0], mr.inputs[0]); t.links.new(mr.outputs[0], b.inputs['Roughness'])
    n2 = t.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 42; bu = t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = ray; bu.inputs['Distance'].default_value = .006; t.links.new(n2.outputs[0], bu.inputs['Height']); t.links.new(bu.outputs[0], b.inputs['Normal']); return m
def tela(n, tx, c, esc=1.6, r=1, gira=False, bri=1, gris=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; co = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (esc,) * 3
    if gira: mp.inputs['Rotation'].default_value = (0, 0, 0) if gira is True else gira
    t.links.new(co.outputs['Object'], mp.inputs[0])
    def im(f, nc):
        x = t.nodes.new('ShaderNodeTexImage'); x.image = bpy.data.images.load(f'{PH}/{tx}/{f}.jpg'); x.projection = 'BOX'; x.projection_blend = .25
        if nc: x.image.colorspace_settings.name = 'Non-Color'
        t.links.new(mp.outputs[0], x.inputs[0]); return x
    a, ro, nn = im('c', 0), im('r', 1), im('n', 1); mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (*[v * bri for v in lin(c)], 1); g = t.nodes.new('ShaderNodeHueSaturation'); g.inputs['Saturation'].default_value = 0 if gris else 1; g.inputs['Value'].default_value = gris or 1; t.links.new(a.outputs[0], g.inputs['Color']); t.links.new(g.outputs[0], mx.inputs[6]); t.links.new(mx.outputs[2], b.inputs['Base Color'])
    ma = t.nodes.new('ShaderNodeMath'); ma.operation = 'MULTIPLY'; ma.inputs[1].default_value = r; t.links.new(ro.outputs[0], ma.inputs[0]); t.links.new(ma.outputs[0], b.inputs['Roughness']); nm = t.nodes.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = .8; t.links.new(nn.outputs[0], nm.inputs[1]); t.links.new(nm.outputs[0], b.inputs['Normal']); return m
def liso(n, c, r=.5, me=0, tr=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin(c), 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = me; b.inputs['Transmission Weight'].default_value = tr; return m
def malla(n, V, F, m, pa=None, bis=0, suave=True):
    me = bpy.data.meshes.new(n); me.from_pydata([tuple(v) for v in V], [], F); me.validate(); me.update(); o = bpy.data.objects.new(n, me); bpy.context.collection.objects.link(o)
    for x in (m if isinstance(m, list) else [m]): me.materials.append(x)
    if bis: b = o.modifiers.new('b', 'BEVEL'); b.width = bis; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = .6
    if suave:
        for f in me.polygons: f.use_smooth = True
        o.modifiers.new('n', 'WEIGHTED_NORMAL').keep_sharp = True if bis else False
    if pa: o.parent = pa
    return o
C8 = [(x, y, z) for x in (-.5, .5) for y in (-.5, .5) for z in (-.5, .5)]; C6 = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
def caja(c, s, m, pa=None, bis=.008, gx=0): R = Matrix.Rotation(gx, 3, 'X'); return malla('c', [R @ Vector((x * s[0], y * s[1], z * s[2])) + Vector(c) for x, y, z in C8], C6, m, pa, bis)
def torno(P, k, m, pa=None, mats=None):
    V, F = [], []
    for r, z in P: V += [(r * math.cos(a * 2 * PI / k), r * math.sin(a * 2 * PI / k), z) for a in range(k)]
    q = len(P)
    for i in range(q - 1):
        for a in range(k): b = (a + 1) % k; F.append((i * k + a, i * k + b, (i + 1) * k + b, (i + 1) * k + a))
    F += [tuple(range(k))[::-1], tuple((q - 1) * k + a for a in range(k))]; o = malla('t', V, F, m, pa)
    if mats:
        for f in o.data.polygons: f.material_index = mats(f)
    return o
def remache(p, m, pa, r=.0135): bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=8, radius=r, location=p); o = bpy.context.object; o.data.materials.append(m); o.parent = pa; [setattr(f, 'use_smooth', True) for f in o.data.polygons]
# la tapa: medio barril. Un punto de su curva, medido desde la bisagra
RY, RZ = D / 2 + .012, .27
def cur(a, g=0): return Vector((0, -D / 2 + (RY + g) * -math.cos(a), (RZ + g) * math.sin(a) + .055))
def arco(x0, x1, g0, g1, m, pa, k=26, bis=.004, a0=0, a1=PI):
    V, F = [], []
    for i in range(k + 1):
        a = a0 + (a1 - a0) * i / k
        for x in (x0, x1):
            for g in (g0, g1): p = cur(a, g); V.append((x, p.y, p.z))
    for i in range(k):
        q = i * 4; F += [(q, q + 1, q + 5, q + 4), (q + 2, q + 6, q + 7, q + 3), (q + 1, q + 3, q + 7, q + 5), (q, q + 4, q + 6, q + 2)]
    F += [(0, 2, 3, 1), (k * 4, k * 4 + 1, k * 4 + 3, k * 4 + 2)]; return malla('a', V, F, m, pa, bis)
TI = [dict(ma=('wood_cabinet_worn_long', '#b98458', 1.5, 1), me=('#4a4b4f', .42), fo=('#5c4634', 'poly_wool_herringbone')),
      dict(ma=('black_walnut_veneer_01', '#1f4f86', 1.3, .7), me=('#d3d7dc', .24), fo=('#8f1d33', 'velour_velvet')),
      dict(ma=('leather_red_02', '#9c1226', 2.2, .6), me=('#ffc65c', .16), fo=('#f0dcb4', 'velour_velvet'))]
def cofre(n):
    s = limpia(); T = TI[n]; rg = np.random.default_rng(5 + n); ma = tela('madera', T['ma'][0], T['ma'][1], T['ma'][2], T['ma'][3], bri=1.25, gris=(0, 1.5, 1.35)[n]); me = metal('metal', *T['me']); fo = tela('forro', T['fo'][1], T['fo'][0], 2.4, bri=1.3, gris=(0, 1.3, 1.1)[n]); osc = liso('osc', '#0c0a09', .8); E = .05
    raiz = bpy.data.objects.new('raiz', None); tapa = bpy.data.objects.new('tapa', None); [bpy.context.collection.objects.link(o) for o in (raiz, tapa)]; tapa.location = (0, D / 2, H); tapa.parent = raiz
    # caja: tablas al frente, atrás y a los lados, con un piso
    k = 1 if n == 2 else 4; h = H / k
    for i in range(k):
        z = h * (i + .5); j = rg.uniform(-.0025, .0025, 4) if k > 1 else [0] * 4
        for y, q in ((-D / 2 + E / 2, 0), (D / 2 - E / 2, 1)): caja((0, y + j[q], z), (W, E, h - .003), ma, raiz, .006)
        for x, q in ((-W / 2 + E / 2, 2), (W / 2 - E / 2, 3)): caja((x + j[q], 0, z), (E, D - .004, h - .003), ma, raiz, .006)
    caja((0, 0, .03), (W - .02, D - .02, .05), ma, raiz)
    for x, y, a, b in ((0, -D / 2 + E + .004, W - 2 * E, .008), (0, D / 2 - E - .004, W - 2 * E, .008), (-W / 2 + E + .004, 0, .008, D - 2 * E), (W / 2 - E - .004, 0, .008, D - 2 * E)): caja((x, y, H / 2 + .01), (a, b, H - .02), fo, raiz, 0)
    # tapa: duelas sobre medio barril, tapas de los lados y forro
    kd = 1 if n == 2 else 8
    for i in range(kd): g = .012 if k > 1 else 0; arco(-W / 2, W / 2, -.035, rg.uniform(-.002, .002) if kd > 1 else 0, ma, tapa, 28 if kd == 1 else 5, .005, PI * i / kd + g, PI * (i + 1) / kd - g)
    arco(-W / 2 + .03, W / 2 - .03, -.05, -.037, fo, tapa, 28, 0)
    for x in (-W / 2 + .02, W / 2 - .02):
        P = [cur(PI * i / 28, -.012) for i in range(29)]; V = [(x + d, p.y, p.z) for d in (-.018, .018) for p in P]; F = [tuple(range(29))[::-1], tuple(range(29, 58))] + [(i, i + 1, i + 30, i + 29) for i in range(28)] + [(28, 0, 29, 57)]; malla('l', V, F, ma, tapa, 0, False)
    for y, z in ((-D - .001, .0275), (.001, .0275)): caja((0, y + (.02 if y < -.1 else -.02), z), (W, .045, .055), ma, tapa, .006)
    for x in (-W / 2 + .022, W / 2 - .022): caja((x, -D / 2, .0275), (.044, D, .055), ma, tapa, .006)
    # herrajes: aros verticales, cantos y esquinas
    XS = (-W / 2 + .035, -.27, .27, W / 2 - .035)
    for x in XS:
        w = .075 if abs(x) > .4 else .062; caja((x, -D / 2 - .007, H / 2), (w, .016, H + .002), me, raiz, .005); caja((x, D / 2 + .007, H / 2), (w, .016, H), me, raiz, .005); arco(x - w / 2, x + w / 2, .001, .015, me, tapa); caja((x, -D - .017, .027), (w, .016, .058), me, tapa, .005)
        for z in (.05, H * .5, H - .05): remache((x, -D / 2 - .016, z), me, raiz)
        for a in np.linspace(.22, PI - .5, 7): p = cur(a, .016); remache((x, p.y, p.z), me, tapa)
    caja((0, -D / 2 - .005, H - .022), (W + .012, .016, .044), me, raiz, .005); caja((0, -D / 2 - .005, .024), (W + .012, .016, .048), me, raiz, .005); caja((0, -D - .013, .022), (W + .012, .015, .042), me, tapa, .005)
    for x in (-W / 2 - .005, W / 2 + .005):
        for z in (.024, H - .022): caja((x, 0, z), (.016, D + .01, .046), me, raiz, .005)
        caja((x, -D / 2, .022), (.015, D + .01, .042), me, tapa, .005)
        for y in (-D / 2 + .03, D / 2 - .03): caja((x, y, H / 2), (.016, .075, H), me, raiz, .005)
        sg = 1 if x > 0 else -1  # asa
        bpy.ops.mesh.primitive_torus_add(major_radius=.085, minor_radius=.013, major_segments=36, minor_segments=12, location=(x + sg * .02, 0, H * .52), rotation=(0, PI / 2, 0)); o = bpy.context.object; o.data.materials.append(me); o.parent = raiz; [setattr(f, 'use_smooth', True) for f in o.data.polygons]
    # cerradura y pasador
    caja((0, -D / 2 - .012, H - .11), (.17, .024, .19), me, raiz, .012); r = torno([(.034, 0), (.034, .008), (.026, .012), (.026, .006), (0, .006)], 28, me, raiz); r.rotation_euler = (PI / 2, 0, 0); r.location = (0, -D / 2 - .024, H - .115); o = torno([(.0125, 0), (.0125, .004), (0, .004)], 20, osc, raiz); o.rotation_euler = (PI / 2, 0, 0); o.location = (0, -D / 2 - .031, H - .108); caja((0, -D / 2 - .0335, H - .131), (.011, .004, .034), osc, raiz, 0)
    caja((0, -D - .022, .03), (.1, .022, .13), me, tapa, .01); [remache((x, -D - .034, z), me, tapa, .011) for x in (-.032, .032) for z in (.075,)]
    if n == 2:  # rombos de oro y una piedra en la tapa
        for x in (-.4, -.135, .135, .4): q = caja((0, 0, 0), (.066, .012, .066), me, raiz, .004); q.rotation_euler = (0, PI / 4, 0); q.location = (x if abs(x) > .2 else x, -D / 2 - .004, H * .46)
        p = cur(.62, .012); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.05, location=(0, p.y, p.z)); g = bpy.context.object; g.scale = (1, .75, .75); g.data.materials.append(liso('piedra', '#12a86a', .04, 0, .55)); g.parent = tapa; bpy.ops.mesh.primitive_torus_add(major_radius=.054, minor_radius=.012, location=(0, p.y, p.z), rotation=(-(PI / 2 - .7), 0, 0)); g = bpy.context.object; g.data.materials.append(me); g.parent = tapa; [setattr(f, 'use_smooth', True) for f in g.data.polygons]
    # el tesoro
    oro, pla, cob = metal('oro', '#ffc23d', .2, .02), metal('pla', '#dfe3e8', .22, .02), metal('cob', '#d98a55', .3, .02); PM = [(0, .007), (.034, .007), (.036, .0095), (.0425, .0095), (.0445, .007), (.0445, -.007), (.0425, -.0095), (.036, -.0095), (.034, -.007), (0, -.007)][::-1]
    base = [torno([(max(r, .0005), z) for r, z in PM], 30, m).data for m in ((pla, cob, oro) if n == 0 else (oro, oro, pla) if n == 1 else (oro, oro, oro))]
    fi = [torno([(.0005, -.009), (.052, -.009), (.055, -.006), (.055, .006), (.052, .009), (.0005, .009)], 48, [liso('f' + c, c, .42), liso('fb', '#f3eee2', .45)], None, lambda f: 1 if (math.atan2(f.center.y, f.center.x) / PI * 4) % 1 < .34 and f.center.xy.length > .03 else 0).data for c in ('#b3202c', '#15171b', '#1c7a4d')]
    for o in list(bpy.data.objects):
        if o.name[:1] == 't' and o.parent is None and o.name != 'tapa': bpy.data.objects.remove(o)
    ix, iy = W / 2 - E - .06, D / 2 - E - .055; alto = (.05, .09, .15)[n]; caja((0, 0, H * .36), (W - 2 * E - .02, D - 2 * E - .02, H * .62), osc if n == 0 else oro, raiz, 0)
    for i in range((330, 420, 460)[n]):
        x, y = rg.uniform(-ix, ix), rg.uniform(-iy, iy); u = 1 - max(abs(x) / ix, abs(y) / iy) ** 2; z = H * .67 + .012 + u * alto + rg.uniform(-.012, .03); f = n > 0 and rg.random() < .1; me_ = fi[rg.integers(3)] if f else base[rg.integers(3)]; o = bpy.data.objects.new('m', me_); bpy.context.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = Euler((rg.normal(0, .42), rg.normal(0, .42), rg.uniform(0, 6)))
    if n == 0:  # unos billetes entre las monedas
        for x, y, g in ((-.2, .02, .3), (.22, .05, -.4)): q = caja((0, 0, 0), (.2, .1, .035), liso('b', '#8fae86', .7), raiz, .003); q.location = (x, y, H * .67 + .085); q.rotation_euler = (.25, .1, g); q = caja((0, 0, 0), (.045, .104, .039), liso('b2', '#efe6d0', .7), raiz, .002); q.location = (x, y, H * .67 + .085); q.rotation_euler = (.25, .1, g)
    if n == 2:  # lingotes y piedras
        for x, y, g, z in ((-.24, .03, .35, .19), (-.12, .08, .2, .235), (.25, .06, -.45, .19)): q = malla('g', [((.5 if a else -.5) * (.23 - .03 * c), (.5 if b else -.5) * (.1 - .025 * c), c * .06) for a in (0, 1) for b in (0, 1) for c in (0, 1)], C6, oro, raiz, .008); q.location = (x, y, H * .67 + z - .03); q.rotation_euler = (.3, .08, g)
        for x, y, z, c in ((.06, -.08, .15, '#e0193c'), (.16, -.12, .12, '#13b06a'), (-.03, -.15, .105, '#2a6fe0'), (-.3, -.13, .1, '#e0193c')): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=.042, location=(x, y, H * .67 + z)); q = bpy.context.object; q.data.materials.append(liso('j' + c, c, .03, 0, .5))
    # luz de estudio
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.32, .36, .42, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    def area(p, a, e, t, c): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = t; l.color = c; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(a) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
    area((-2.1, -2.2, 2.6), (0, 0, .3), 105, 1.5, (1, .87, .7)); area((2.6, -.8, 1.5), (0, 0, .35), 46, 1.2, (.72, .84, 1)); area((.6, 2.3, 2.1), (0, 0, .5), 90, 1.1, (1, .82, .56)); area((0, -3, .5), (0, 0, .3), 15, 2.4, (1, .95, .88))
    lu = bpy.data.lights.new('d', 'POINT'); lu.color = (1, .74, .34) if n else (1, .86, .66); lu.shadow_soft_size = .12; lo = bpy.data.objects.new('d', lu); bpy.context.collection.objects.link(lo); lo.location = (0, -.02, H + .16)
    pi = caja((0, 0, -.01), (8, 8, .02), liso('piso', '#404040', .9), None, 0); pi.is_shadow_catcher = True
    ca = bpy.data.cameras.new('c'); ca.lens = 93; co = bpy.data.objects.new('c', ca); bpy.context.collection.objects.link(co); s.camera = co; co.location = (-1.25, -3.75, 1.95); co.rotation_euler = (Vector((0, .03, .455)) - co.location).to_track_quat('-Z', 'Y').to_euler(); ca.shift_y = 0
    for i, a in enumerate(ANG):
        if PRU and i not in (0, 4, 9): continue
        tapa.rotation_euler = (-math.radians(a), 0, 0); lu.energy = (3.2, 5, 7)[n] * min(1, a / 60); s.render.filepath = os.path.abspath(f'{SAL}/k{n}-{i}.png'); bpy.ops.render.render(write_still=True)
    print('COFRE', n, flush=True)
for n in SOLO: cofre(n)
