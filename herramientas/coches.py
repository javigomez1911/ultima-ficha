# Nueve carros: cuatro del autolavado y cinco que sólo se venden, por superficies implícitas (diseños propios, sin marcas). recursos/v/Scripts/python herramientas/coches.py TIPO SALIDA.glb
# El coche mira a +x, y es la altura desde el piso y z el costado. Se calcula medio coche y se refleja.
import sys, json, numpy as np, bpy, bmesh
from skimage.measure import marching_cubes
from scipy.interpolate import PchipInterpolator as Pc
T = sys.argv[1]; h = .0095; LIGERO = len(sys.argv) > 3 # con un tercer dato sale el modelo para manejar: menos caras y sin cortes para la tierra
BASE = {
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
 'troca': dict(L=2.72, W=.985, bot=.56, wx=(1.74, -1.66), R=.485, nz=6, ny=6.5, px=18, tum=.18, wc=.88, cur=.09, cre=1.06,
   belt=[(-2.75, 1.38), (-1.2, 1.38), (-.6, 1.365), (.6, 1.35), (1.2, 1.35), (1.9, 1.335), (2.4, 1.30), (2.75, 1.24)], plan=[(-2.75, .96), (-2.0, 1), (.6, 1), (1.8, .995), (2.4, .95), (2.75, .88)],
   cab=[(1.24, 1.24), (.66, 1.95), (.2, 2.015), (-.86, 1.995), (-1.10, 1.24)], lad=[[(.98, 1.41), (.60, 1.865), (.12, 1.92), (.11, 1.41)], [(.01, 1.41), (.02, 1.92), (-.76, 1.905), (-.90, 1.41)]], par=(1.43, 1.88, .78, .66), tra=(1.50, 1.87, .70, .62),
   faro=[[(.62, 1.02), (.62, 1.18), (1.0, 1.20), (1.0, 1.00)]], fx=.34, rojo=[[(.82, .94), (.82, 1.30), (1.0, 1.30), (1.0, .94)]], rx=.13, neg=[[(-.1, .86), (-.1, 1.20), (.58, 1.20), (.58, .86)], [(-.1, .62), (-.1, .76), (.80, .76), (.80, .62)]], atr=[[(-.1, .62), (-.1, .77), (.9, .77), (.9, .62)]], caja=(-2.58, -1.24, .65, .92), mold=1),
 'muscle': dict(L=2.42, W=.965, bot=.20, wx=(1.45, -1.38), R=.36, nz=4.6, ny=4.6, px=13, tum=.42, wc=.79, cur=.15, cre=.72,
   belt=[(-2.45, .93), (-2.0, .985), (-1.4, .995), (-.6, .945), (.2, .93), (1.0, .925), (1.6, .905), (2.1, .87), (2.45, .81)], plan=[(-2.45, .88), (-1.9, .97), (-1.3, 1), (-.3, .965), (.6, .97), (1.5, .99), (2.1, .95), (2.45, .86)],
   cab=[(.66, .86), (.02, 1.315), (-.36, 1.36), (-.86, 1.32), (-2.02, .95)], lad=[[(.34, .985), (-.02, 1.26), (-.38, 1.30), (-.80, 1.262), (-1.22, 1.08), (-1.04, 1.0)]], par=(1.005, 1.262, .70, .56), tra=(1.03, 1.25, .60, .50),
   faro=[[(.62, .60), (.62, .745), (.96, .755), (.96, .60)]], fx=.30, rojo=[[(.24, .70), (.24, .835), (.94, .845), (.94, .70)]], rx=.24, neg=[[(-.1, .55), (-.1, .78), (1.0, .79), (1.0, .56)], [(-.1, .27), (-.1, .39), (.72, .39), (.76, .27)]], atr=[[(-.1, .66), (-.1, .87), (1.0, .88), (1.0, .66)], [(-.1, .24), (-.1, .38), (.68, .38), (.68, .24)]]),
 'suv': dict(L=2.36, W=.965, bot=.44, wx=(1.42, -1.40), R=.445, nz=8, ny=9, px=24, tum=.10, wc=.905, cur=.04, cre=.96,
   belt=[(-2.4, 1.24), (-1.0, 1.24), (.6, 1.225), (1.2, 1.215), (1.9, 1.20), (2.4, 1.17)], plan=[(-2.4, .985), (-1.5, 1), (.8, 1), (1.8, .985), (2.4, .94)],
   cab=[(1.10, 1.12), (.80, 1.86), (.52, 1.935), (-1.98, 1.925), (-2.27, 1.86), (-2.33, 1.12)], lad=[[(.92, 1.28), (.71, 1.79), (.02, 1.815), (.02, 1.28)], [(-.08, 1.28), (-.08, 1.815), (-1.00, 1.815), (-1.00, 1.28)], [(-1.10, 1.28), (-1.10, 1.815), (-2.03, 1.80), (-2.06, 1.28)]], par=(1.30, 1.79, .80, .75), tra=(1.32, 1.78, .72, .69),
   faro=[[(.60, .86), (.60, 1.08), (.88, 1.08), (.88, .86)]], fx=.26, rojo=[[(.76, .72), (.76, .98), (.93, .98), (.93, .72)]], rx=.12, neg=[[(-.1, .82), (-.1, 1.12), (.94, 1.12), (.94, .82)], [(-.1, .52), (-.1, .66), (.84, .66), (.84, .52)]], atr=[[(-.1, .50), (-.1, .64), (.9, .64), (.9, .50)]], mold=1),
 'lujo': dict(L=2.72, W=.975, bot=.20, wx=(1.68, -1.56), R=.385, nz=5, ny=4.8, px=15, tum=.30, wc=.84, cur=.13, cre=.82,
   belt=[(-2.75, .96), (-2.3, 1.035), (-1.6, 1.055), (-.6, 1.04), (.5, 1.03), (1.3, 1.015), (2.1, .985), (2.5, .945), (2.75, .90)], plan=[(-2.75, .82), (-2.1, .95), (-.8, 1), (1.0, 1), (1.9, .975), (2.45, .91), (2.75, .82)],
   cab=[(1.24, .94), (.46, 1.475), (.0, 1.525), (-1.05, 1.50), (-1.50, 1.42), (-2.10, 1.03)], lad=[[(.93, 1.075), (.41, 1.42), (-.12, 1.46), (-.13, 1.075)], [(-.23, 1.075), (-.22, 1.46), (-1.02, 1.435), (-1.42, 1.30), (-1.66, 1.09)]], par=(1.10, 1.425, .74, .60), tra=(1.12, 1.42, .66, .56),
   faro=[[(.50, .735), (.50, .845), (.98, .875), (.98, .765)]], fx=.44, rojo=[[(-.1, .845), (-.1, .885), (.97, .90), (.97, .83)]], rx=.32, neg=[[(-.1, .40), (-.1, .89), (.37, .89), (.37, .40)], [(.46, .30), (.46, .42), (.88, .42), (.84, .30)]], atr=[[(-.1, .24), (-.1, .37), (.74, .37), (.74, .24)]]),
 'super': dict(L=2.30, W=.99, bot=.115, wx=(1.40, -1.28), R=.36, nz=3.4, ny=3.2, px=7, tum=.62, wc=.72, cur=.24, cre=.50,
   belt=[(-2.32, .80), (-2.0, .87), (-1.3, .90), (-.7, .83), (-.1, .74), (.6, .68), (1.1, .66), (1.40, .655), (1.8, .55), (2.1, .44), (2.32, .35)], plan=[(-2.32, .92), (-1.8, 1.0), (-1.2, 1.02), (-.4, .93), (.4, .93), (1.3, 1.0), (1.85, .93), (2.32, .70)],
   cab=[(1.42, .54), (.34, 1.02), (-.04, 1.09), (-.46, 1.075), (-1.95, .80)], lad=[[(.80, .775), (.28, .985), (-.08, 1.03), (-.42, 1.01), (-.86, .885), (-.60, .81)]], par=(.72, 1.02, .60, .42), tra=(.93, 1.02, .40, .34),
   faro=[[(.42, .395), (.48, .435), (.95, .575), (.98, .525)]], fx=.86, rojo=[[(-.1, .655), (-.1, .685), (1.0, .705), (1.0, .655)]], rx=.26, neg=[[(-.1, .15), (-.1, .26), (.24, .26), (.22, .15)], [(.32, .16), (.40, .345), (.88, .37), (.90, .18)]], atr=[[(-.1, .15), (-.1, .36), (.74, .36), (.82, .15)], [(-.1, .44), (-.1, .61), (.84, .62), (.84, .44)]], toma=[(-.50, .36), (-.90, .76), (-.70, .76), (-.28, .52)], aler=1, hom=1, pmx=.95, tmn=-1.85),
}
# Los del catálogo grande salen de un molde estirado, con otra cara y otra cola (herramientas/autos.json, que escribe herramientas/autos.mjs)
def oct_(z, y, r): return [(z + r * np.cos(a), ('m', y, r * np.sin(a))) for a in np.arange(12) * np.pi / 6]
FAROS = {'c1': [[(.44, .66), (.44, .76), (.99, .95), (.99, .80)]], 'c2': [[(.62, .52), (.62, .84), (.92, .84), (.92, .52)]], 'c3': [oct_(.74, .68, .118)], 'c4': [oct_(.80, .70, .088), oct_(.57, .66, .074)], 'c5': [[(-.1, .80), (-.1, .87), (1.05, .93), (1.05, .83)]], 'c6': [[(.80, .28), (.80, .92), (.96, .94), (.96, .30)]],
 'c7': [[(.40, .58), (.99, .97), (.99, .72), (.72, .60)]], 'c8': [[(.46, .80), (.46, .86), (.99, .96), (.99, .87)], [(.52, .64), (.52, .70), (.99, .78), (.99, .69)]], 'c9': [[(.50, .82), (.50, .90), (.99, .97), (.99, .88)], [(.86, .45), (.86, .86), (.97, .88), (.97, .48)]], 'c10': [[(.42, .60), (.42, .68), (.99, .97), (.99, .86)], [(.66, .50), (.62, .60), (.99, .68), (.99, .58)]]}
