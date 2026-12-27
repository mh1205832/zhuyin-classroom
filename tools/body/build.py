import sys; sys.path.insert(0,'/home/claude/src/body')
from bl import *; import json,time,pickle
from multiprocessing import Pool
F=find; B1=ndi.generate_binary_structure(3,1)
mus=[k for k in C['FMA72954'] if k in S]; cy={}
def cent(k):
    t=stl(k); return t.mean((0,1)),t.min((0,1)),t.max((0,1))
def mgroups():
    G=collections.defaultdict(list)
    for k in mus:
        c,lo,hi=cent(k); n=N.get(k,'');
        side='R' if c[0]<0 else 'L'
        if re.search('intercost|levator(es)? cost|transversus thoracis|pubococ|iliococ|puborect|coccyg|sphincter|diaphragm|tendinous|obturator|rotator|interspin|intertrans|multifid|longus c|scalen|rectus capitis|obliquus|pterygoid|psoas|iliacus|quadratus lumb|transversus abd|internal oblique|papill|septum|pyramidalis|vocal|cricoid|aryt|gemell|pirif|quadratus fem|semispinalis|spinalis|longissimus|iliocost',n): 
            if re.search('longissimus|iliocostalis|spinalis thor|semispinalis',n): G['m_back'].append(k)
            continue
        if re.search('trapez|latissimus|rhomboid|serratus post|splenius|levator scap|teres|infraspin|supraspin|subscap',n) and 'carp' not in n: G['m_back'].append(k)
        elif re.search('pectoral|subclavius|serratus ant',n): G['m_chest'].append(k)
        elif re.search('rectus abdominis|external oblique|linea alba',n): G['m_belly'].append(k)
        elif re.search('deltoid',n): G['m_arm'+side].append(k)
        elif re.search('gluteus|tensor fasc',n): G['m_hip'].append(k)
        elif c[2]>1385 and abs(c[0])<110: G['m_face'].append(k)
        elif abs(c[0])>150 and c[2]>650: G['m_arm'+side].append(k)
        elif c[2]>470: G['m_thigh'+side].append(k)
        else: G['m_calf'+side].append(k)
    G['m_belly']+=F('linea alba'); return G
def rib(): return sorted(k for k in C['FMA7480'] if k in S)
sk=[k for k in C['FMA46565'] if k in S]; ul=[k for k in C['FMA24139'] if k in S]; ll=[k for k in C['FMA24140'] if k in S]
def sel(ks,rx,ex=None,s=0): return [k for k in ks if re.search(rx,N[k]) and not(ex and re.search(ex,N[k])) and (s==0 or cent(k)[0][0]*s>0)]
teeth=F('tooth$'); up=[k for k in teeth if 'upper' in N[k]]; lowt=[k for k in teeth if 'lower' in N[k]]
br=[k for k in C['FMA50801'] if k in S]
J={}
def add(n,ks,r,s,t,**o):
    ks=[k for k in ks if k in S]
    if not ks: print('EMPTY',n); return
    J[n]=(ks,r,s,t,o)
# 骨頭
add('b_skull',[k for k in sk if k!='FMA52748' and 'hyoid' not in N[k]]+F('nasal cart')[:0],1.5,.9,9000)
add('b_jaw',['FMA52748'],1.3,.9,2600); add('b_teeth',teeth,.9,.7,5000)
add('b_spine',sorted(set([k for k in C['FMA13478'] if k in S]+F('vertebra$|^atlas|^axis|sacrum|coccyx'))),1.7,.8,14000)
add('b_ribs',rib()+F('costal cart|sternum|manubrium|xiphoid|rib$'),1.8,.8,14000)
for s,c in ((-1,'R'),(1,'L')):
    add('b_shoulder'+c,sel(ul,'clavicle|scapula',None,s),1.7,.8,3600)
    add('b_arm'+c,sel(ul,'humerus|radius|ulna',None,s),1.7,.8,3600)
    add('b_hand'+c,sel(ul,'','clavicle|scapula|humerus|radius|ulna',s),1.1,.7,5600)
    add('b_thigh'+c,sel(ll,'femur|patella',None,s),1.9,.9,3200)
    add('b_shin'+c,sel(ll,'tibia|fibula',None,s),1.8,.8,3000)
    add('b_foot'+c,sel(ll,'','femur|patella|tibia|fibula|hip bone',s),1.4,.7,5600)
