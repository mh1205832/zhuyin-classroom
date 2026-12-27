# 把 *.txt（中文=English，一行一句）和 core.js 合成 ../../gameen.js
import os,glob,json
h=os.path.dirname(os.path.abspath(__file__)); D={}
for f in sorted(glob.glob(h+'/*.txt')):
    for l in open(f,encoding='utf8'):
        l=l.rstrip('\n')
        if '=' not in l: continue
        i=l.index('='); a=l[:i].strip()
        while a and a[-1] in '。！!～~…?？：:，,、 ': a=a[:-1]
        if a: D[a]=l[i+1:].strip()
c=open(h+'/core.js',encoding='utf8').read().replace('/*DICT*/','`'+'\n'.join(f'{k}={v}' for k,v in D.items()).replace('\\','\\\\').replace('`','\\`').replace('${','\\${')+'`',1)
open(h+'/../../gameen.js','w',encoding='utf8').write(c); print(len(D),'句',len(c)//1024,'KB')
