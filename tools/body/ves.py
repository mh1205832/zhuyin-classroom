# 全身血管：軀幹是 BodyParts3D 的，手、腳、頭的模型裡沒有，沿著骨頭自己畫（示意）
import numpy as np,pickle,re
from bl import *; import sd
F=lambda rx,ex=None: find(rx,ex)
def ends(k,n=9):  # 骨頭由上到下的中心線
    p=stl(k).reshape(-1,3); z=np.linspace(p[:,2].max(),p[:,2].min(),n+1); return np.array([p[(p[:,2]<=z[i]+1)&(p[:,2]>=z[i+1]-1)].mean(0) for i in range(n)])
def one(rx): r=F(rx); assert r,rx; return r[0]
A=[];V=[]  # (點, 粗頭, 粗尾)
def both(P,ra,rb,off): 
    P=np.array(P,float); o=np.array(off,float); A.append((P+o,ra,rb)); V.append((P-o,ra*1.05,rb*1.05))
hc=np.array([16,-125,1236.]); Ach=np.array([4,-88,1330.]); 
for S_,s in (('left',1),('right',-1)):
    hu,ra,ul=[ends(one(rf'(?i)^{S_} {b}$')) for b in ('humerus','radius','ulna')]
    ax=np.array([-s*14,-6,0]); arm=[np.array([s*20,-88,1335]),np.array([s*70,-92,1345]),hu[1]+ax*1.6,hu[3]+ax*1.3,hu[5]+ax*1.2,hu[7]+ax*.9+[0,-8,0],(ra[0]+ul[1])/2+[0,-12,0]]
    w=(ra[-1]+ul[-1])/2+[0,-8,0]; mid=(ra+ul)/2; arm+=[mid[3]+[0,-10,0],mid[6]+[0,-9,0],w]; both(arm,4.6,2.8,(s*4,-1.5,1.5))
    fin={}
    for i,nm in enumerate(['thumb','index finger','middle finger','ring finger','little finger']):
        ks=[k for k in S if re.search(rf'(?i)phalanx of {S_} {nm}',N.get(k,''))]; mc=[k for k in S if re.search(rf'(?i)^{S_} {["first","second","third","fourth","fifth"][i]} metacarpal',N.get(k,''))]
        if not ks: print('no',S_,nm); continue
        c=sorted([stl(k).reshape(-1,3).mean(0) for k in ks+mc],key=lambda q:np.linalg.norm(q-w)); d=c[-1]+(c[-1]-c[-2])*.25; both([w]+[q+[0,-5,0] for q in c[:-1]]+[d+[0,-4,0]],2.4,1.2,(1.7,-.5,0)); fin[nm]=c
    fe,ti,fi=[ends(one(rf'(?i)^{S_} {b}$')) for b in ('femur','tibia','fibula')]
    leg=[np.array([s*24,-88,905]),np.array([s*62,-120,850]),fe[1]+[-s*30,-22,0],fe[3]+[-s*20,-14,0],fe[5]+[-s*16,0,0],fe[7]+[-s*10,14,0],ti[0]+[0,24,0],ti[2]+[s*6,20,0],ti[5]+[s*3,17,0],ti[8]+[0,-14,0]]; both(leg,6,3.4,(s*4.5,-1,0)); an=leg[-1]
    for i,nm in enumerate(['big','second','third','fourth','little']):
        ks=[k for k in S if re.search(rf'(?i)phalanx of {S_} {nm} toe',N.get(k,''))]; mt=[k for k in S if re.search(rf'(?i)^{S_} {["first","second","third","fourth","fifth"][i]} metatarsal',N.get(k,''))]
        if not ks: print('no toe',S_,nm); continue
        c=sorted([stl(k).reshape(-1,3).mean(0) for k in ks+mt],key=lambda q:np.linalg.norm(q-an)); both([an]+[q+[0,0,4] for q in c],2.8,1.2,(1.8,0,0))
    # 頭：脖子兩邊往上，分到臉和頭頂
    nk=[np.array([s*16,-95,1335]),np.array([s*30,-100,1385]),np.array([s*36,-98,1430]),np.array([s*42,-92,1475])]; both(nk,4,3.4,(s*4,1,0)); e=nk[-1]
    both([e,[s*52,-95,1510],[s*60,-84,1545],[s*50,-66,1592],[s*22,-56,1625]],3,1.4,(0,3,0)); both([e,[s*50,-118,1500],[s*48,-140,1520],[s*36,-150,1560],[s*20,-140,1598]],2.8,1.3,(s*2,2,0)); both([e,[s*55,-62,1500],[s*48,-18,1530],[s*30,6,1565]],2.8,1.3,(0,0,3)); both([nk[2],[s*42,-128,1458],[s*30,-160,1470],[s*18,-174,1500]],2.4,1.2,(s*2,1,0))
def tube(P,ra,rb,m=6,n=5):
    P=sd.spline(P,n); L=len(P); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; u=np.array([0,1,0.]); v=[];t=[]
    for i in range(L):
        a=np.cross(T[i],u); a/=np.linalg.norm(a); b=np.cross(T[i],a); r=ra+(rb-ra)*i/(L-1)
        for j in range(m): q=j/m*2*np.pi; v.append(P[i]+(a*np.cos(q)+b*np.sin(q))*r)
        if i:
            for j in range(m): x=(i-1)*m+j;y=(i-1)*m+(j+1)%m; t+=[(x,y,x+m),(y,y+m,x+m)]
    v+= [P[0],P[-1]]; c=L*m
    for j in range(m): t+=[(c,(j+1)%m,j),(c+1,(L-1)*m+j,(L-1)*m+(j+1)%m)]
    v=np.array(v);t=np.array(t); q=v-v.mean(0)
    if np.einsum('ij,ij->i',q[t[:,0]],np.cross(q[t[:,1]],q[t[:,2]])).sum()<0: t=t[:,[0,2,1]]
    return v,t
def join(L):
    v=[];t=[];o=0
    for P,a,b in L: x,y=tube(P,a,b); v.append(x);t.append(y+o);o+=len(x)
    return np.vstack(v),np.vstack(t)
R={'artery2':join(A),'vein2':join(V)}
# 血跑的路：心臟 → 弓 → 每一條末端
aorta=[hc,[8,-118,1290],[2,-92,1332],[6,-62,1310],[8,-52,1250],[8,-58,1150],[4,-72,1040],[2,-82,940]]
def routes(L):
    r=[]; n=len(L)//2
    for q in range(2):
        l=[np.array(p[0]) for p in L[q*n:(q+1)*n]]; arm,f,leg,to,nk,hd=l[0],l[1:6],l[6],l[7:12],l[12],l[13:]
        up=[hc,[8,-118,1290],[4,-92,1330]]
        r+=[('arm',np.vstack([up,arm[:-1],x])) for x in f[::2]]+[('leg',np.vstack([aorta,leg[:-1],x])) for x in (to[0],to[2],to[4])]+[('head',np.vstack([up,nk[:-1],x])) for x in hd[:3]]
    return r
import json; from export import warp,TOP
def web(P): w=warp(sd.spline(P,3)); return [[round(float(a),1) for a in (p[0],p[2]-TOP/2,-p[1]-90)] for p in w]
J={'a':[[k,web(p)] for k,p in routes(A)],'v':[[k,web(p)] for k,p in routes(V)]}
pickle.dump((R,J),open('ves.pkl','wb')); print({k:len(t) for k,(v,t) in R.items()},len(J['a']))