add('b_hip',sel(ll,'hip bone')+[],1.8,.9,5200)
# 器官
add('brain_f',[k for k in br if re.search('frontal gyr|precentral',N[k])]+F('orbital gyri|gyri straight'),1.2,.6,9000)
add('brain_p',[k for k in br if re.search('postcentral|supramarginal|angular|parietal lobule',N[k])],1.2,.6,7000)
add('brain_t',[k for k in br if re.search('temporal gyr|fusiform',N[k])],1.2,.6,6500)
add('brain_o',[k for k in br if re.search('occipital',N[k])],1.2,.6,4000)
add('cerebellum',['FMA67944'],1.1,.6,6000)
add('brain_mid',F('corpus callosum|cingulate gyrus|white matter|septum pell|insula'),1.2,.7,7000)
add('hippo',F('hippocampus|parahippocampal|amygdala'),1,.7,2600)
add('thal',F('thalamus|caudate|putamen|globus|hypothal'),1,.7,2600)
add('stem',F('^pons|medulla|midbrain|colliculus$|peduncle of mid'),1,.7,2400)
add('cord',F('central canal of spinal'),1,1,2000,grow=4)
add('eyes',['FMA12513']+F('optic nerve|optic chiasm'),.7,.7,2600)
add('gullet',['FMA7131'],1.1,.8,1800); add('windpipe',F('^trachea|^bronchus|thyroid cart|cricoid'),1.1,.8,3800)
add('lungR',F('lobe of right lung|middle lobe'),1.8,.8,6000); add('lungL',F('lobe of left lung'),1.8,.8,5600)
add('heart',['FMA7274']+F('interventricular septum'),1,.8,9000)
add('liver',['FMA7197'],1.8,1,4200); add('gall',['FMA7202'],1,.8,700); add('stomach',['FMA7148'],1.5,1,3000)
add('spleen',['FMA7196'],1.4,1,1200); add('pancreas',F('^pancreas'),1.1,.8,1700)
add('smallgut',F('duodenum|jejunum|ileum'),1.4,.7,14000); add('biggut',F('^colon, nsn|rectum|appendix'),1.6,.8,9000)
add('kidneyR',['FMA7204'],1.2,.9,1500); add('kidneyL',['FMA7205'],1.2,.9,1500); add('ureter',F(' ureter'),1,.7,1500); add('bladder',['FMA15900'],1.2,1,1300)
add('dia',['FMA13295'],1.7,.7,5000)
cor='coronary|septal branch|cardiac v|interventricular|left ventricle|marginal|posterolateral'
add('artery',F('aorta|artery',cor),1.1,.7,11000); add('vein',F('vein|vena cava',cor),1.1,.7,11000); add('corA',F('coronary artery|interventricular branch',None),.8,.6,3600)
for n,ks in mgroups().items(): add(n,ks,1.9 if n!='m_face' else 1.4,.75,{'m_back':11000,'m_chest':6000,'m_belly':6000,'m_hip':5000,'m_face':12000}.get(n,8500 if 'arm' in n else 7000))
def run(a):
    n,(ks,r,s,t,o)=a; t0=time.time(); v,f=make(ks,r,s,t,**o); return n,v,f,len(ks),time.time()-t0
if __name__=='__main__':
    for k in J: J[k]=J[k]
    R={}
    with Pool(2) as p:
        for n,v,f,m,dt in p.imap_unordered(run,sorted(J.items(),key=lambda x:-len(x[1][0]))): R[n]=(v,f); print(n,m,len(v),len(f),round(dt,1),flush=True)
    pickle.dump(R,open('parts.pkl','wb')); print('tris',sum(len(f) for v,f in R.values()))
