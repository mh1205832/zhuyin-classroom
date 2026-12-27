from build import *
r=3.0; ks=['FMA7163']; lo,dim=grid(ks,r,14); B=ndi.generate_binary_structure(3,1)
o=vox(ks,r,lo,dim); raw=o.copy()
inn=vox([k for k in mus if k in S]+[k for k in sk+ul+ll]+F('lobe of|liver|vertebra$'),r,lo,dim)
o|=ndi.binary_dilation(inn,B,1); o=ndi.binary_closing(np.pad(o,20),B,5)[20:-20,20:-20,20:-20]
for ax in (2,0,1,2):
    m=np.moveaxis(o,ax,0)
    for i in range(m.shape[0]): m[i]=ndi.binary_fill_holes(m[i])
l,n=ndi.label(o); c=np.bincount(l.ravel()); c[0]=0; o=l==c.argmax(); np.savez_compressed('skin.npz',o=o,lo=lo,raw=ndi.binary_closing(raw,B,1))
