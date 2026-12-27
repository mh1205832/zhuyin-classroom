# 全身血管：軀幹是 BodyParts3D 的，手、腳、頭的模型裡沒有，沿著骨頭自己畫（示意）
import numpy as np,pickle,re
from bl import *; import sd
F=lambda rx,ex=None: find(rx,ex)
def ends(k,n=9):  # 骨頭由上到下的中心線
    p=stl(k).reshape(-1,3); z=np.linspace(p[:,2].max(),p[:,2].min(),n+1); return np.array([p[(p[:,2]<=z[i]+1)&(p[:,2]>=z[i+1]-1)].mean(0) for i in range(n)])
def one(rx): r=F(rx); assert r,rx; return r[0]
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra,connected_components
def mesh(k):
    p=stl(k).reshape(-1,3); u,i=np.unique(np.round(p,2),axis=0,return_inverse=True); t=i.reshape(-1,3); e=np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); w=np.linalg.norm(u[e[:,0]]-u[e[:,1]],axis=1)+1e-6; g=coo_matrix((w,(e[:,0],e[:,1])),shape=(len(u),)*2).tocsr(); n,l=connected_components(g,False); b=np.bincount(l).argmax(); return u,g,l==b
def cl(k,start,n):  # 沿著血管走一趟，取每一段的中心
    u,g,ok=mesh(k); a=np.array(start,float); i=np.where(ok)[0]; j=i[np.argmin(np.linalg.norm(u[i]-a,axis=1))]; d=dijkstra(g,False,j); d[~ok]=np.inf; m=d[np.isfinite(d)].max(); q=[]
    for t in range(n):
        s=(d>=m*t/n)&(d<=m*(t+1)/n)
        if s.sum()>3: q.append((u[s].min(0)+u[s].max(0))/2)
    return np.array(q)
