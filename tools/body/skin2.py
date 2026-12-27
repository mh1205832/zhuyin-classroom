from bl import *; import pickle
from skimage.morphology import convex_hull_image as chi
d=np.load('skin.npz'); o=d['o'].copy(); lo=d['lo']; r=3.0
X,Y,Z=[lo[i]+np.arange(o.shape[i])*r for i in range(3)]; gx,gy,gz=np.meshgrid(X,Y,Z,indexing='ij',sparse=True); B=ndi.generate_binary_structure(3,1)
o&=~((np.abs(gx)<62)&(gz>660)&(gz<835)&(gy<-150)); o&=~((np.abs(gx)<26)&(gz>640)&(gz<742)&(gy<-60))
sh=np.zeros_like(o); z0,z1=640,945
for k in np.where((Z>z0)&(Z<z1))[0]:
    l,n=ndi.label(o[:,:,k]); s=np.zeros(l.shape,bool)
    for i in range(1,n+1):
        m=l==i; cx=abs(X[np.where(m)[0]].mean())
        if cx<150 and m.sum()>200: s|=m
    s&=(np.abs(X)<195)[:,None]
    if Z[k]>700: sh[:,:,k]=chi(s) if s.any() else 0
    else:
        for m in (X<-1,X>1):
            q=s&m[:,None]
            if q.any(): sh[:,:,k]|=chi(q)
body=o|sh
G=lambda s:ndi.gaussian_filter(body.astype(np.float32),s)
f=G(4.2); lim=np.clip((np.abs(gx)-150)/40,0,1)*np.clip((gz-600)/40,0,1); leg=np.clip((560-gz)/80,0,1); w=np.maximum(lim,leg); f=f*(1-w)+G(3)*w
w=np.clip((np.abs(gx)-262)/20,0,1); w=np.maximum(w,np.clip((85-gz)/30,0,1)); f=f*(1-w)+ndi.gaussian_filter(np.where(np.abs(gx)>255,d['raw'],body).astype(np.float32),1.0)*w
w=np.clip((gz-1425)/40,0,1); f=f*(1-w)+G(4.6)*w
f=np.clip((f-.42)*3.2+.5,0,1)  # 補回磨掉的
def ball(c,a): 
    q=np.sqrt(((gx-c[0])/a[0])**2+((gy-c[1])/a[1])**2+((gz-c[2])/a[2])**2); return np.clip(.5+(1-q)*min(a)/r*.6,0,1)
hd=(gz>1450); prof={}
for z in (1470,1490,1510,1530,1550,1580,1610):
    k=int((z-lo[2])/r); s=f[:,:,k]>.5; prof[z]=(float(Y[np.argmax(s[len(X)//2])]),float(X[s.any(1)].max()))
print(prof)
fy=prof[1530][0]; 
f=np.maximum(f,ball((0,fy-1,1521),(9,13,9))); 
for s in (-1,1): f=np.maximum(f,ball((s*(prof[1530][1]+1),-88,1530),(7,11,17)))
R={'skin':surf(f,lo,r,24000)}
base=f>.5; F={}
for n,x,z in (('eye',33,1549),('brow',34,1570),('mouth',20,1487),('mid',0,1485),('cheek',46,1510)):
    j=int(round((x-lo[0])/r)); k=int(round((z-lo[2])/r)); F[n]=[x,float(Y[np.argmax(base[j,:,k])])-1.5,z]
print(F); import json; json.dump(F,open('face.json','w'))
out=ndi.binary_dilation(sh|(base&ndi.binary_dilation(sh,B,3)),B,2)&(gz>z0)&(gz<z1); R['shorts']=surf(ndi.gaussian_filter(out.astype(np.float32),2.4),lo,r,5000,.42)
hl=1582+np.clip(-gy-70,0,90)*.12-np.clip(gy+105,0,200)*.72
hair=ndi.binary_dilation(base,B,3)&(gz>hl); g=ndi.gaussian_filter(hair.astype(np.float32),1.8); R['hair']=surf(g,lo,r,5000,.4)
pickle.dump(R,open('skin.pkl','wb'))
