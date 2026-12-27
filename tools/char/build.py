# 練字區的字表：常見字分六個年級（字頻：rime-essay；注音、部首、筆畫：教育部重編國語辭典；英文：CC-CEDICT, CC BY-SA）
# 每個年級的字數參考十二年國教課綱（低年級會寫 700 字、中年級累計 1200 字、高年級累計 2200 字）。不是哪一家課本的生字表。
import json,re,subprocess,math
HAN=re.compile(r'^[\u4e00-\u9fff]+$'); D={}; RAD={}; ST={}
for e in json.load(open('/home/claude/src/moe/dict-revised.json')):
    t=e['title']
    if len(t)==1 and e.get('radical'): RAD.setdefault(t,e['radical']); ST.setdefault(t,int(e.get('stroke_count') or 99))
    for h in e.get('heteronyms',[]):
        if h.get('bopomofo'): D.setdefault(t,[]).append(re.sub(r'\s+',' ',h['bopomofo'].replace('　',' ')).strip())
W={}
for l in open('/tmp/re/essay.txt'):
    a=l.rstrip('\n').split('\t')
    if len(a)>1 and HAN.match(a[0]) and len(a[0])<5: W[a[0]]=float(a[1])
F={}
for w,f in W.items():
    for c in w: F[c]=F.get(c,0)+f
RK={c:i+1 for i,(c,_) in enumerate(sorted(F.items(),key=lambda x:-x[1]))}
C=json.loads(subprocess.run(['node','-e',"global.window={};require('/home/claude/repo/lessons.js');const o=[];window.COURSE.slice(0,7).forEach((l,g)=>l.lessons.forEach(L=>(L.w||[]).forEach(w=>o.push([g,(w.t||[]).map(x=>x[0]).join(''),(w.t||[]).map(x=>x[1]).join(' '),w.en||'']))));console.log(JSON.stringify(o))"],capture_output=True,text=True).stdout)
CG={}
for g,w,z,e in C:
    for c in w: CG.setdefault(c,g)
G1='一二三四五六七八九十百人大小上下左右中天地日月水火木山石田土雨風雲口耳目手足頭心牙爸媽哥姐弟妹爺奶我你他她們好早安晚愛家門書筆字車花草樹葉果貓狗鳥魚牛羊馬豬雞鴨兔紅黃藍綠白黑來去走跑跳坐看聽說讀寫吃喝玩笑哭開關有沒在不是的了個也和多少老師同學校友男女生名王冬春夏秋今明年點分半前後裡外東西南北方長高快樂飛入出回衣米飯菜瓜茶球紙刀力工本朵片包瓶張太空星光電'
BAD=set('死殺屍毒妓淫姦娼賭嫖槍炸砍虐裸奸屎尻屌爛癌墳墓葬骸斃勒綁匪暴邪妖魔咒罵恨仇煙菸酒賤婊褻匿汙孽戮戕')
BW=set('性交 上床 做愛 情婦 同居 自殺 性感 胸部 乳房 下體 肉體 強姦 賣淫 小姐 台獨 共匪 共黨 政黨 總統 立委 選舉 中共 國民黨 民進黨 革命 戰爭 軍隊 武力 攻擊 血腥 尿道 陰道 屁股 他媽 你媽 她媽 我靠 靠北 大陸 解放 統一 獨立 分手 離婚 外遇 小三 三級 處女 大便 發騷 射精 高潮 色情 情色 慾望 下流 變態 上吊 下海 男女 發洩 女色 好色 色狼 黑道 流產 墮胎'.split())
OUT=set('昇乃崗薦勺丰沂听侷茨汛祁亥邵沽莉于俱洛孜杭甸范浙沁姜咸俺狄湘圭佣胺氨苯氯氫埃耶仕卯余坤邑阜娜伽莎朴剋夸芯弔賬妳嗯嘛兀軋肋貞夭俄伊扎扛桿杆粘氏艾纔吱匡赫呂赴虫喫佈云沈兇弗圳佬夥么杰曰溼盃并兮傢絃脣戊丕廿妮汝吁姚尸屁尿啥嘟几丑台札胎孕奴咱俊倆咯唉哎喲姚甫韋柯韓魯曹趙劉吳趙孟瑪瑞薩佐扒捐盯兆罕僅冗侯倫匈嫖蒙戈萊歐茲迪妥姆鎮屯唔婁仔嗎'.replace('嗎','').replace('歐','').replace('蒙','').replace('仔',''))
LATE=set('性企治者至資此戶設乎亡務司端省基底任制縣區烏及元夫民論即貝叉末零或典核缸員致士管傳建應系需術絕滅義似具防界爭雖驗密戰捷究級股低費軍算彈投商破詞價研政晶強據巴法業運象結意主加正作指已而因可以之成化情治計理定記全於再最經但')
cand=[c for c in sorted(F,key=lambda c:RK[c])[:3600] if c in D and c in ST and c not in BAD and c not in OUT]
def sc(c):
    s=math.log(RK[c])+ST[c]*.075
    if c in CG: s-= [2.2,2.2,1.7,1.2,.8,.5,.3][CG[c]]
    if c in LATE: s+=1.6
    return s