BOCAS = {'n1': [[(-.1, .50), (-.1, .84), (.42, .84), (.38, .50)], [(-.1, .10), (-.1, .32), (.66, .32), (.70, .10)]], 'n2': [[(-.1, .28), (-.1, .93), (.35, .93), (.35, .28)], [(.46, .10), (.46, .26), (.88, .26), (.84, .10)]], 'n3': [[(-.1, .22), (-.1, .74), (.34, .74), (.50, .48), (.36, .22)], [(.60, .12), (.60, .36), (.88, .40), (.88, .14)]], 'n4': [[(.04, .36), (.04, .90), (.27, .92), (.27, .34)], [(-.1, .08), (-.1, .24), (.62, .24), (.68, .08)]], 'n5': [[(-.1, .06), (-.1, .34), (.24, .34), (.22, .06)], [(.34, .08), (.42, .58), (.90, .64), (.92, .12)]], 'n6': [[(-.1, .10), (-.1, .52), (.52, .56), (.88, .44), (.90, .12)]],
 'n7': [[(-.1, .50), (-.1, .90), (1.05, .92), (1.05, .52)], [(-.1, .10), (-.1, .28), (.74, .28), (.78, .10)]], 'n8': [[(-.1, .08), (-.1, .22), (.74, .24), (.80, .10)]], 'n9': [[(-.1, .24), (-.1, .92), (.09, .90), (.19, .74), (.20, .24)], [(.36, .10), (.40, .46), (.88, .52), (.90, .14)]], 'n10': [[(-.1, a), (-.1, a + .11), (.54, a + .11), (.54, a)] for a in (.44, .60, .76)] + [[(-.1, .10), (-.1, .28), (.76, .28), (.76, .10)]]}
