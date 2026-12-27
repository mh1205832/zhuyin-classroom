# 牙齒：嘴巴裡的牙（BodyParts3D，放大十倍、下巴打開）＋一顆切開的大臼齒（自己捏的）
from bl import *; import sd,re,pickle; from export import pack
R={}; n={}
def out(v,low):
    w=np.stack([v[:,0]*10+3,(v[:,2]-1469)*10,(-v[:,1]-155)*10],1)
    if low: a=np.radians(20); h=np.array([0,330.,-900.]); q=w-h; c,s=np.cos(a),np.sin(a); w=np.stack([q[:,0],q[:,1]*c-q[:,2]*s,q[:,1]*s+q[:,2]*c],1)+h
    return w
for k in find('incisor tooth|canine tooth|premolar tooth|molar tooth'):
    s=N[k]; side='R' if 'right' in s else 'L'; j='l' if 'lower' in s else 'u'
    ty='i1' if 'central' in s else 'i2' if 'lateral' in s else 'c1' if 'canine' in s else ('p' if 'premolar' in s else 'm')+('1' if 'first' in s else '2')
    v,t=make([k],.22,.8,900); R[f't_{j}{side}_{ty}']=(out(v,j=='l'),t)
for k,j in (('FMA59763','u'),('FMA59764','l')):  # 牙齦：把牙根也包起來，看起來才自然
    ks=[q for q in find('incisor tooth|canine tooth|premolar tooth|molar tooth') if ('lower' in N[q])==(j=='l')]; r_=.45; lo,dim=grid(ks+[k],r_,10); G_=vox([k],r_,lo,dim); t_=vox(ks,r_,lo,dim); z=lo[2]+np.arange(dim[2])*r_; y=lo[1]+np.arange(dim[1])*r_
    line=(1480.5 if j=='u' else 1459)+np.interp(y,[-185,-140],[0,5]); Z_,Y_=np.meshgrid(z,line,indexing='xy'); m=(Z_>Y_) if j=='u' else (Z_<Y_-3); S_=ndi.generate_binary_structure(3,1); root=ndi.binary_dilation(t_&m[None],S_,3)
    o=ndi.binary_closing(G_|root,ndi.generate_binary_structure(3,2),5); v,t=surf(ndi.gaussian_filter(o.astype(np.float32),1.6),lo,r_,7000,.45); R['gum_'+j]=(out(v,j=='l'),t)
gt=sd.G((-200,-560,-460),(200,-60,120),8); f=gt.new(); gt.ell(f,(0,-330,-200),(135,52,250),0,(38,0,0)); R['tongue']=gt.mesh(f,2200)
g=sd.G((-330,-420,-190),(330,330,190),6); T=lambda y:y
def crown(o=0):
    f=g.new(); g.ell(f,(0,130,0),(172+o,112+o,140+o),0)
    for x in (-1,1):
        for z in (-1,1): g.ell(f,(x*88,196,z*62),(74+o,62+o,62+o),46)
    g.ell(f,(0,30,0),(128+o,90+o,104+o),50); return f
f=crown(); 
root=lambda f,o,k: [g.tube(f,sd.spline([(s*62,20,0),(s*84,-90,0),(s*92,-210,0),(s*74,-318,0)],6),np.interp(np.linspace(0,1,19),[0,.5,1],[84+o,56+o,22+o]).tolist(),k) for s in (-1,1)]
X,Y,Z=np.meshgrid(g.x,g.y,g.z,indexing='ij',sparse=True)
enamel=np.maximum(f,-(Y-(18-0*X))); d=crown(-34); root(d,0,40); cut=np.maximum(crown(0),-1e3); 
body=g.new(); root(body,0,40); g.ell(body,(0,20,0),(122,70,98),40); dent=np.minimum(d,np.maximum(body,Y-30)); R['dentin']=g.mesh(dent,6000); R['enamel']=g.mesh(np.maximum(enamel,-(dent-1)),8000)
p=g.new(); g.ell(p,(0,78,0),(66,44,44),0); [g.ell(p,(s*46,112,0),(20,34,22),22) for s in (-1,1)]; [g.tube(p,sd.spline([(s*44,60,0),(s*80,-90,0),(s*90,-210,0),(s*76,-306,0)],6),np.interp(np.linspace(0,1,19),[0,.3,1],[24,15,9]).tolist(),20) for s in (-1,1)]; R['pulp']=g.mesh(p,2600)
tooth=np.minimum(dent,crown(0)); gx=np.abs(X); topg=22+44*np.clip((gx-120)/110,0,1)-0*Z; gum=np.maximum(np.maximum(Y-topg,-(Y+70)),np.maximum(gx-300,np.abs(Z)-160)); gum=np.maximum(gum,-(tooth-3)); R['gum']=g.mesh(gum,4200)
bone=np.maximum(np.maximum(Y+69,-(Y+400)),np.maximum(gx-300,np.abs(Z)-160)); bone=np.maximum(bone,-(tooth-7)); R['jbone']=g.mesh(bone,5000)
for i,(c,a) in enumerate([((14,238,10),(38,42,36)),((16,206,12),(54,74,46)),((16,176,12),(66,108,54))]): f=g.new(); g.ell(f,c,a,0); f=np.maximum(f,tooth-3); R[f'decay{i+1}']=g.mesh(f,1300)
C=lambda k:(R[k][0].min(0)+R[k][0].max(0))/2
pack(R,'/home/claude/repo/b3-teeth.bin',{},set(R)); print({k:(np.round(v.min(0)).tolist(),np.round(v.max(0)).tolist()) for k,(v,t) in R.items() if k[:3] in('gum','ena','den','t_u')})
