# Máscara de ropa de cada persona: rojo = camisa (ya existía), verde = pantalón o falda, azul = zapatos. python herramientas/mascaras.py
import sys, json, struct, numpy as np; from PIL import Image, ImageDraw, ImageFilter
def glb(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; dt={5126:'<f4',5123:'<u2',5121:'u1',5125:'<u4',5122:'<i2',5120:'i1'}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride') or k*np.dtype(dt).itemsize
        r=np.lib.stride_tricks.as_strided(np.frombuffer(B,'u1',offset=o,count=st*(a['count']-1)+k*np.dtype(dt).itemsize),(a['count'],k*np.dtype(dt).itemsize),(st,1)).copy().view(dt).reshape(a['count'],k)
        return r/ {5121:255,5123:65535,5120:127,5122:32767}[a['componentType']] if a.get('normalized') else r
    return j,acc
W = 512; med = []
def luv(a): # croma sin brillo
    a = (a / 255.) ** 2.2; s = a.sum(-1, keepdims=True) + 1e-4; return (a / s)[..., :2]
for i in range(20):
    j, acc = glb(f'publico/gente/{i}.glb'); N = [x.get('name', '').replace('Bip02', 'Bip01').replace('Bip01_', '') for x in j['nodes']]
    x = next(x for x in j['nodes'] if x.get('name', '').startswith('body')); s = j['skins'][x['skin']]; J = [N[k] for k in s['joints']]; p = j['meshes'][x['mesh']]['primitives'][0]; A = p['attributes']
    P, U, K, Q = (acc(A[k]) for k in ('POSITION', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0')); U = np.c_[U[:, 0], 1 - U[:, 1]]; I = acc(p['indices']).reshape(-1, 3).astype(int)
    zon = np.array([2 if ('Foot' in n or 'Toe' in n) else 1 if ('Thigh' in n or 'Calf' in n or n == 'Pelvis') else 0 for n in J]); w = np.zeros((len(P), 3)); [np.add.at(w, (np.arange(len(P)), zon[K[:, c].astype(int)]), Q[:, c]) for c in range(4)]
    C = Image.open(f'publico/gente/{i}_b.webp').convert('RGB').resize((W, W), Image.LANCZOS); c = np.asarray(C).astype(float); M = np.asarray(Image.open(f'publico/gente/{i}_m.webp').convert('RGB').resize((W, W))).astype(int)[..., 0]
    f = np.asarray(Image.open(f'publico/gente/{i}_h.webp').convert('RGB').resize((400, 400))).astype(float)[165:185, 180:220].reshape(-1, 3); piel = np.median(luv(f), 0); lp = np.median(f.mean(1))
    t = w[I].mean(1); z = t.argmax(1); alto = P[I][:, :, 2].mean(1); e1 = U[I[:, 1]] - U[I[:, 0]]; e2 = U[I[:, 2]] - U[I[:, 0]]; ar = np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0])
    # cada isla de la tela es una sola prenda: manda la mayoría
    pa = list(range(len(P)))
    def ra(a):
        while pa[a] != a: pa[a] = pa[pa[a]]; a = pa[a]
        return a
    for a, b, c_ in I: pa[ra(a)] = ra(b); pa[ra(b)] = ra(c_)
    isla = np.array([ra(a) for a in I[:, 0]])
    for k in np.unique(isla): q = isla == k; z[q] = np.bincount(z[q], ar[q], 3).argmax()
    R = [Image.new('L', (W, W)) for _ in range(3)]; D = [ImageDraw.Draw(r) for r in R]
    for q, uv in zip(z, U[I] * W):
        # las costuras de la UV pueden dar la vuelta: se dibuja en la casilla que toca
        o = np.floor(uv.mean(0) / W) * W; D[q].polygon([tuple(v) for v in uv - o], fill=255)
    sk = (np.abs(luv(c) - piel).sum(-1) < .1) & (c.mean(-1) > lp * .5) ; sk = np.asarray(Image.fromarray((sk * 255).astype('u1')).filter(ImageFilter.GaussianBlur(5))) > 118
    out = [M]
    for q in (1, 2):
        r = np.asarray(R[q]) > 0; r = r & ~sk & (M < 128); r = Image.fromarray((r * 255).astype('u1')).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.MaxFilter(3)); a = np.asarray(r).astype(int); a = np.where(M > 128, 0, a); out.append(a)
    out[2] = np.where(out[1] > 128, 0, out[2]); L = ((c / 255) ** 2.2)[..., 1]; med.append([round(float((L[a > 128] ** .4545).mean()), 3) if (a > 128).sum() > 400 else 0 for a in out[1:]]); im = Image.fromarray(np.dstack(out).astype('u1')); im.save(f'recursos/f2/ms{i}.png')
json.dump(med, open('recursos/f2/med.json', 'w')); print(med)
H = Image.new('RGB', (2000, 1600))
for i in range(20): H.paste(Image.blend(Image.open(f'publico/gente/{i}_b.webp').convert('RGB').resize((200, 400)), Image.open(f'recursos/f2/ms{i}.png').resize((200, 400)), .6), (i % 10 * 200, i // 10 * 800)); H.paste(Image.open(f'publico/gente/{i}_b.webp').convert('RGB').resize((200, 400)), (i % 10 * 200, i // 10 * 800 + 400))
H.save('recursos/f2/ms.jpg', quality=85)
