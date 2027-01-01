"""Los objetos de Premios y Metas: siete regalos, diez medallas de rango, cuatro copas y la moneda de plata.
recursos/v/Scripts/python herramientas/premios.py SALIDA [clave,clave|-] [prueba]   claves: r1..r7 m1..m10 t0..t3 p"""
import os, sys
_A = sys.argv[:]; sys.argv = [_A[0], _A[1]]
exec(open('herramientas/cofres.py', encoding='utf-8').read().split('\nfor n in SOLO')[0])
TO = [f'r{i}' for i in range(1, 8)] + [f'm{i}' for i in range(1, 11)] + [f't{i}' for i in range(4)] + ['p']
Q = _A[2].split(',') if len(_A) > 2 and _A[2] != '-' else TO; PRU = len(_A) > 3; FU = lambda t: 'C:/Windows/Fonts/' + ('timesbd.ttf' if t.isdigit() else 'georgiab.ttf'); BI = os.path.abspath('recursos/billete.png')
def une(o, m, pa=None): o.data.materials.clear(); o.data.materials.append(m); o.parent = pa; return o
def texto(t, m, al, gr, pa=None, z=0, y=0):
    c = bpy.data.curves.new('tx', 'FONT'); c.body = t; c.size = al; c.extrude = gr; c.bevel_depth = gr * .35; c.bevel_resolution = 2; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.resolution_u = 8
    c.font = bpy.data.fonts.load(FU(t), check_existing=True)
    o = bpy.data.objects.new('tx', c); bpy.context.collection.objects.link(o); c.materials.append(m); o.location = (0, y, z); o.parent = pa; return o
def esf(p, r, m, pa=None, s=(1, 1, 1), su=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=su, radius=r, location=p); o = bpy.context.object; o.scale = s; [setattr(f, 'use_smooth', su > 2) for f in o.data.polygons]; return une(o, m, pa)
def toro(R, r, m, pa=None, p=(0, 0, 0), g=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=72, minor_segments=16, location=p, rotation=g); o = bpy.context.object; [setattr(f, 'use_smooth', True) for f in o.data.polygons]; return une(o, m, pa)
def vacio(p=(0, 0, 0), g=(0, 0, 0)): o = bpy.data.objects.new('v', None); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = g; return o
def moneda(m, R=.16, h=.026, pa=None, letra='M', lados=1):
    """De canto fino, orla de perlas y la M del casino en relieve"""
    v = vacio(); v.parent = pa; g = h * .28
    torno([(.0005, -h / 2 + g), (R * .86, -h / 2 + g), (R * .9, -h / 2), (R * .975, -h / 2), (R, -h / 2 + .003), (R, h / 2 - .003), (R * .975, h / 2), (R * .9, h / 2), (R * .86, h / 2 - g), (.0005, h / 2 - g)], 72, m, v)
    for i in range(36): a = i / 36 * 2 * PI; esf((math.cos(a) * R * .79, math.sin(a) * R * .79, h / 2 - g), R * .034, m, v, su=2)
    toro(R * .68, R * .012, m, v, (0, 0, h / 2 - g)); texto(letra, m, R * 1.02, h * .16, v, h / 2 - g, -R * .03)
    for s in (-1, 1): [esf((s * R * .47, y * R, h / 2 - g), R * .035, m, v, su=2) for y in (-.16, 0, .16)]
    return v
def copia(v, p, g, pa=None):
    """Copia ligada de un grupo de piezas"""
    n = vacio(p, g); n.parent = pa
    for o in v.children: q = o.copy(); bpy.context.collection.objects.link(q); q.parent = n; q.matrix_parent_inverse = Matrix()
    return n
def papel(n):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .78; co = t.nodes.new('ShaderNodeTexCoord'); im = t.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(BI, check_existing=True); t.links.new(co.outputs['Generated'], im.inputs[0]); t.links.new(im.outputs[0], b.inputs['Base Color']); return m
def canto():
    """El filo de un fajo: cientos de hojas"""
    m = bpy.data.materials.new('canto'); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .85; co = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.2, 1.2, 46); no = t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1; no.inputs['Detail'].default_value = 2; r = t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .34; r.color_ramp.elements[0].color = (*lin('#6f8a68'), 1); r.color_ramp.elements[1].position = .62; r.color_ramp.elements[1].color = (*lin('#e9ebd8'), 1)
    for a, c in ((co.outputs['Generated'], mp.inputs[0]), (mp.outputs[0], no.inputs[0]), (no.outputs[0], r.inputs[0]), (r.outputs[0], b.inputs['Base Color'])): t.links.new(a, c)
    return m
