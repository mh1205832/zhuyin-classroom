import pickle,json,gzip,numpy as np,struct
Q=.06
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
zz=np.arange(-40,1700,1.); hs=1+.3*ss(1425,1490,zz); lg=.8+.2*ss(700,900,zz); zm=np.cumsum(hs*lg)
def warp(v):  # 頭大一點、腿短一點，看起來像小朋友
    v=v.astype(float).copy(); s=np.interp(v[:,2],zz,hs); v[:,0]*=s; v[:,1]=-95+(v[:,1]+95)*s
    a=ss(150,260,np.abs(v[:,0]))*ss(500,650,v[:,2])*(1-ss(1000,1300,v[:,2])); v[:,2]=np.interp(v[:,2],zz,zm); return v
TOP=np.interp(1650,zz,zm)
def pack(R,path,extra,raw3=()):
    H={}; P=[]; off=0
    for n,(v,t) in R.items():
        t=np.asarray(t).reshape(-1,3); v=np.asarray(v,float); fl=t.ravel(); u,first=np.unique(fl,return_index=True); order=u[np.argsort(first)]; mp=np.zeros(len(v),int); mp[order]=np.arange(len(order)); v=v[order]; t=mp[t]
        c=v.mean(0); q=v-c
        if np.einsum('ij,ij->i',q[t[:,0]],np.cross(q[t[:,1]],q[t[:,2]])).sum()<0: t=t[:,[0,2,1]]
        if n in raw3: w=v
        else: v=warp(v); w=np.stack([v[:,0],v[:,2]-TOP/2,-v[:,1]-90],1)
        q=np.round(w/Q).astype(np.int32); dq=np.diff(q,axis=0,prepend=0*q[:1]).astype(np.int16).T.ravel(); fl=t.ravel().astype(np.int32); di=np.diff(fl,prepend=0).astype(np.int32); assert abs(di).max()<32768
        b=lambda a:np.concatenate([a.view(np.uint8)[0::2],a.view(np.uint8)[1::2]]).tobytes(); x=b(dq)+b(di.astype(np.int16)); H[n]=[len(v),len(t),off]; off+=len(x); P.append(x)
    j=json.dumps({**extra,'q':Q,'p':H},separators=(',',':')).encode(); raw=struct.pack('<I',len(j))+j+b''.join(P); z=gzip.compress(raw,9,mtime=0); open(path,'wb').write(z); print(path.split('/')[-1],len(raw),len(z),sum(h[1] for h in H.values()))
if __name__=='__main__':
    R=pickle.load(open('parts.pkl','rb')); R.update(pickle.load(open('skin.pkl','rb'))); VR,VJ=pickle.load(open('ves.pkl','rb')); R.update(VR)
    fc={k:[round(float(a),1) for a in (lambda w:(w[0,0],w[0,2]-TOP/2,-w[0,1]-90))(warp(np.array([p])))] for k,p in json.load(open('face.json')).items()}
    pack(R,'/home/claude/repo/body3d.bin',{'face':fc,'vp':VJ}); 
    FR=pickle.load(open('fem.pkl','rb')); FR['cord2']=FR.pop('cord'); pack(FR,'/home/claude/repo/body3d-f.bin',{},('baby','cord2','placenta'))
