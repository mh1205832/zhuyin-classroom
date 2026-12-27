exec(open('skin2.py').read().split("pickle.dump(R,open('skin.pkl'")[0])
from skimage.draw import disk
import sd; R={}
# 裙子／洋裝：身體外面一層，腰以下慢慢變寬
def torso(z0,z1,lim=150):
    t=np.zeros_like(base)
    for k in np.where((Z>z0)&(Z<z1))[0]:
        l,n=ndi.label(base[:,:,k]); s=np.zeros(l.shape,bool)
        for i in range(1,n+1):
            m=l==i
            if m.sum()<150: continue
            if abs(X[np.where(m)[0]].mean())<110: s|=m
        s&=(np.abs(X)<lim)[:,None]; 
        if s.any(): t[:,:,k]=chi(s)
    return t
def dress(zb,flare,sleeve,neck,chest=0,ext=4):
    t=torso(zb,1350); out=np.zeros_like(t)
    for k in np.where((Z>zb)&(Z<1350))[0]:
        z=Z[k]; it=ext+int(max(0,960-z)*flare/r); s=t[:,:,k]
        if s.any(): out[:,:,k]=ndi.distance_transform_edt(~s)<=it
    a=ndi.binary_dilation(base,B,ext)&(gz>sleeve)&(gz<1350)&(np.abs(gx)<240); out|=a
    if chest:
        for s in (-1,1): 
            q=((gx-s*62)/52)**2+((gy+190)/42)**2+((gz-1205)/50)**2; out|=q<1
        out=ndi.binary_closing(out,B,6)
    # 領口
    out&=~((gz>neck+np.abs(gx)*.28)&(np.abs(gx)<105)&(gy<-95)); out&=~((gz>1338)&(np.abs(gx)<72))
    out|=False; f=ndi.gaussian_filter(out.astype(np.float32),2.0); return f
R['dress_g']=surf(dress(600,.17,1255,1300),lo,r,7000,.45)
R['dress_m']=surf(dress(500,.13,1215,1285,1),lo,r,8000,.45)
def shell(m,s=1.8): return ndi.gaussian_filter(m.astype(np.float32),s)
def blobs(L):
    m=np.zeros_like(base)
    for c,a in L: m|=((gx-c[0])/a[0])**2+((gy-c[1])/a[1])**2+((gz-c[2])/a[2])**2<1
    return m
d5=ndi.binary_dilation(base,B,4); bang=1588-np.abs(gx)*.10; face_=(gy<-120)
hd=(gz>1400)
hg=d5&hd&(((gz>bang)&face_)|(~face_&(gz>1500-np.clip(gy+110,0,200)*.35))|((gy>-60)&(gz>1470)))
pt=[]
for s in (-1,1):
    for i,(x,y,z,a) in enumerate([(98,-70,1545,17),(114,-68,1522,22),(122,-66,1492,23),(124,-64,1460,20),(121,-64,1430,15),(117,-64,1408,9)]): pt.append(((s*x,y,z),(a,a,a*1.15)))
hg|=blobs(pt); R['hair_g']=surf(shell(hg),lo,r,8000,.42)
R['band_g']=surf(shell(blobs([((s*97,-71,1548),(14,14,8)) for s in (-1,1)]),1),lo,r,700,.42)
hm=d5&hd&(((gz>bang+4-gx*.12)&face_)|(~face_&(gz>1470))|(gy>-95)&(gz>1420))
back=blobs([((0,-42,1530),(88,56,90)),((0,-36,1450),(92,46,90)),((0,-22,1370),(86,34,90)),((52,-62,1450),(34,40,95)),((-52,-62,1450),(34,40,95))])
hm|=back&(gy>-110)&~ndi.binary_erosion(base,B,3); hm=ndi.binary_closing(hm,B,2); R['hair_m']=surf(shell(hm,2.2),lo,r,8000,.42)
# 子宮、卵巢（raw 座標 → 用 sd 的工具，軸換一下）
g=sd.G((-90,770,-20),(90,930,150),1.2); T=lambda p:(p[0],p[2],-p[1]); f=g.new()
g.cap(f,T((0,-62,815)),T((0,-72,850)),8,12,6); g.ell(f,T((0,-84,878)),(25,17,16),14)
R['uterus']=g.mesh(f,1400); f=g.new()
for s in (-1,1):
    P=sd.spline([T((s*20,-84,888)),T((s*36,-82,898)),T((s*52,-74,893)),T((s*60,-66,876))],8); g.tube(f,P,np.linspace(3.2,4.6,len(P)).tolist(),1); 
    for a in range(-2,3): g.cap(f,P[-1],P[-1]+np.array([s*3+a*2.6,-7,a*1.5]),2.2,1,1.5)
R['tubes']=g.mesh(f,1500); f=g.new()
for s in (-1,1): g.ell(f,T((s*50,-66,866)),(10,7,7),0,(0,0,s*20))
R['ovary']=g.mesh(f,700)
for k in ('uterus','tubes','ovary'): v,t=R[k]; R[k]=(np.stack([v[:,0],-v[:,2],v[:,1]],1),t)
# 寶寶：側面蜷起來，頭朝下（自己的座標）
g=sd.G((-120,-150,-75),(120,150,75),1.6); f=g.new(); S=lambda f,*a,**k:[g.cap(f,*a,**k),g.cap(f,*[np.array(q)*[1,1,-1] if hasattr(q,'__len__') else q for q in a],**k)]
g.ell(f,(4,-78,0),(47,44,40)); g.ell(f,(30,-66,0),(27,28,29),10); g.ell(f,(53,-76,0),(6.5,6,6.5),5); g.ell(f,(48,-56,0),(11,8,13),8)
g.cap(f,(-14,-40,0),(-24,-22,0),19,24,10); g.cap(f,(-24,-22,0),(-37,28,0),32,37,12); g.cap(f,(-37,28,0),(-18,70,0),37,33,12)
S(f,(-12,66,16),(47,42,25),20,14,k=8); S(f,(47,42,25),(22,86,20),14,9.5,k=4); S(f,(22,86,20),(41,97,20),8.5,6.5,k=5)
S(f,(-22,-20,26),(20,2,36),11.5,9,k=6); S(f,(20,2,36),(43,-28,24),9,7,k=3); S(f,(43,-28,24),(50,-37,18),8,6,k=3)
S(f,(-4,-74,39),(-6,-68,41),7,6,k=3)
R['baby']=g.mesh(f,11000,.7); f=g.new(); 
P=sd.spline([(0,22,0),(28,14,0),(40,8,14),(66,30,22),(62,66,10),(34,112,-6),(-6,110,-14),(-34,112,-10)],14); n=len(P); tw=np.arange(n)*.75; Q1=P+np.stack([np.cos(tw)*2.2,np.sin(tw)*1.6,np.sin(tw)*2.2],1); Q2=P-np.stack([np.cos(tw)*2.2,np.sin(tw)*1.6,np.sin(tw)*2.2],1); g.tube(f,Q1,3.4,1); g.tube(f,Q2,3.4,1)
R['cord']=g.mesh(f,3600,.5); f=g.new(); g.ell(f,(-46,124,-12),(50,13,44),0,(0,0,18)); R['placenta']=g.mesh(f,1100,.8)
pickle.dump(R,open('fem.pkl','wb')); print({k:len(t) for k,(v,t) in R.items()})