class Fajo:
    def __init__(s): s.p, s.c, s.b = papel('papel'), canto(), liso('banda', '#e9dcc0', .7); s.r = liso('raya', '#8f1d2c', .6)
    def __call__(s, p, g=(0, 0, 0), h=.085, pa=None, L=.46, A=.2):
        v = vacio(p, g); v.parent = pa; caja((0, 0, h / 2), (L, A, h), s.c, v, .004); caja((0, 0, h + .0006), (L - .004, A - .004, .0016), s.p, v, 0)
        caja((0, 0, h / 2), (.085, A + .006, h + .007), s.b, v, .003); [caja((x, 0, h / 2), (.007, A + .0075, h + .0085), s.r, v, 0) for x in (-.028, .028)]; return v
def ficha(c):
    m = [liso('f' + c, c, .4), liso('fb', '#f3eee2', .42)]; v = vacio(); R, h = .15, .03
    torno([(.0005, -h / 2), (R - .004, -h / 2), (R, -h / 2 + .004), (R, h / 2 - .004), (R - .004, h / 2), (.0005, h / 2)], 96, m, v, lambda f: 1 if (math.atan2(f.center.y, f.center.x) / PI * 4) % 1 < .32 and f.center.xy.length > .03 else 0)
    torno([(.0005, 0), (.1, 0), (.1, .0012), (.0005, .0012)], 64, m[1], v).location.z = h / 2; torno([(.0005, 0), (.088, 0), (.088, .0012), (.0005, .0012)], 64, m[0], v).location.z = h / 2 + .0012; texto('M', m[1], .1, .0012, v, h / 2 + .003); return v
def pila(v, x, y, n, rg, h=.027, des=.007, pa=None):
    for i in range(n): copia(v, (x + rg.uniform(-des, des), y + rg.uniform(-des, des), h * (i + .5)), (0, 0, rg.uniform(0, 6)), pa)
def lingote(m, p, g=0, pa=None):
    L, A, H_ = .44, .17, .105; o = malla('li', [((.5 if a else -.5) * (L - .07 * c), (.5 if b else -.5) * (A - .06 * c), c * H_) for a in (0, 1) for b in (0, 1) for c in (0, 1)], C6, m, pa, .011); v = vacio(p, (0, 0, g)); v.parent = pa; o.parent = v; texto('M', m, .075, .003, v, H_ + .0005); caja((0, 0, H_), (.26, .0035, .003), m, v, 0).location = (0, 0, 0); return v
