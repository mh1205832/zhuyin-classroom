# 用距離場捏形狀的小工具（座標：x 左右、y 上下、z 前後，跟網頁一樣）
import numpy as np
from scipy import ndimage as ndi
from bl import surf
class G:
    def __init__(s,lo,hi,r): s.r=r; s.lo=np.array(lo,float); s.d=tuple(int(np.ceil((h-l)/r))+1 for l,h in zip(lo,hi)); s.x,s.y,s.z=[s.lo[i]+np.arange(s.d[i])*r for i in range(3)]
    def new(s): return np.full(s.d,1e3,np.float32)
    def box(s,lo,hi,pad): 
        i=[slice(max(0,int((l-pad-o)/s.r)),min(n,int((h+pad-o)/s.r)+2)) for l,h,o,n in zip(lo,hi,s.lo,s.d)]
        return tuple(i),np.meshgrid(s.x[i[0]],s.y[i[1]],s.z[i[2]],indexing='ij',sparse=True)
    def put(s,f,i,d,k):
        a=f[i]
        if a.size==0: return
        d=np.asarray(d,np.float32)+np.zeros_like(a)
        if k>0: h=np.clip(.5+.5*(a-d)/k,0,1); f[i]=a*(1-h)+d*h-k*h*(1-h)
        else: f[i]=np.minimum(a,d)
    def ell(s,f,c,a,k=0,rot=None):
        c=np.array(c,float); a=np.array(a,float); m=max(a); i,(X,Y,Z)=s.box(c-m,c+m,k+s.r*3); p=[X-c[0],Y-c[1],Z-c[2]]
        if rot is not None:
            M=rotm(rot).T; p=[M[j][0]*p[0]+M[j][1]*p[1]+M[j][2]*p[2] for j in range(3)]
        k0=np.sqrt(sum((p[j]/a[j])**2 for j in range(3))); k1=np.sqrt(sum((p[j]/a[j]**2)**2 for j in range(3)))+1e-9; s.put(f,i,k0*(k0-1)/k1,k)
    def cap(s,f,a,b,ra,rb=None,k=0,sq=(1,1,1)):
        rb=ra if rb is None else rb; a=np.array(a,float); b=np.array(b,float); sq=np.array(sq,float); m=max(ra,rb)*max(1,1/min(sq)); lo=np.minimum(a,b)-m; hi=np.maximum(a,b)+m; i,(X,Y,Z)=s.box(lo,hi,k+s.r*3); ab=(b-a)*sq; L=ab@ab+1e-9
        p=[(X-a[0])*sq[0],(Y-a[1])*sq[1],(Z-a[2])*sq[2]]; t=np.clip((p[0]*ab[0]+p[1]*ab[1]+p[2]*ab[2])/L,0,1); d=np.sqrt(sum((p[j]-ab[j]*t)**2 for j in range(3)))-(ra+(rb-ra)*t); s.put(f,i,d,k)
    def tube(s,f,P,R,k=0):
        P=[np.array(p,float) for p in P]; R=[R]*len(P) if np.isscalar(R) else R
        for j in range(len(P)-1): s.cap(f,P[j],P[j+1],R[j],R[j+1],k)
    def mesh(s,f,tris,smooth=.6,off=0):
        g=np.clip(.5-(f-off)/(2*s.r)*.5,0,1)
        if smooth: g=ndi.gaussian_filter(g,smooth)
        v,t=surf(g.astype(np.float32),s.lo,s.r,tris); return v,t
def rotm(r):
    x,y,z=[np.radians(a) for a in r]; cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
def spline(P,n):
    P=np.array(P,float); from_=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); o=[]
    for i in range(1,len(from_)-2):
        p0,p1,p2,p3=from_[i-1:i+3]
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    return np.array(o+[P[-1]])
def mirror(P): return [np.array([p[0],p[1],-p[2]]) for p in P]