o=sorted(cand,key=sc); L=[[]for _ in range(6)]; L[0]=list(dict.fromkeys(G1)); L[0]=[c for c in L[0] if c in D]; used=set(L[0])
for g,n in enumerate((300,400,250,250,500,500)):
    for c in o:
        if len(L[g])>=n: break
        if c not in used: L[g].append(c); used.add(c)
GR={c:g for g in range(6) for c in L[g]}
def tone(z): z=z.strip(); return z[1:]+'˙' if z.startswith('˙') else z
ZW=json.loads(subprocess.run(['node','-e',"global.window={};require('/home/claude/repo/zyword.js');const o={};window.ZYWORD.w.split('|').forEach(l=>{const a=l.split(' ');o[a[0]]=a.slice(1)});console.log(JSON.stringify(o))"],capture_output=True,text=True).stdout)
for g,w,z,e in C:
    if HAN.match(w) and len(z.split())==len(w): ZW.setdefault(w,z.split())
CH={}
for g_ in subprocess.run(['node','-e',"global.window={};require('/home/claude/repo/zyword.js');console.log(window.ZYWORD.c)"],capture_output=True,text=True).stdout.split():
    m=re.match(r'^([ㄅ-ㄩˊˇˋ˙]+)(.+)$',g_)
    if m:
        for h in m[2]: CH[h]=tone(m[1])
OV={}
import os
if os.path.exists('/home/claude/repo/tools/char/words.txt'):
    for l in open('/home/claude/repo/tools/char/words.txt',encoding='utf8'):
        for t in l.strip().split(' ; '):
            m=re.match(r'^(.)=([^,]+),?(.*)$',t.strip())
            if m: OV.setdefault(m[1],[]).append((m[2],m[3]))
NOW=set('勃起 乳頭 性慾 貞操 勾引 扯淡 扯皮 自焚 喪生 幹掉 軟件 視頻 打印 幹活 泄露 屏幕 酸奶 智能 質量 信息 食堂 鬼子 小鬼 應聘 山芋 噴子 人渣 尤物 豬肚 魚肚 網絡 仿佛 渠道 土豪 夭壽 夭殤 馬甲 縣城 乾隆 阿門 弓背 金陵 丹田 阿斗 入托 塗乙 乙酸 啊呀 哎呀 少艾 婆娘 排卵 卵巢 乳腺 惡臭 口臭 戰術 黨員 黨校 殖民 人蛇 株連 病株 于歸 飯桶 丙酮 丙烷 分手 仿佛 領導 復習 復蘇 小姐 王八 三七 口吃 吧女 吧唧 狗肉 三五 五色 六合 九州 四方 大米 高校 合同 大媽 老爺 妹子 弟子 男性 女性 個性 肉眼 頭皮 不想 就是 就要 很是 不會 不到 不知 之內 其他 是的 那是 中的 沒了 外包 當年 跑路 菜鳥 豬油 毛豬 四大 五金 九天 個人 水平 土木 風雲 把手 把頭 網咖 寶馬 百度 三星 中山 沙場 二手 相思 遊子 項羽 關羽 泰山 小犬 犬牙 人工 上來 出名 中人 三角 老子 天子 天下 上海 北京 南京 廣東 四川 日光 日子 主席 黃金 口水 一時 大陸 人馬 小子 老二 上天 中年 明星 出道 男子 女人 男人 女子 花生 高利 長安 王子'.split())-set('花生 日光 日子 明星 王子 黃金 上來 一時 人工 三角'.split())
def bopo(w):
    r=D.get(w)
    if w in ZW: b=[tone(x) for x in ZW[w]]
    elif not r or len(set(r))>1: return None
    else: b=[tone(x) for x in r[0].split(' ')]
    if len(b)!=len(w): return None
    for i,c in enumerate(w):
        nx=b[i+1] if i+1<len(b) else ''
        if c=='不' and b[i]=='ㄅㄨˋ' and 'ˋ' in nx: b[i]='ㄅㄨˊ'
        if c=='一' and nx and b[i]=='ㄧ' and (i==0 or w[i-1] not in '第十') and nx[-1]!='˙': b[i]='ㄧˊ' if 'ˋ' in nx else 'ㄧˋ'
    return b
ced=json.load(open('/tmp/cd/package/cedict.json')); EN={}
def gl(ds):
    for d in ds:
        d=re.sub(r'\([^)]*\)|\[[^\]]*\]','',d).strip(' ,;')
        if not d or re.search(r'variant of|surname|see |abbr|CL:|used in|[\u4e00-\u9fff]|classifier|Taiwan pr|old form|radical|dialect|vulgar|sex|slang',d,re.I): continue
        d=re.split(r'[;,/]',d)[0].strip()
        if 1<len(d)<=26: return d
    return ''