COLAS = {'r1': [[(-.1, .76), (-.1, .83), (1.05, .87), (1.05, .74)]], 'r2': [[(.80, .38), (.80, .88), (.97, .88), (.97, .38)]], 'r3': [[(.52, .58), (.52, .82), (.95, .82), (.95, .58)]], 'r4': [oct_(.72, .74, .098)], 'r5': [oct_(.80, .74, .080), oct_(.58, .74, .080)], 'r6': [[(.10, .82), (.10, .87), (1.05, .90), (1.05, .83)], [(.10, .68), (.10, .73), (1.05, .76), (1.05, .69)]], 'r7': [[(.44, .80), (.44, .88), (1.05, .90), (1.05, .80)], [(.86, .54), (.86, .84), (1.05, .84), (1.05, .54)]], 'r8': [[(.42, .80), (1.05, .92), (1.05, .64), (.76, .66)]], 'r9': [[(a, .60), (a, .86), (a + .13, .86), (a + .13, .60)] for a in (.42, .60, .78)]}
ATRAS = {'a1': [[(-.1, .04), (-.1, .32), (.62, .32), (.72, .04)]], 'a2': [[(-.1, .02), (-.1, .34), (.72, .34), (.84, .02)], [(-.1, .44), (-.1, .66), (.78, .67), (.78, .44)]], 'a3': [[(-.1, .06), (-.1, .22), (.80, .22), (.80, .06)]]}
if T in BASE: C = BASE[T]
else:
    q = json.load(open('herramientas/autos.json', encoding='utf-8'))[T]; f = q['f']; C = dict(BASE[q['m']]); s_, sy, c_, d_, h_ = (f.get(k, v) for k, v in (('s', 1), ('y', 1), ('c', 1), ('d', 0), ('h', 0))); yb = q['yb']; mx = lambda x: s_ * x + h_ * np.exp(-((x + .4) / 1.25) ** 2); my = lambda y: (y * sy if y <= yb else yb * sy + (y - yb) * c_) + d_; P2 = lambda l: [(float(mx(a)), float(my(b))) for a, b in l]
    for k in ('aler', 'pmx', 'tmn'): C.pop(k, None)
    C['bot'] = my(C['bot']); C['cre'] = my(C['cre']); C['belt'] = [(a * s_, my(b)) for a, b in C['belt']]; C['plan'] = [(a * s_, b) for a, b in C['plan']]; C['cab'] = P2(C['cab']); C['lad'] = [P2(l) for l in C['lad']]; C['par'] = (my(C['par'][0]), my(C['par'][1])) + C['par'][2:]; C['tra'] = (my(C['tra'][0]), my(C['tra'][1])) + C['tra'][2:]
    if 'toma' in C: C['toma'] = P2(C['toma'])
    if 'caja' in C: a, b, z_, y_ = C['caja']; C['caja'] = (a * s_, float(mx(b)), z_, my(y_))
    if q['m'] in ('super', 'deportivo'): C['pmx'] = float(mx({'super': .95, 'deportivo': .9}[q['m']])); C['tmn'] = float(mx({'super': -1.85, 'deportivo': -1.9}[q['m']]))
    dw = f.get('w', 0); C['L'] *= s_; C['W'] += dw; C['wc'] += dw * .5; C['wx'] = tuple(a * s_ for a in C['wx']); C['R'] = f.get('r', C['R'])
    for k, v in (f.get('o') or {}).items():
        if v or k in ('tum',): C[k] = v
        else: C.pop(k, None)
    yf = lambda e: C['bot'] + e * (my(q['bf']) - C['bot']); yt = lambda e: C['bot'] + e * (my(q['bt']) - C['bot']); pon_ = lambda l, g: [[(z_ * (C['W'] / .955 if z_ > 0 else 1), g(e[1]) + e[2] * min(1, (g(1) - g(0)) / .55) if isinstance(e, tuple) else g(e)) for z_, e in p] for p in l]
    C['faro'] = pon_(FAROS[q['fr'][0]], yf); C['neg'] = pon_(BOCAS[q['fr'][1]], yf); C['rojo'] = pon_(COLAS[q['tr'][0]], yt); C['atr'] = pon_(ATRAS[q['tr'][1]], yt)
q_mold = T not in BASE and json.load(open('herramientas/autos.json', encoding='utf-8'))[T]['m'] == 'sedan'; L, W, R = C['L'], C['W'], C['R']; top_ = max(q[1] for q in C['cab']) + .08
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
if C.get('mold') or T == 'sedan' or T not in BASE and q_mold:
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
if LIGERO: M = {n: (V, {'cuerpo': 15000, 'vidrio': 2200, 'junta': 3000, 'faro': 900, 'rojo': 900, 'negro': 3200}[n], 9) for n, (V, _, _) in M.items()}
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
