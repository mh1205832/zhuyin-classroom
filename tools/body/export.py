import pickle,json,gzip,numpy as np,struct
R=pickle.load(open('parts.pkl','rb')); R.update(pickle.load(open('skin.pkl','rb'))); Q=.06
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
zz=np.arange(-40,1700,1.); hs=1+.3*ss(1425,1490,zz); lg=.8+.2*ss(700,900,zz); zm=np.cumsum(hs*lg)
def warp(v):  # 頭大一點、腿短一點，看起來像小朋友
    v=v.astype(float).copy(); s=np.interp(v[:,2],zz,hs); v[:,0]*=s; v[:,1]=-95+(v[:,1]+95)*s
    a=ss(150,260,np.abs(v[:,0]))*ss(500,650,v[:,2])*(1-ss(1000,1300,v[:,2])); v[:,2]=np.interp(v[:,2],zz,zm); return v
H={}; P=[];off=0; TOP=np.interp(1650,zz,zm); print('高',TOP)
for n,(v,t) in R.items():
    # 重新排頂點：第一次用到的順序，壓縮比較小
    t=np.asarray(t).reshape(-1,3); fl=t.ravel(); u,first=np.unique(fl,return_index=True); order=u[np.argsort(first)]; mp=np.zeros(len(v),int); mp[order]=np.arange(len(order)); v=v[order]; t=mp[t]
    if np.einsum('ij,ij->i',v[t[:,0]],np.cross(v[t[:,1]],v[t[:,2]])).sum()<0: t=t[:,[0,2,1]]
    v=warp(v); w=np.stack([v[:,0],v[:,2]-TOP/2,-v[:,1]-90],1); q=np.round(w/Q).astype(np.int32); dq=np.diff(q,axis=0,prepend=0*q[:1]).astype(np.int16).T.ravel()   # 每軸分開
    fl=t.ravel().astype(np.int32); di=np.diff(fl,prepend=0).astype(np.int32); assert abs(di).max()<32768
    b=lambda a:np.concatenate([a.view(np.uint8)[0::2],a.view(np.uint8)[1::2]]).tobytes()
    x=b(dq)+b(di.astype(np.int16)); H[n]=[len(v),len(t),off]; off+=len(x); P.append(x)
fc={k:[round(float(a),1) for a in (lambda w:(w[0,0],w[0,2]-TOP/2,-w[0,1]-90))(warp(np.array([p])))] for k,p in json.load(open('face.json')).items()}; j=json.dumps({'face':fc,'q':Q,'p':H},separators=(',',':')).encode(); raw=struct.pack('<I',len(j))+j+b''.join(P); z=gzip.compress(raw,9,mtime=0); open('/home/claude/repo/body3d.bin','wb').write(z); print(len(raw),len(z),sum(h[1] for h in H.values()))