for e in ced:
    t=e.get('traditional') or e.get('trad'); ds=e.get('english') or e.get('definitions') or []
    if not t: continue
    q=gl(ds)
    if q and t not in EN: EN[t]=q
CW={}
for g,w,z,e in C:
    if len(w) in(2,3) and HAN.match(w) and w in D:
        for c in set(w): CW.setdefault(c,[]).append((w,e))
IDX={}
for w,f in W.items():
    if len(w)==2 and w in D and w not in BW and w not in NOW and w in EN and (EN[w][0].islower() or EN[w].split(' ')[0] in ('Taiwan','Japan','January','February','March','April','May','June','July','August','September','October','November','December','English','Chinese','Christmas','Internet','TV','Sunday','Monday')) and not set(w)&BAD and w in EN and w[0]!=w[1]:
        for c in set(w): IDX.setdefault(c,[]).append((f,w))
for v in IDX.values(): v.sort(reverse=True)
ZF={'累':'ㄌㄟˋ','挑':'ㄊㄧㄠ','地':'ㄉㄧˋ','長':'ㄔㄤˊ','了':'ㄌㄜ˙','的':'ㄉㄜ˙','得':'ㄉㄜˊ','著':'ㄓㄜ˙','嗎':'ㄇㄚ˙','呢':'ㄋㄜ˙','吧':'ㄅㄚ˙','都':'ㄉㄡ','還':'ㄏㄞˊ','和':'ㄏㄢˋ','要':'ㄧㄠˋ','這':'ㄓㄜˋ','那':'ㄋㄚˋ','沒':'ㄇㄟˊ'}
EF={'地':'ground','石':'stone','足':'foot','土':'soil','中':'middle','的':'(of)','了':'(done)','場':'place','里':'village','湯':'soup','遊':'to travel','論':'to discuss','度':'degree','處':'place','別':'other','次':'time (once)','占':'to take up','偶':'by chance'}
def bo(w): # 自己寫的詞，辭典裡沒有的，一個字一個字標，再變調
    b=bopo(w)
    if b: return b
    b=[ZF.get(c) or CH.get(c) or '?' for c in w]
    for i in range(len(w)):
        for n in (3,2):
            q=bopo(w[i:i+n]) if len(w[i:i+n])==n else None
            if q: b[i:i+n]=q; break
    for i,c in enumerate(w[:-1]):
        if c=='不' and 'ˋ' in b[i+1]: b[i]='ㄅㄨˊ'
        if c=='一' and w[i+1]!='百' : b[i]='ㄧˊ' if 'ˋ' in b[i+1] else 'ㄧˋ'
    return b
out=[]; seen=set(); LOG=[]
for g in range(6):
    R=[]
    for c in L[g]:
        z=ZF.get(c) or CH.get(c) or [tone(x.split(' ')[0]) for x in D[c]][0]
        def ok(w):
            b=bopo(w); return b and (b[w.index(c)]==z or c in '一不' or c in '子頭麼爸媽')
        ws=[(w,e) for w,e in OV.get(c,[])]; src='o' if ws else ''
        if not ws:
            for w,e in CW.get(c,[]):
                if e and ok(w) and all(GR.get(x,9)<=g+1 for x in w): ws.append((w,e)); src='c'; break
        if len(ws)<2:
            pool=[(math.log(f+1)-1.3*max(0,max(GR.get(x,7) for x in w)-g)-(.8 if w in seen else 0),w) for f,w in IDX.get(c,[])[:80]]
            for _,w in sorted(pool,reverse=True):
                if len(ws)>=2: break
                if w not in [x[0] for x in ws] and ok(w): ws.append((w,EN[w]))
        for w,_ in ws: seen.add(w)
        LOG.append((g,c,src,ws,z))
        R.append('|'.join([c,z,RAD[c].strip(),str(ST[c])]+[f"{w},{' '.join(bo(w))},{e.replace(',',' ').replace('|',' ') if k==0 and (g<4 or src) else ''}" for k,(w,e) in enumerate(ws)]))
    out.append(R)
open('/home/claude/repo/hzdata.js','w').write('/* 練字區字表，由 tools/char/build.py 產生。字頻 rime-essay；注音部首筆畫：教育部重編國語辭典；英文：CC-CEDICT (CC BY-SA 4.0) */\nwindow.HZD='+json.dumps(['\n'.join(r) for r in out],ensure_ascii=False)+';\n')
import sys
a=sys.argv[1] if len(sys.argv)>1 else ''
if a: print(' '.join(c+z+(':'+'/'.join(w+('='+e if k==0 and x!='c' and g<4 else '') for k,(w,e) in enumerate(ws)) if ws else ':無') for g,c,x,ws,z in LOG if str(g) in a and x!='o'))
print('缺音',[c for g,c,x,ws,z in LOG if any('?' in bo(w) for w,_ in ws)])
