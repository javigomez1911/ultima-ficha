# Aclara sólo lo que queda dentro de una caja, en los mapas de luz ya horneados. python recursos/aclara.py
import json,struct,sys,numpy as np
from PIL import Image, ImageDraw, ImageFilter
CAJAS=[((-104.45,-92.35),(0,3.62),(8.74,17.3))]
d=open('recursos/z/barrio.glb','rb').read(); n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n]); b=d[28+n:]
T={5126:np.float32,5125:np.uint32,5123:np.uint16,5121:np.uint8}; C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); c=C[a['type']]; t=T[a['componentType']]; s=v.get('byteStride',0); e=c*np.dtype(t).itemsize
    if s and s!=e: return np.array([np.frombuffer(b,t,c,o+k*s) for k in range(a['count'])])
    return np.frombuffer(b,t,c*a['count'],o).reshape(-1,c)
im=Image.open('recursos/z/barrio_luz.webp').convert('RGB'); W,H=im.size; M=Image.new('L',(W,H),0); D=ImageDraw.Draw(M); nt=0
for nd in j['nodes']:
    if nd['name']!='fijo' or 'mesh' not in nd: continue
    for p in j['meshes'][nd['mesh']]['primitives']:
        P=acc(p['attributes']['POSITION']); U=acc(p['attributes']['TEXCOORD_1']); I=acc(p['indices']).reshape(-1,3)
        for t in I:
            c=P[t].mean(0); q=P[t]
            if any(all(lo-.01<=q[:,k].min() and q[:,k].max()<=hi+.01 for k,(lo,hi) in enumerate(B)) for B in CAJAS): D.polygon([(float(x)*W,float(y)*H) for x,y in U[t]],fill=255); nt+=1
M=M.filter(ImageFilter.MaxFilter(3)); print('triángulos',nt,'texeles',int((np.array(M)>0).sum()),W,H); M.save('recursos/f2/mascara.png')
A=np.array(im).astype(float); m=np.array(M)>0; print('luz media ahí',A[m].mean(0),'en todo',A.mean((0,1)))
# cada zona con lo suyo: la pared del fondo se suaviza, la mesa de mármol y la barra se bajan
def mas(B):
    Q=Image.new('L',(W,H),0); d=ImageDraw.Draw(Q)
    for nd in j['nodes']:
        if nd['name']!='fijo' or 'mesh' not in nd: continue
        for p in j['meshes'][nd['mesh']]['primitives']:
            P=acc(p['attributes']['POSITION']); U=acc(p['attributes']['TEXCOORD_1']); I=acc(p['indices']).reshape(-1,3)
            for t in I:
                q=P[t]
                if all(lo-.01<=q[:,k].min() and q[:,k].max()<=hi+.01 for k,(lo,hi) in enumerate(B)): d.polygon([(float(x)*W,float(y)*H) for x,y in U[t]],fill=255)
    return np.array(Q.filter(ImageFilter.MaxFilter(3)))>0
from scipy.ndimage import gaussian_filter as gf
K=np.where(m,1.75,1.)[...,None]; X=(-104.45,-92.35)
for B,f in (((X,(.86,1.0),(9.9,11.1)),.46),((X,(.92,1.06),(8.3,9.4)),.7)): z=mas(B); print('zona',z.sum(),A[z].mean(0)); K[z]=f
B=A*K; z=mas((X,(0,3.62),(17.15,17.24))); w=z.astype(float); g=gf(w,9); S=np.stack([gf(B[...,c]*w,9)/np.maximum(g,1e-6) for c in range(3)],-1); B=np.where(z[...,None],S,B); print('pared',z.sum())
B=np.where(B>200,200+(B-200)*.35,B); Image.fromarray(np.clip(B,0,255).round().astype(np.uint8)).save('publico/zonas/barrio_luz.webp',quality=92,method=6)
