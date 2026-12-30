# Piezas con cantos redondeados, para muebles. Las usan las casas y el casino. Antes de esto: claro(), TELA, ET, FX, sin, cos
class En:
    """Marco local de un mueble: su espalda en z = 0 y mira a +z. et: etiqueta con los niveles en que se ve"""
    def __init__(s, x, z, g=0., et=None, y=0.): s.n = (x, y, z, g); s.et = et
    def __enter__(s): global ET; s.v = FX[:], ET; FX[:] = s.n; ET = ET if s.et is None else s.et; return s
    def __exit__(s, *a): global ET; FX[:] = s.v[0]; ET = s.v[1]
def P_(x, y, z): ox, oy, oz, g = FX; c, s = cos(g), sin(g); return (ox + x * c + z * s, oy + y, oz - x * s + z * c)
def m_(V, F, U, mat, tin='#ffffff', N=None, suave=True):
    tin = claro(mat, tin); V = np.asarray(V, float); ox, oy, oz, g = FX; c, s = cos(g), sin(g); W = np.stack((ox + V[:, 0] * c + V[:, 2] * s, oy + V[:, 1], oz - V[:, 0] * s + V[:, 2] * c), 1)
    o = malla('h', W, F, U, mat, tin + ('@' + ET if ET else ''), suave)
    if N is not None and o is not None: N = np.asarray(N, float); o.data.normals_split_custom_set_from_vertices([(a * c + d * s, a * s - d * c, b) for a, b, d in N])
    return o
def rb(x0, y0, z0, x1, y1, z1, mat, tin='#ffffff', r=.012, seg=1, giro=False, corta=.45):
    """Caja con cantos redondeados"""
    lo = np.array((min(x0, x1), min(y0, y1), min(z0, z1)), float); hi = np.array((max(x0, x1), max(y0, y1), max(z0, z1)), float); r = min(r, (hi - lo).min() * .499); t = MAT.get(mat, {}).get('m', 1); ej = []
    for k in range(3):
        a = [r * (1 - math.tan(PI / 4 * (1 - i / seg))) for i in range(seg + 1)]; L = hi[k] - lo[k]; m = max(1, int((L - 2 * r) / corta)); ej.append(sorted({round(v, 6) for v in a + [L - v for v in a] + [r + (L - 2 * r) * i / m for i in range(m + 1)]}))
    V, F, U, N = [], [], [], []
    for e in range(3):
        a, b = [(2, 1), (0, 2), (0, 1)][e]; A, B = ej[a], ej[b]
        for sg in (0, 1):
            q0 = len(V)
            for j in B:
                for i in A:
                    p = np.zeros(3); p[e] = (hi - lo)[e] * sg; p[a] = i; p[b] = j; n = np.clip(p, r, hi - lo - r); d = p - n; L = np.linalg.norm(d); d = d / L if L > 1e-9 else np.eye(3)[e] * (sg * 2 - 1); v = lo + n + d * r if r else lo + p; V.append(v); N.append(d); u = (v[a] / t, v[b] / t); U.append(u[::-1] if giro else u)
            for j in range(len(B) - 1):
                for i in range(len(A) - 1): q = q0 + j * len(A) + i; f = (q, q + 1, q + len(A) + 1, q + len(A)); n = np.cross(V[f[1]] - V[f[0]], V[f[3]] - V[f[0]]); F.append(f if n[e] * (sg * 2 - 1) > 0 else f[::-1])
    return m_(V, F, U, mat, tin, N)
