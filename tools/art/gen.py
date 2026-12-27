# 產生 repo/art.css：早期四十幾款遊戲的場景和質感（v325）。改場景就改這支再重跑。
import random,urllib.parse,re
U=lambda s:"url(\"data:image/svg+xml,"+urllib.parse.quote(re.sub(r'\s+',' ',s),safe="/:=,;()' <>-.+*!~")+"\")"
U=lambda s:'url("data:image/svg+xml,'+re.sub(r'\s+',' ',s).replace('"',"'").replace('%','%25').replace('#','%23').replace('<','%3C').replace('>','%3E')+'")'
def svg(b,defs='',w=1000,h=1000): return U(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" preserveAspectRatio="xMidYMax slice">{"<defs>"+defs+"</defs>" if defs else ""}{b}</svg>')
g=lambda i,*c:f'<linearGradient id="{i}" x1="0" y1="0" x2="0" y2="1">'+''.join(f'<stop offset="{k/(len(c)-1):.2f}" stop-color="{x}"/>' for k,x in enumerate(c))+'</linearGradient>'
R=random.Random(7)
def cloud(x,y,s,c='#fff',o=.9): return f'<g transform="translate({x} {y}) scale({s})" fill="{c}" opacity="{o}"><circle cx="0" cy="0" r="34"/><circle cx="42" cy="-16" r="44"/><circle cx="92" cy="-4" r="36"/><circle cx="126" cy="8" r="24"/><rect x="-32" y="0" width="180" height="32" rx="16"/></g>'
def tree(x,y,s,a='#6FAE6B',b='#8CC583',t='#A67C52'): return f'<g transform="translate({x} {y}) scale({s})"><ellipse cx="0" cy="4" rx="46" ry="9" fill="#0000001a"/><rect x="-8" y="-52" width="16" height="56" rx="6" fill="{t}"/><circle cx="-24" cy="-72" r="32" fill="{a}"/><circle cx="24" cy="-72" r="32" fill="{a}"/><circle cx="0" cy="-104" r="40" fill="{a}"/><circle cx="-10" cy="-112" r="24" fill="{b}"/><circle cx="-30" cy="-80" r="14" fill="{b}"/></g>'
def pine(x,y,s,a='#5C9A78',b='#74B08D'): return f'<g transform="translate({x} {y}) scale({s})"><rect x="-6" y="-20" width="12" height="24" fill="#9A744E"/><path d="M0-130L40-66H22L52-18H-52L-22-66H-40Z" fill="{a}"/><path d="M0-130L40-66H22L52-18H0Z" fill="{b}" opacity=".6"/></g>'
def flower(x,y,c,s=1): return f'<g transform="translate({x} {y}) scale({s})"><path d="M0 0v26" stroke="#6FA765" stroke-width="4"/>'+''.join(f'<circle cx="{9*__import__("math").cos(k*1.2566):.1f}" cy="{9*__import__("math").sin(k*1.2566):.1f}" r="7" fill="{c}"/>' for k in range(5))+'<circle r="5.500" fill="#FFE08A"/></g>'
def grass(y,c,n=26,h=26): return ''.join(f'<path d="M{x} {y}q-6-{h} -12-{h+8}M{x} {y}q0-{h} 2-{h+14}M{x} {y}q6-{h} 14-{h+4}" stroke="{c}" stroke-width="4" fill="none" stroke-linecap="round"/>' for x in (R.randint(10,990) for _ in range(n)))
hill=lambda y,a,b,c:f'<path d="M0 {y}C180 {y-a} 330 {y-a} 520 {y}S860 {y+b} 1000 {y-b}V1000H0Z" fill="{c}"/>'
SUN='<circle cx="840" cy="150" r="60" fill="#FFE59A"/><circle cx="840" cy="150" r="92" fill="#FFE59A" opacity=".35"/>'
sky=lambda *c:('<rect width="1000" height="1000" fill="url(#s)"/>',g('s',*c))
S={}
b,d=sky('#CBE8F7','#E9F6F4','#FDF6E3')
FL=''.join(flower(R.randint(20,980),R.randint(905,965),R.choice(['#F6A5B4','#fff','#FFC46B','#C9B2F0']),1.1) for _ in range(12))
S['meadow']=svg(b+SUN+cloud(110,150,1.1)+cloud(520,95,.8,o=.75)+hill(760,70,50,'#CFE8BF')+pine(90,770,.9)+pine(170,775,.7)+tree(900,800,.9)+hill(850,40,44,'#B4DBA2')+tree(40,900,1.15)+f'<rect y="945" width="1000" height="60" fill="#A3CF90"/>'+grass(960,'#8ABF78')+FL,d)
# 池塘
b,d=sky('#D3EEF6','#EAF7F1','#D9F0E3')
reed=lambda x,y,s:f'<g transform="translate({x} {y}) scale({s})"><path d="M0 0Q-6-90 4-170M16 0Q24-80 12-140M-18 0Q-40-70-34-120" stroke="#7DB376" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="-3" y="-206" width="16" height="48" rx="8" fill="#A87850"/><rect x="5" y="-172" width="15" height="42" rx="7" fill="#B98A60"/></g>'
S['pond']=svg(b+cloud(120,130,1)+cloud(640,90,.85,o=.75)+hill(700,60,40,'#C8E6BD')+tree(880,740,.8)+tree(100,740,.7)+'<path d="M0 760Q250 725 500 750T1000 745V1000H0Z" fill="#A9D9E8"/><path d="M0 830Q250 800 500 825T1000 815V1000H0Z" fill="#96CEE2"/>'+''.join(f'<path d="M{x} {y}h{w}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>' for x,y,w in((120,800,90),(560,790,120),(780,860,80),(300,900,130),(640,940,110),(80,950,70)))+reed(60,1000,1.1)+reed(950,1000,1.2),d)
# 市場
b,d=sky('#FFF1D6','#FFF7E9','#FBE8CD')
aw=''.join(f'<path d="M{x} 0h100v54a50 34 0 0 1-100 0z" fill="{"#EF7D6B" if i%2 else "#FFF8EF"}"/>' for i,x in enumerate(range(0,1000,100)))
S['market']=svg(b+'<rect y="0" width="1000" height="1000" fill="url(#w)"/><rect y="800" width="1000" height="200" fill="#D9A878"/><rect y="800" width="1000" height="22" fill="#EBC297"/>'+''.join(f'<path d="M{x} 822V1000" stroke="#C18F5F" stroke-width="5"/>' for x in range(80,1000,140)),d+'<pattern id="w" width="100" height="60" patternUnits="userSpaceOnUse"><path d="M0 59H100M50 0V59" stroke="#F3DDBB" stroke-width="3" opacity=".7"/></pattern>')
AWN=svg(aw+''.join(f'<path d="M{x} 54a50 34 0 0 0 100 0" fill="#0000000f"/>' for x in range(0,1000,100)),w=1000,h=92)
# 廚房
S['kitchen']=svg('<rect width="1000" height="1000" fill="#FFF4DF"/><rect width="1000" height="780" fill="url(#t)"/><rect y="780" width="1000" height="26" fill="#F2D2A2"/><rect y="806" width="1000" height="194" fill="#DDAE78"/>'+''.join(f'<path d="M0 {y}Q250 {y-14} 500 {y}T1000 {y}" stroke="#CD9A62" stroke-width="4" fill="none" opacity=".7"/>' for y in(850,900,950)),'<pattern id="t" width="110" height="110" patternUnits="userSpaceOnUse"><rect width="104" height="104" rx="8" fill="#FFFBF1"/></pattern>')
# 書房、玩具房
def room(w1,w2,fl,fl2,extra=''): return svg(f'<rect width="1000" height="1000" fill="{w1}"/>'+''.join(f'<rect x="{x}" width="50" height="800" fill="{w2}" opacity=".5"/>' for x in range(0,1000,100))+extra+f'<rect y="790" width="1000" height="22" fill="#fff"/><rect y="812" width="1000" height="188" fill="{fl}"/>'+''.join(f'<path d="M0 {y}H1000" stroke="{fl2}" stroke-width="4"/>' for y in(858,912,964))+''.join(f'<path d="M{x} {y}v50" stroke="{fl2}" stroke-width="4"/>' for x,y in((160,812),(520,812),(860,812),(320,860),(700,860),(120,914),(480,914),(880,914))))
BK=['#E98B7C','#F2C062','#7FB7D6','#8FC08A','#B79AD8','#F0A7B8']
def shelf(x,y,n,s=1): 
    o=f'<g transform="translate({x} {y}) scale({s})"><rect x="-8" y="0" width="{n*26+16}" height="12" rx="4" fill="#C69663"/>'; 
    for i in range(n): h=R.randint(52,84); o+=f'<rect x="{i*26+1}" y="{-h}" width="22" height="{h}" rx="3" fill="{R.choice(BK)}"/><rect x="{i*26+6}" y="{-h+10}" width="12" height="6" fill="#ffffffaa"/>'
    return o+'</g>'
win='<g transform="translate(760 90)"><rect width="190" height="190" rx="18" fill="#fff"/><rect x="14" y="14" width="162" height="162" rx="10" fill="#CDEAF6"/><circle cx="60" cy="110" r="26" fill="#fff"/><circle cx="92" cy="104" r="32" fill="#fff"/><path d="M95 14v162M14 95h162" stroke="#fff" stroke-width="10"/></g>'
S['study']=room('#F0F6FB','#E4EEF7','#E3BE91','#D3AA79',win+shelf(40,250,8)+shelf(70,400,6))
S['play']=room('#F8F1FB','#EFE4F6','#E9CBA4','#D9B78B',win+'<g transform="translate(70 700)"><rect x="0" y="0" width="90" height="90" rx="12" fill="#F2A08F"/><rect x="100" y="0" width="90" height="90" rx="12" fill="#8FC0E2"/><rect x="50" y="-98" width="90" height="90" rx="12" fill="#F6CD72"/></g><g transform="translate(880 720)"><circle r="68" fill="#F4F0FA"/><path d="M0-68A68 68 0 0 1 59 34Q20 0 0-68Z" fill="#EF8D7C"/><path d="M59 34A68 68 0 0 1-59 34Q0 20 59 34Z" fill="#7FB7D6"/><path d="M-59 34A68 68 0 0 1 0-68Q-20 0-59 34Z" fill="#F6CD72"/></g>')
# 水墨山水
b,d=sky('#FDF3DC','#FBF0DC','#E6F1E6')
mt=lambda p,c,o:f'<path d="{p}V1000H0Z" fill="{c}" opacity="{o}"/>'
S['ink']=svg(b+'<circle cx="800" cy="170" r="66" fill="#F2A07F" opacity=".75"/>'+mt('M0 720L110 560L190 640L300 470L420 650L520 580L640 700L770 520L880 640L1000 560','#A9CFD0',.55)+mt('M0 800Q90 650 200 760T420 720T640 790T840 700T1000 780','#8FC3B4',.5)+'<rect y="742" width="1000" height="70" fill="#FBF6E8" opacity=".75"/>'+mt('M0 890Q160 800 330 870T700 860T1000 880','#6FAF98',.6)+'<g transform="translate(150 850)" fill="#C4604F"><path d="M-80-60Q0-84 0-112Q0-84 80-60L66-52H-66Z"/><rect x="-46" y="-52" width="9" height="56"/><rect x="37" y="-52" width="9" height="56"/><rect x="-60" y="0" width="120" height="10"/></g><g stroke="#5E9C6B" stroke-width="12" fill="none" stroke-linecap="round"><path d="M940 1000L925 700M985 1000L975 640"/><path d="M930 780q-50-20-80 10M976 720q-44-30-84-14M928 860q-46-4-70 24" stroke-width="9"/></g>'+cloud(420,300,.8,o=.6)+'<path d="M560 330q14-16 26 0q12-16 26 0M640 290q12-14 22 0q10-14 22 0" stroke="#7A8F8C" stroke-width="5" fill="none"/>',d)
# 夜空
b,d=sky('#1F2A56','#344579','#6E78B5')
st=''.join(f'<circle cx="{R.randint(0,1000)}" cy="{R.randint(0,860)}" r="{R.choice([1.6,2.2,3])}" fill="#fff" opacity="{R.choice([.5,.8,1])}"/>' for _ in range(110))
S['night']=svg(b+st+'<g fill="#fff" opacity=".9"><path d="M170 210l6 16 16 6-16 6-6 16-6-16-16-6 16-6zM830 330l5 13 13 5-13 5-5 13-5-13-13-5 13-5z"/></g><circle cx="930" cy="780" r="120" fill="#8B93CF" opacity=".35"/><path d="M0 930Q250 860 500 910T1000 890V1000H0Z" fill="#4A5796"/><path d="M0 965Q300 920 600 955T1000 945V1000H0Z" fill="#3A467F"/>',d)
# 鄉間鐵路
b,d=sky('#CFE6F7','#EAF4F8','#FFF3DC')
S['rail']=svg(b+SUN+cloud(90,140,1)+cloud(500,110,.75,o=.75)+hill(700,60,40,'#CDE5C4')+pine(860,720,.8)+pine(930,730,1)+tree(90,730,.8)+hill(820,30,30,'#B7D9A6')+'<rect y="940" width="1000" height="60" fill="#A5CC92"/>'+FL,d)
# 實驗室
S['lab']=svg('<rect width="1000" height="1000" fill="#EAF5F1"/><rect width="1000" height="1000" fill="url(#q)"/>'+'<rect x="60" y="300" width="220" height="12" rx="6" fill="#B7CEC4"/><g transform="translate(90 300)"><path d="M0-70h26v10l-4 4v56H4v-56l-4-4z" fill="#BFE0F0"/><rect x="4" y="-34" width="18" height="34" fill="#7FC0E0"/></g><g transform="translate(150 300)"><path d="M12-86h22v32l26 54H-14L12-54z" fill="#DDEFE6"/><path d="M4-30h38l14 30H-10z" fill="#F0B37A"/></g>'+win+'<rect y="800" width="1000" height="24" fill="#fff"/><rect y="824" width="1000" height="176" fill="#BCD8CC"/><path d="M330 824V1000M670 824V1000" stroke="#A6C8BA" stroke-width="6"/><rect x="140" y="880" width="60" height="10" rx="5" fill="#fff"/><rect x="470" y="880" width="60" height="10" rx="5" fill="#fff"/><rect x="800" y="880" width="60" height="10" rx="5" fill="#fff"/>','<pattern id="q" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#D7EAE2" stroke-width="3"/></pattern>')
# 小鎮
b,d=sky('#CFE9F6','#E9F5F2','#FFF6E2')
def house(x,w,h,c,r): 
    o=f'<g transform="translate({x} 840)"><rect y="{-h}" width="{w}" height="{h}" fill="{c}"/><path d="M-12 {-h}L{w/2} {-h-70}L{w+12} {-h}Z" fill="{r}"/>'
    for yy in range(-h+26,-70,66):
        for xx in(18,w-52): o+=f'<rect x="{xx}" y="{yy}" width="34" height="38" rx="5" fill="#fff"/><rect x="{xx+4}" y="{yy+4}" width="26" height="30" rx="3" fill="#BFE0EF"/>'
    return o+f'<rect x="{w/2-18}" y="-58" width="36" height="58" rx="6" fill="{r}"/></g>'
S['town']=svg(b+SUN+cloud(110,130,1)+cloud(470,100,.8,o=.75)+house(20,130,190,'#FBE3C9','#E5937E')+house(185,150,260,'#E3EDDD','#8FB987')+house(620,140,210,'#F8DDE2','#C98A9E')+house(800,160,280,'#DCE9F5','#82A9CF')+tree(410,846,.9)+tree(560,846,.75)+'<rect y="838" width="1000" height="40" fill="#C9E0B6"/><rect y="872" width="1000" height="128" fill="#C5C9D3"/><path d="M0 940H1000" stroke="#fff" stroke-width="8" stroke-dasharray="70 50"/>',d)
# 舞台
S['stage']=svg('<rect width="1000" height="1000" fill="url(#s)"/><path d="M500-60L180 860H820Z" fill="#fff" opacity=".28"/>'+'<path d="M0 0H150Q140 420 40 840H0ZM1000 0H850Q860 420 960 840H1000Z" fill="#D9776F"/>'+''.join(f'<path d="M{x} 0Q{x-6} 420 {x*.27:.0f} 840" stroke="#C5605A" stroke-width="6" fill="none"/><path d="M{1000-x} 0Q{1006-x} 420 {1000-x*.27:.0f} 840" stroke="#C5605A" stroke-width="6" fill="none"/>' for x in(40,80,118))+'<ellipse cx="500" cy="880" rx="520" ry="70" fill="#E9BE8C"/><rect y="880" width="1000" height="120" fill="#DBA974"/><ellipse cx="500" cy="880" rx="300" ry="34" fill="#F5D7AE"/>',g('s','#F8E9F2','#F4DDE9','#EED2E1'))
# 花園
S['garden']=svg(S0:=b+cloud(120,130,1)+cloud(620,100,.8,o=.75)+hill(740,40,30,'#CBE6BC')+''.join(f'<rect x="{x}" y="770" width="34" height="120" rx="6" fill="#fff"/><path d="M{x} 776l17-22 17 22z" fill="#fff"/>' for x in range(10,1000,64))+'<rect y="800" width="1000" height="16" fill="#fff"/><rect y="850" width="1000" height="16" fill="#fff"/><rect y="880" width="1000" height="120" fill="#A9D397"/>'+grass(900,'#8ABF78',20)+''.join(flower(x,R.randint(905,960),R.choice(['#F6A5B4','#FFC46B','#C9B2F0','#fff']),1.3) for x in range(30,1000,75)),d)
# 海底
SEA=svg('<rect width="1000" height="1000" fill="url(#s)"/><path d="M200 0L60 1000H260L330 0ZM560 0L480 1000H700L680 0Z" fill="#fff" opacity=".1"/><path d="M0 930Q160 890 330 925T700 915T1000 930V1000H0Z" fill="#F0DCAE"/><path d="M0 965Q220 930 480 960T1000 950V1000H0Z" fill="#E4CB95"/>'+''.join(f'<path d="M{x} 940q-22-40 0-80t0-80t0-{h}" stroke="{c}" stroke-width="13" fill="none" stroke-linecap="round"/>' for x,h,c in((70,60,'#5FAE86'),(104,20,'#74BF97'),(900,80,'#5FAE86'),(944,30,'#74BF97'),(560,0,'#74BF97')))+'<g fill="#F08E86"><path d="M780 940v-70q0-16 14-16t14 16v20q16-4 16-24q0-12 11-12t11 12q0 44-38 50v24zM764 900q-24-4-24-30q0-10 9-10t9 10q0 12 12 14z"/></g><g fill="#F4C35B"><path d="M330 930l8 20 22 2-17 14 6 21-19-12-19 12 6-21-17-14 22-2z"/></g>',g('s','#C9EDF6','#8ECDE4','#5FAFD2'))
T={'shop':'market','frog':'pond','pairs':'meadow','merge':'study','balance':'market','clock':'study','slices':'kitchen','lineup':'play','hundred':'study','rocket':'night','wsearch':'garden','train':'rail','magic':'stage','rhyme':'play','abc':'play','vowel':'meadow','wsort':'study','reels':'stage','ancient':'ink','combine':'ink','measure':'market','oppo':'ink','tones':'ink','zsent':'ink','radical':'ink','feed':'meadow','floats':'lab','life':'garden','space':'night','circuit':'lab','recycle':'town','home':'meadow','wear':'town','memo':'play','pattern':'play','shadow':'stage','simon':'garden','maze':'garden','jigsaw':'play','odd':'study','seek':'meadow'}
by={}
for k,v in T.items(): by.setdefault(v,[]).append(k)
o=['/* 由 gen.py 產生：早期遊戲的場景和質感（v325）。圖全部是自己畫的向量圖，沒有用外部素材。 */']
for v,ks in by.items(): o.append(','.join(f'.xg[data-g={k}]' for k in ks)+'{background:'+S[v]+' center bottom/cover no-repeat}')
A=lambda *ks:','.join(f'.xg[data-g={k}]' for k in ks)
ALL=A(*T); 
def al(sel): return ':is('+ALL+') '+sel
o.append(':is('+ALL+')>.x-q{background:#fffffff2;border-radius:26px;padding:10px 24px 10px 10px;box-shadow:0 3px 0 #0000000d,0 8px 22px #3c321e1f}:is('+ALL+') :is(.y-num,.x-pic){filter:none}')
o.append('.xg[data-g=shop],.xg[data-g=balance],.xg[data-g=measure]{padding-top:calc(var(--u)*11)}.xg[data-g=shop]::before,.xg[data-g=balance]::before,.xg[data-g=measure]::before{content:"";position:absolute;left:0;right:0;top:0;height:calc(var(--u)*8);background:'+AWN+' center top/auto 100% repeat-x;filter:drop-shadow(0 4px 3px #0001)}.low .xg:is([data-g=shop],[data-g=balance],[data-g=measure]){padding-top:26px}.low .xg:is([data-g=shop],[data-g=balance],[data-g=measure])::before{height:20px}')
extra=open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/extra.css').read()
LILY=U('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" preserveAspectRatio="none"><ellipse cx="60" cy="55" rx="57" ry="43" fill="#4D8F56"/><ellipse cx="60" cy="49" rx="57" ry="43" fill="#86C97F"/><ellipse cx="60" cy="47" rx="46" ry="33" fill="#9BD892"/><path d="M60 49L84 4L112 22Z" fill="#8CCBE0"/><path d="M60 49L14 30M60 49L10 62M60 49L40 88M60 49L82 88M60 49L112 66" stroke="#7CBF76" stroke-width="2.500"/></svg>')
WAVE=U('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 14"><path d="M0 7Q15-3 30 7T60 7T90 7T120 7V14H0Z" fill="#9AD2EA"/><path d="M0 7Q15-3 30 7T60 7T90 7T120 7" fill="none" stroke="#fff" stroke-width="2.500"/></svg>')
BED=svg('<path d="M0 120Q120 90 260 115T600 105V160H0Z" fill="#EFD9A9"/><path d="M40 130q-14-24 0-48t0-44M62 130q12-20 0-40" stroke="#5FAE86" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M548 126q-14-24 0-48t0-34" stroke="#74BF97" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="470" cy="124" rx="30" ry="18" fill="#A9B4BF"/><ellipse cx="505" cy="130" rx="18" ry="11" fill="#BCC6CF"/>',w=600,h=160)
for a,x in(('@SEA@',SEA),('@LILY@',LILY),('@WAVE@',WAVE),('@BED@',BED),('@PLAY@',S['play']),('@MEADOW@',S['meadow'])): extra=extra.replace(a,x)
open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../art.css','w').write('\n'.join(o)+'\n'+extra); print(len('\n'.join(o)+extra)//1024,'KB')