def walk(k,a,b):  # 從 a 走到 b（分很多叉的肺血管用）
    u,g,ok=mesh(k); i=np.where(ok)[0]; f=lambda p:i[np.argmin(np.linalg.norm(u[i]-np.array(p,float),axis=1))]; x,y=f(a),f(b); d,pr=dijkstra(g,False,x,return_predecessors=True); r=[y]
    while r[-1]!=x and pr[r[-1]]>=0: r.append(pr[r[-1]])
    r=u[r[::-1]]; o=[]; 
    for q in r[::max(1,len(r)//9)]: near=u[np.linalg.norm(u-q,axis=1)<9]; o.append(near.mean(0)*.6+q*.4)
    return np.array(o+[r[-1]])
asc=cl('FMA3736',(5,-130,1252),4); arch=cl('FMA3768',(0,-130,1302),7); desc=cl('FMA3784',(18,-60,1303),16)
AR={-1:dict(sub=np.vstack([cl('FMA3932nsn',(5,-115,1318),3),cl('FMA3953',(-12,-105,1345),5)]),neck=np.vstack([cl('FMA3932nsn',(5,-115,1318),3),cl('FMA3941',(-14,-112,1342),4)]),leg=np.vstack([cl('FMA14765',(5,-125,976),4),cl('FMA18806',(-30,-108,920),6)])),1:dict(sub=cl('FMA4694',(22,-100,1320),6),neck=cl('FMA4058',(15,-108,1320),4),leg=np.vstack([cl('FMA14766',(8,-125,976),4),cl('FMA18807',(30,-105,917),6)]))}
ivc=cl('FMA10951',(-15,-118,962),12); svc=cl('FMA4720',(-20,-120,1320),3)
VE={-1:dict(sub=np.vstack([cl('FMA4755',(-86,-112,1345),4),cl('FMA4751',(-28,-118,1358),4),svc]),neck=np.vstack([cl('FMA4754',(-27,-118,1392),3),cl('FMA4751',(-28,-118,1358),4),svc]),leg=np.vstack([cl('FMA18885',(-38,-150,827),6),cl('FMA21387',(-30,-100,915),4),ivc])),1:dict(sub=np.vstack([cl('FMA4763',(93,-108,1340),4),cl('FMA4761',(26,-115,1357),5),svc]),neck=np.vstack([cl('FMA4762',(26,-118,1391),3),cl('FMA4761',(26,-115,1357),5),svc]),leg=np.vstack([cl('FMA18886',(40,-150,827),6),cl('FMA21388',(24,-98,914),4),ivc]))}
LV=np.array([[48,-128,1212],[28,-125,1238]]); RA=np.array([[-14,-122,1240],[2,-135,1222]]); RV=np.array([[14,-150,1212],[18,-150,1245]]); LA=np.array([[22,-92,1246],[44,-118,1222]])
A=[];V=[]  # (點, 粗頭, 粗尾)
def both(P,ra,rb,off,hd=None): 
    P=np.array(P,float); o=np.array(off,float); a,v=P+o,P-o
    if hd is not None: a=np.vstack([hd[0][-1:],a]); v=np.vstack([hd[1][:1],v])
    A.append((a,ra,rb)); V.append((v,ra*1.05,rb*1.05))
hc=np.array([16,-125,1236.]); Ach=np.array([4,-88,1330.]); 
for S_,s in (('left',1),('right',-1)):
    hu,ra,ul=[ends(one(rf'(?i)^{S_} {b}$')) for b in ('humerus','radius','ulna')]
    ax=np.array([-s*14,-6,0]); arm=[hu[1]+ax*1.6,hu[3]+ax*1.3,hu[5]+ax*1.2,hu[7]+ax*.9+[0,-8,0],(ra[0]+ul[1])/2+[0,-12,0]]
    w=(ra[-1]+ul[-1])/2+[0,-8,0]; mid=(ra+ul)/2; arm+=[mid[3]+[0,-10,0],mid[6]+[0,-9,0],w]; both(arm,4.6,2.8,(s*3.4,-1.5,1.5),(AR[s]['sub'],VE[s]['sub']))
    fin={}
    for i,nm in enumerate(['thumb','index finger','middle finger','ring finger','little finger']):
        ks=[k for k in S if re.search(rf'(?i)phalanx of {S_} {nm}',N.get(k,''))]; mc=[k for k in S if re.search(rf'(?i)^{S_} {["first","second","third","fourth","fifth"][i]} metacarpal',N.get(k,''))]
        if not ks: print('no',S_,nm); continue
        c=sorted([stl(k).reshape(-1,3).mean(0) for k in ks+mc],key=lambda q:np.linalg.norm(q-w)); d=c[-1]+(c[-1]-c[-2])*.25; both([w]+[q+[0,-5,0] for q in c[:-1]]+[d+[0,-4,0]],2.4,1.2,(1.7,-.5,0)); fin[nm]=c
    fe,ti,fi=[ends(one(rf'(?i)^{S_} {b}$')) for b in ('femur','tibia','fibula')]
    leg=[fe[1]+[-s*30,-22,0],fe[3]+[-s*20,-14,0],fe[5]+[-s*16,0,0],fe[7]+[-s*10,14,0],ti[0]+[0,24,0],ti[2]+[s*6,20,0],ti[5]+[s*3,17,0],ti[8]+[0,-14,0]]; both(leg,5.4,3.2,(s*3.6,-1,0),(AR[s]['leg'],VE[s]['leg'])); an=leg[-1]
    for i,nm in enumerate(['big','second','third','fourth','little']):
        ks=[k for k in S if re.search(rf'(?i)phalanx of {S_} {nm} toe',N.get(k,''))]; mt=[k for k in S if re.search(rf'(?i)^{S_} {["first","second","third","fourth","fifth"][i]} metatarsal',N.get(k,''))]
        if not ks: print('no toe',S_,nm); continue
        c=sorted([stl(k).reshape(-1,3).mean(0) for k in ks+mt],key=lambda q:np.linalg.norm(q-an)); both([an]+[q+[0,0,4] for q in c],2.8,1.2,(1.8,0,0))
    # 頭：脖子兩邊往上，分到臉和頭頂
    nk=[np.array([s*31,-104,1420]),np.array([s*42,-92,1475])]; both(nk,3.6,3.2,(s*-3.4,1,0),(AR[s]['neck'],VE[s]['neck'])); e=nk[-1]
    both([e,[s*52,-95,1510],[s*60,-84,1545],[s*50,-66,1592],[s*22,-56,1625]],3,1.4,(0,3,0)); both([e,[s*50,-118,1500],[s*48,-140,1520],[s*36,-150,1560],[s*20,-140,1598]],2.8,1.3,(s*2,2,0)); both([e,[s*55,-62,1500],[s*48,-18,1530],[s*30,6,1565]],2.8,1.3,(0,0,3)); both([nk[0],[s*42,-128,1458],[s*30,-160,1470],[s*18,-174,1500]],2.4,1.2,(s*2,1,0))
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
def seg(P,a,b): return P[a:b]
def hits(p): return int(np.argmin(np.linalg.norm(arch-p,axis=1)))
def routes(L,v):
    r=[]; n=len(L)//2
    for q,s in enumerate((1,-1)):
        l=[np.array(p[0]) for p in L[q*n:(q+1)*n]]; arm,f,leg,to,nk,hd=l[0],l[1:6],l[6],l[7:12],l[12],l[13:]; H=(VE if v else AR)[s]
        def mk(key,mid,ends):
            if v: return np.vstack([ends[::-1],mid[::-1],H[key][1:],RA])
            up=[LV,asc]; k=arch if key=='leg' else arch[:hits(H[key][0])+1]; return np.vstack(up+[k]+([desc] if key=='leg' else [])+[H[key],mid[1:],ends[1:]])
        r+=[('arm',mk('sub',arm,x)) for x in f[::2]]+[('leg',mk('leg',leg,x)) for x in (to[0],to[2],to[4])]+[('head',mk('neck',nk,x)) for x in hd[:3]]
    for e in ([95,-95,1290],[80,-80,1190],[-100,-95,1280],[-85,-85,1190],[95,-60,1230],[-95,-60,1230]):
        if v: r.append(('lung',np.vstack([RV,walk('FMA66326',(20,-150,1275),e)])))
        else: r.append(('lung',np.vstack([walk('FMA66643',(np.sign(e[0])*22+12,-85,1245),e)[::-1],LA])))
    return r
import json; from export import warp,TOP
def web(P): P=P[np.r_[True,np.linalg.norm(np.diff(P,axis=0),axis=1)>2.5]]; w=warp(sd.spline(P,3)); return [[round(float(a),1) for a in (p[0],p[2]-TOP/2,-p[1]-90)] for p in w]
J={'a':[[k,web(p)] for k,p in routes(A,0)],'v':[[k,web(p)] for k,p in routes(V,1)]}
pickle.dump((R,J),open('ves.pkl','wb')); print({k:len(t) for k,(v,t) in R.items()},len(J['a']),{k:np.round(v[[0,-1]]).tolist() for k,v in dict(asc=asc,arch=arch,desc=desc,ivc=ivc,svc=svc,**{f'a{s}{k}':p for s in AR for k,p in AR[s].items()},**{f'v{s}{k}':p for s in VE for k,p in VE[s].items()}).items()})