def cojin(x0, y0, z0, x1, y1, z1, mat='tela', tin=TELA, e=.42, n=18, m=10):
    """Cojín: caja muy redonda, sin costuras"""
    c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]; R = [abs(x1 - x0) / 2, abs(y1 - y0) / 2, abs(z1 - z0) / 2]; k = lambda v, q: math.copysign(abs(v) ** q, v); V, F, U = [], [], []; t = MAT.get(mat, {}).get('m', 1)
    for j in range(1, m): # los dos polos llevan un solo vértice: repetido dejaba una estrella negra al centro
        f = -PI / 2 + PI * j / m
        for i in range(n): a = 2 * PI * i / n; p = (c[0] + R[0] * k(cos(f), e) * k(cos(a), e), c[1] + R[1] * k(sin(f), .8), c[2] + R[2] * k(cos(f), e) * k(sin(a), e)); V.append(p); U.append((p[0] / t, (p[2] + p[1]) / t))
    for q in (.62, .3): # y dos aros más en cada cara, para que quede lisa
        for s_ in (1, -1):
            f = PI / 2 * (1 - 1 / (m / 2)); r = k(cos(f), e) * q; y = k(sin(f), .8); y += (1 - y) * (1 - q * q)
            for i in range(n): a = 2 * PI * i / n; p = (c[0] + R[0] * r * k(cos(a), e + (1 - e) * (1 - q) * .8), c[1] + s_ * R[1] * y, c[2] + R[2] * r * k(sin(a), e + (1 - e) * (1 - q) * .8)); V.append(p); U.append((p[0] / t, (p[2] + p[1]) / t))
    for s_ in (1, -1): V.append((c[0], c[1] + s_ * R[1], c[2])); U.append((c[0] / t, (c[2] + s_ * R[1] + c[1]) / t))
    g = m - 1; anillo = lambda q, i: q * n + i % n
    for j in range(g - 1):
        for i in range(n): F.append((anillo(j, i), anillo(j + 1, i), anillo(j + 1, i + 1), anillo(j, i + 1)))
    for a, b_, sg in ((g - 1, g, 1), (g, g + 2, 1), (0, g + 1, 0), (g + 1, g + 3, 0)):
        for i in range(n): q = (anillo(a, i), anillo(b_, i), anillo(b_, i + 1), anillo(a, i + 1)); F.append(q if sg else q[::-1])
    for i in range(n): P1, P2 = (g + 4) * n, (g + 4) * n + 1; F.append((anillo(g + 2, i), P1, anillo(g + 2, i + 1))); F.append((anillo(g + 3, i + 1), P2, anillo(g + 3, i)))
    return m_(V, F, U, mat, tin)
def loft(A, mat, tin='#ffffff', n=28, e=1., tapa=True, dentro=False):
    """Anillos [alto, cx, cz, rx, rz]: tinas, lavabos, tazas. e < 1: más cuadrado"""
    k = lambda v: math.copysign(abs(v) ** e, v); V, F, U = [], [], []; t = MAT.get(mat, {}).get('m', 1); L = 0
    for j, (y, cx, cz, rx, rz) in enumerate(A):
        if j: L += math.hypot(y - A[j - 1][0], rx - A[j - 1][3])
        for i in range(n + 1): a = 2 * PI * i / n; V.append((cx + rx * k(cos(a)), y, cz + rz * k(sin(a)))); U.append((a * max(q[3] for q in A) / t, L / t))
    for j in range(len(A) - 1):
        for i in range(n): a = j * (n + 1) + i; f = (a, a + n + 1, a + n + 2, a + 1); F.append(f[::-1] if dentro else f)
    if tapa: y, cx, cz, rx, rz = A[-1]; c = len(V); V.append((cx, y, cz)); U.append((0, 0)); b = (len(A) - 1) * (n + 1); F += [(b + i + 1, b + i, c) if not dentro else (b + i, b + i + 1, c) for i in range(n)]
    return m_(V, F, U, mat, tin)
def cil(x, y0, y1, z, r0, r1, mat, tin='#ffffff', n=14): return loft([(y0, x, z, r0, r0), (y1, x, z, r1, r1)], mat, tin, n)
def tb(P, r, mat, tin='#ffffff', n=8):
    global ET; o = tubo([P_(*p) for p in P], r, mat, tin + ('@' + ET if ET else ''), n); return o
def sofa(W, mat, tin, pf=.92, al=.8, pata='nogal', nc=2, cap=False, brazo=.2):
    w = W / 2; [cil(a, 0, .13, b, .02, .028, pata) for a in (-w + .1, w - .1) for b in (.1, pf - .1)]; rb(-w, .12, .02, w, .3, pf - .02, mat, tin, .04, 2); rb(-w + .03, .2, 0, w - .03, al, .22, mat, tin, .08, 3)
    for s in (-1, 1): a, b = sorted((s * w, s * (w - brazo))); rb(a, .14, .01, b, .6, pf, mat, tin, .075, 3)
    i0 = -w + brazo + .005; a = (W - 2 * brazo - .01) / nc
    for i in range(nc): rb(i0 + i * a + .005, .29, .18, i0 + (i + 1) * a - .005, .46, pf + .015, mat, tin, .055, 3); cojin(i0 + i * a + .01, .42, .15, i0 + (i + 1) * a - .01, al + .08, .4, mat, tin, .4) if not cap else [rb(i0 + i * a + k * a / 3 + .003, .44 + j * .19, .17, i0 + i * a + (k + 1) * a / 3 - .003, .63 + j * .19, .3, mat, tin, .045, 3) for k in range(3) for j in range(2)]