def luces(f=1, me=False):
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; t = w.node_tree; bg = t.nodes['Background']; bg.inputs[0].default_value = (.34, .37, .42, 1); bg.inputs[1].default_value = .6
    if me:  # el metal necesita algo oscuro que reflejar: un estudio a franjas
        co, sp, ra = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeSeparateXYZ'), t.nodes.new('ShaderNodeValToRGB'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; e = ra.color_ramp.elements; e[0].color = (.012, .012, .016, 1); e[1].color = (.5, .54, .6, 1)
        for p, c in ((.36, .02), (.47, .16), (.5, .9), (.54, .1), (.66, .05), (.78, 1.1), (.86, .3)): q = e.new(p); q.color = (c, c * .96, c * .9, 1)
        t.links.new(co.outputs['Generated'], sp.inputs[0]); t.links.new(sp.outputs[2], mr.inputs[0]); t.links.new(mr.outputs[0], ra.inputs[0]); t.links.new(ra.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .8
    def area(p, a, e, t, c): l = bpy.data.lights.new('l', 'AREA'); l.energy = e * f; l.size = t; l.color = c; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(a) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    area((-2, -1.9, 2.7), (0, 0, .2), 92, 1.5, (1, .9, .76)); area((2.5, -.7, 1.5), (0, 0, .2), 40, 1.2, (.74, .85, 1)); area((.5, 2.3, 1.9), (0, 0, .3), 84, 1.1, (1, .86, .62)); area((0, -3, .5), (0, 0, .2), 14, 2.4, (1, .95, .88))
def camara(p, a, l):
    c = bpy.data.cameras.new('c'); c.lens = l; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o; o.location = p; o.rotation_euler = (Vector(a) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
ORO, PLA, BRO = ('#ffc548', .2, .02), ('#dfe3e8', .2, .02), ('#c67a45', .28, .03)
def regalo(n):
    rg = np.random.default_rng(40 + n); oro, pla = metal('oro', *ORO), metal('pla', *PLA); mo, mp = moneda(oro), moneda(pla); mo.location = mp.location = (0, 0, -50); F = Fajo(); fi = [ficha(c) for c in ('#b3202c', '#15171b', '#1c7a4d')]; [setattr(f, 'location', (0, 9, -50)) for f in fi]
    def suelta(L):
        for i, (x, y, z, a, b) in enumerate(L): copia((mo, mp)[i % 3 == 2], (x, y, z), (a, b, rg.uniform(-.5, .5)))
    if n == 1: suelta([(-.17, .05, .013, 0, 0), (.15, .1, .013, 0, 0), (.01, -.16, .013, 0, 0), (-.02, .06, .052, .18, -.16), (.24, -.12, .045, -.1, .42)])
    if n == 2: pila(mo, -.17, .08, 6, rg); pila(mp, .17, .1, 4, rg); pila(mo, .02, -.2, 2, rg); suelta([(.3, -.17, .07, .1, .75)])
    if n == 3: F((0, .04, 0), (0, 0, .28)); suelta([(-.24, -.2, .013, 0, 0), (-.06, -.25, .013, 0, 0), (-.15, -.2, .045, .12, .1)])
    if n == 4: F((-.03, .1, 0), (0, 0, .1)); F((.02, .07, .088), (0, 0, .42)); pila(mo, -.28, -.17, 4, rg); pila(mp, .05, -.24, 2, rg); suelta([(.28, -.2, .013, 0, 0)])
    if n == 5:
        for x, y, z, g in ((-.13, .16, 0, .05), (.15, .0, 0, .1), (-.02, .1, .088, .32), (.03, .1, .176, -.12)): F((x, y, z), (0, 0, g))
        pila(mo, -.31, -.13, 7, rg); pila(fi[0], .02, -.25, 4, rg, .03); pila(mp, .3, -.24, 3, rg)
    if n == 6:  # maletín de piel abierto, con fajos
        pi, fo = tela('piel', 'leather_red_02', '#6d3b1e', 2.6, .8, bri=1.5, gris=1.5), tela('forro', 'velour_velvet', '#1d4a38', 2, bri=1.6, gris=1.3); W_, D_, H_ = .98, .6, .17; b = vacio((0, .02, 0), (0, 0, .2)); t = vacio((0, D_ / 2, H_), (-math.radians(74), 0, 0)); t.parent = b
        for p_, al, z0 in ((b, H_, 0), (t, .1, 0)):
            y0 = 0 if p_ is b else -D_ / 2; s_ = 1 if p_ is b else 1; fz = .012 if p_ is b else al - .012
            caja((0, y0, fz), (W_, D_, .024), pi, p_, .01); caja((0, y0, fz + (.014 if p_ is b else -.014)), (W_ - .05, D_ - .05, .006), fo, p_, 0)
            for y in (-D_ / 2 + .012, D_ / 2 - .012): caja((0, y0 + y, al / 2), (W_, .024, al), pi, p_, .01)
            for x in (-W_ / 2 + .012, W_ / 2 - .012): caja((x, y0, al / 2), (.024, D_, al), pi, p_, .01)
            for x in (-1, 1):
                for y in (-1, 1): esf((x * (W_ / 2 - .012), y0 + y * (D_ / 2 - .012), .016 if p_ is b else al - .016), .034, oro, p_)
        for x in (-.28, .28): caja((x, -D_ / 2 - .006, H_ - .045), (.09, .016, .06), oro, b, .005)
        a = toro(.085, .013, pi, b, (0, -D_ / 2 - .03, H_ * .5), (PI / 2, 0, 0)); a.scale = (1.25, .6, 1)
        for i, x in enumerate((-.315, -.105, .105, .315)):
            for y in (-.135, .125): F((x, y, .03), (0, 0, PI / 2), .09, b, .25, .195)
            F((x, rg.uniform(-.06, .07), .122), (0, 0, PI / 2 + rg.uniform(-.14, .14)), .07, b, .25, .195)
    if n == 7:  # lingotes, fajos, fichas y monedas
        for i, (x, y, z) in enumerate(((-.21, .18, 0), (-.0, .18, 0), (.21, .18, 0), (-.105, .18, .107), (.105, .18, .107), (0, .18, .214))): lingote(oro, (x, y, z), PI / 2)
        F((-.38, -.12, 0), (0, 0, .5)); F((-.36, -.1, .088), (0, 0, .2)); pila(fi[1], .36, -.1, 7, rg, .03); pila(fi[0], .16, -.25, 5, rg, .03); pila(mo, -.08, -.24, 4, rg); suelta([(-.13, -.39, .013, 0, 0), (.05, -.42, .013, 0, 0), (.37, -.33, .013, 0, 0), (-.27, -.33, .05, .2, .5)])
    luces(); k = (.74, .8, .78, .84, .92, 1.16, 1.14)[n - 1]; z = (.03, .06, .05, .09, .13, .25, .15)[n - 1]; d = Vector((-.5, -2.6, 1.55)).normalized() * 3.9 * k; camara(d + Vector((0, 0, z)), (0, -.02, z), 105)
def medalla(n):
    """La forma crece con el rango: disco, flor, sol y, al final, sol doble con esmalte y piedras"""
    g = 0 if n < 4 else 1 if n < 7 else 2; me = metal('me', *(BRO, PLA, ORO)[g]); ot = metal('ot', *(ORO if g < 2 else PLA)); es = liso('es', ('#6b1020', '#0c2f63', '#06452d')[g] if n < 10 else '#0a2f5e', .22); es.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .16; v = vacio((0, 0, 0), (PI / 2, 0, 0)); R = .5; lob = (0, 0, 12, 8, 12, 16, 16, 20, 24, 24)[n - 1]; am = (0, 0, .035, .05, .06, .075, .12, .13, .14, .17)[n - 1]
    def placa(R, z0, z1, k, a, m, pico=False, gi=0):
        N = 288; P = []
        for i in range(N): t = i / N * 2 * PI; u = (abs(((t * k / (2 * PI)) % 1) * 2 - 1) if pico else abs(math.sin(t * k / 2)) ** .7) if k else 0; q = R * (1 - a * (1 - u)); P.append((q * math.cos(t + gi), q * math.sin(t + gi)))
        V = [(x * s, y * s, z) for z, s in ((z0, 1), (z1 - .012, 1), (z1, .975)) for x, y in P] + [(0, 0, z1 + (.012 if pico else 0)), (0, 0, z0)]; F = [(r * N + i, r * N + (i + 1) % N, (r + 1) * N + (i + 1) % N, (r + 1) * N + i) for r in (0, 1) for i in range(N)] + [(2 * N + i, 2 * N + (i + 1) % N, 3 * N) for i in range(N)] + [((i + 1) % N, i, 3 * N + 1) for i in range(N)]; return malla('pl', V, F, m, v, 0, not pico)
    if n == 10: placa(.56, -.05, -.015, 24, .2, ot, True, PI / 24)
    placa(R if g < 2 else .54, -.03, .02, lob, am, me, g == 2); r = .4 if g < 2 else .37
    torno([(.0005, 0), (r, 0), (r, .02), (r - .012, .032), (r - .034, .032), (r - .046, .02), (.0005, .02)], 120, me, v).location.z = .018; torno([(.0005, 0), (r - .048, 0), (r - .048, .006), (.0005, .006)], 120, es, v).location.z = .036
    for i in range(44): a = i / 44 * 2 * PI; esf((math.cos(a) * (r - .023), math.sin(a) * (r - .023), .05), .0105, me, v, su=2)
    toro(r - .075, .005, ot if g else me, v, (0, 0, .044)); texto(str(n), ot if g == 0 else me, .4 if n < 10 else .34, .014, v, .05, .004)
    if n >= 5: # dos ramas de laurel
        for s in (-1, 1):
            for i in range(8): a = -PI / 2 + s * (.34 + i * .27); q = esf((math.cos(a) * (r - .118), math.sin(a) * (r - .118), .048), .03, me if g else ot, v, (1.15, .42, .3)); q.rotation_euler = (0, 0, a + s * (PI / 2 - .5))
    if n in (9, 10): [esf((math.cos(a) * .452, math.sin(a) * .452, .03), .026, liso('pi', '#c01030' if i % 2 else '#0fa868', .04, 0, .45), v, (1, 1, .7), 2) for i, a in enumerate(x * PI / 4 + PI / 8 for x in range(8))]
    v.rotation_euler = (PI / 2 - .1, 0, .1); luces(1.5, True); camara((-.42, -4.6, .62), (0, 0, 0), 134)
def copa(n):
    me = metal('me', *(BRO, PLA, ORO, ORO)[n]); ot = metal('ot', *(ORO, ORO, PLA, PLA)[n]); ba = tela('base', 'black_walnut_veneer_01', '#3a2012', 2.4, .5, bri=1.5) if n < 2 else liso('base', '#0d0f12', .1); es = liso('es', '#0e5a3d' if n < 3 else '#0d3b78', .14); b = vacio()
    caja((0, 0, .06), (.42, .42, .12), ba, b, .014); caja((0, 0, .135), (.35, .35, .03), me, b, .008); caja((0, -.212, .062), (.24, .008, .066), me, b, .003); texto('MIRADOR', ba, .042, .0015, b, 0).location = (0, -.2168, .062); b.children[-1].rotation_euler = (PI / 2, 0, 0)
    P = [(.0005, .15), (.135, .15), (.14, .165), (.12, .18), (.06, .205), (.034, .245), (.03, .285), (.05, .31), (.055, .33), (.036, .352), (.05, .385), (.12, .425), (.185, .5), (.215, .6), (.226, .72), (.238, .765), (.25, .775), (.25, .79), (.236, .79), (.222, .77), (.206, .68), (.17, .54), (.0005, .5)]; torno(P, 96, me, b); toro(.223, .011, ot, b, (0, 0, .7)); toro(.052, .011, ot, b, (0, 0, .322))
    for s in (-1, 1):  # asas
        c = bpy.data.curves.new('a', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .017; c.bevel_resolution = 6; c.resolution_u = 24; z = c.splines.new('BEZIER'); z.bezier_points.add(3)
        for p_, (x, zz) in zip(z.bezier_points, ((.216, .715), (.345, .715), (.3, .55), (.15, .475))): p_.co = (s * x, 0, zz); p_.handle_left_type = p_.handle_right_type = 'AUTO'
        c.materials.append(me); o = bpy.data.objects.new('a', c); bpy.context.collection.objects.link(o); o.parent = b
    v = vacio((0, -.226, .585), (PI / 2 - .2, 0, 0)); v.parent = b; torno([(.0005, 0), (.085, 0), (.085, .012), (.074, .018), (.0005, .018)], 72, ot, v); torno([(.0005, 0), (.07, 0), (.07, .004), (.0005, .004)], 72, es, v).location.z = .017; texto('M', ot, .088, .004, v, .023, -.003)
    if n == 3: [esf((math.cos(a) * .236, math.sin(a) * .236, .737), .019, liso('g', '#c01030' if i % 2 else '#eaf6ff', .03, 0, .5), b, su=2) for i, a in enumerate(x * PI / 8 for x in range(16))]
    luces(1.25, True); camara((-.95, -4.1, 1.5), (0, 0, .385), 118)
def plata():
    v = moneda(metal('pla', '#e3e7ec', .2, .03), .5, .075); v.rotation_euler = (PI / 2 - .1, 0, .14); luces(1.4, True); camara((-.35, -4.4, .5), (0, 0, 0), 138)
for k in Q:
    s = limpia(); s.cycles.samples = 40 if PRU else 130; s.render.resolution_x = s.render.resolution_y = 300 if PRU else 560
    plata() if k == 'p' else (regalo if k[0] == 'r' else medalla if k[0] == 'm' else copa)(int(k[1:]))
    if k[0] in 'r': pi = caja((0, 0, -.01), (8, 8, .02), liso('piso', '#404040', .9), None, 0); pi.is_shadow_catcher = True
    s.render.filepath = os.path.abspath(f'{SAL}/{k}.png'); bpy.ops.render.render(write_still=True); print('HECHO', k, flush=True)
