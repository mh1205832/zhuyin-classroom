import numpy as np,ctypes,re,collections,functools
from scipy import ndimage as ndi
from skimage import measure
import fast_simplification as fs
D='/home/claude/src/bp/'; L=ctypes.CDLL('/home/claude/src/body/vx.so')
import os
S={f[:-4] for f in os.listdir(D+'r/assets/BodyParts3D_data/stl')}
N={}
for l in open(D+'parts_list_e.txt'):
    a=l.rstrip('\n').split('\t'); N[a[0]]=a[1] if len(a)>1 else ''
C=collections.defaultdict(set)
for l in list(open(D+'composite_parts.txt'))[1:]:
    a=l.rstrip('\n').split('\t'); C[a[0]].add(a[2]); N.setdefault(a[2],a[3])
@functools.lru_cache(None)
def stl(k):
    b=open(D+f'r/assets/BodyParts3D_data/stl/{k}.stl','rb').read(); n=int.from_bytes(b[80:84],'little')
    return np.frombuffer(b,np.dtype([('n','<f4',3),('v','<f4',(3,3)),('a','<u2')]),n,84)['v'].copy()
def find(rx,ex=None,pool=None): return sorted(k for k in (pool or S) if k in S and re.search(rx,N.get(k,'')) and not(ex and re.search(ex,N[k])))
def occ(t,lo,dim,r):
    u=((t-lo)/r); n=len(t); v=np.zeros(dim,np.int8)
    for ax in range(3):
        p=[(ax+1)%3,(ax+2)%3,ax]; q=np.ascontiguousarray(u[:,:,p]+np.array([.0137,.0071,0],np.float32),np.float32); d=[dim[i] for i in p]
        g=np.zeros((d[0],d[1],d[2]+1),np.int16); L.wind(q.ctypes.data_as(ctypes.c_void_p),ctypes.c_long(n),d[0],d[1],d[2],g.ctypes.data_as(ctypes.c_void_p))
        w=(g[:,:,:-1]!=0); v+=np.transpose(w,np.argsort(p)).astype(np.int8)
    return v>=2
def grid(ks,r,pad=6):
    lo=np.min([stl(k).min((0,1)) for k in ks],0)-pad*r; hi=np.max([stl(k).max((0,1)) for k in ks],0)+pad*r
    return lo,tuple(int(x) for x in np.ceil((hi-lo)/r))
def vox(ks,r,lo,dim):
    o=np.zeros(dim,bool)
    for k in ks: o|=occ(stl(k),lo,dim,r)
    return o
def surf(f,lo,r,tris,lv=.5):
    f=np.pad(f,1); v,t,_,_=measure.marching_cubes(f,lv); v=(v-1)*r+lo; t=t[:,::-1] if False else t
    if len(t)>tris: v,t=dec(v,t,tris)
    return np.asarray(v,np.float32),np.asarray(t,np.int32)
def make(ks,r,sig,tris,close=0,lv=.5,grow=0):
    lo,dim=grid(ks,r); o=vox(ks,r,lo,dim)
    if close: o=ndi.binary_closing(o,ndi.generate_binary_structure(3,1),close)
    if grow: o=ndi.binary_dilation(o,ndi.generate_binary_structure(3,1),grow)
    f=ndi.gaussian_filter(o.astype(np.float32),sig); l,n=ndi.label(f>lv)
    if n>1:
        c=np.bincount(l.ravel()); c[0]=0; f[(l>0)&(c[l]<c.max()*.01)]=0
    return surf(f,lo,r,tris,lv)
def dec(v,t,n):
    v=v.astype(np.float32); t=t.astype(np.int32)
    for a in (5,7,8,9,10):
        if len(t)<=n*1.08: break
        v,t=fs.simplify(v,t,target_count=int(n),agg=a)
    return v,t
