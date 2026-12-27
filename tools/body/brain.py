from build import *; import pickle
P={k:J[k][0] for k in ('brain_f','brain_p','brain_t','brain_o')}; P['brain_f']=P['brain_f']+F('precentral gyrus$'); r=1.2
allk=sum(P.values(),[])+J['brain_mid'][0]; lo,dim=grid(allk,r,8); B=ndi.generate_binary_structure(3,1)
O={k:vox(v,r,lo,dim) for k,v in P.items()}; mid=vox(J['brain_mid'][0],r,lo,dim); U=np.logical_or.reduce(list(O.values()))
lab=np.zeros(dim,np.uint8)
for i,k in enumerate(O): lab[O[k]&(lab==0)]=i+1
dist,ix=ndi.distance_transform_edt(lab==0,return_indices=True); near=lab[tuple(ix)]
cl=ndi.binary_closing(np.pad(U|mid,30),B,24)[30:-30,30:-30,30:-30]
X,Y,Z=[lo[i]+np.arange(dim[i])*r for i in range(3)]; gx,gy,gz=np.meshgrid(X,Y,Z,indexing='ij')
gap=cl&~U&(dist*r>3.2)&(np.abs(gx)>20)
depth=ndi.distance_transform_edt(cl)*r; fold=np.abs(np.sin(gy*.17+np.sin(gz*.13)*1.6)+np.sin(gz*.2+np.sin(gy*.11)*1.4)*.8)
gap&=~((depth<7)&(fold<.42)); gap&=depth>1.5
full=U|gap|mid; full=ndi.binary_closing(full,B,1); R={}
# 左右半球中間留縫
full&=np.abs(gx-0)>1.3
for i,k in enumerate(O):
    m=full&(near==i+1); f=ndi.gaussian_filter(m.astype(np.float32),.75); R[k]=surf(f,lo,r,{'brain_f':12000,'brain_p':8000,'brain_t':7500,'brain_o':5000}[k])
print({k:len(t) for k,(v,t) in R.items()}); A=pickle.load(open('parts.pkl','rb')); A.update(R); pickle.dump(A,open('parts.pkl','wb'))
