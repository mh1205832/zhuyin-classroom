import pickle
from bl import *
R=pickle.load(open('parts.pkl','rb')); c='coronary|interventricular|cardiac vein|veins of left|anterior cardiac'
a=find('aorta|artery',c+'|pulmonary')+find('pulmonary vein'); v=find('vein|vena cava',c+'|pulmonary')+find('pulmonary artery')
R['artery']=make(a,1.1,.7,11000); R['vein']=make(v,1.1,.7,11000); pickle.dump(R,open('parts.pkl','wb')); print({k:len(R[k][1]) for k in ('artery','vein')})
