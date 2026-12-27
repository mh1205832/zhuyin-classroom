# 注音故事封面：大大的注音小精靈＋故事主角，用瀏覽器畫好存成 webp。用法：python3 tools/zy/cover.py（圖示讀本機的 fluent-emoji-flat）
import os,io,sys,subprocess,time
from PIL import Image; from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.dirname(__file__)+'/../..'); EMO=os.environ.get('EMO','/home/claude/emo/x/package/assets/'); os.makedirs(R+'/art/books/zy',exist_ok=True)
sv=subprocess.Popen(['python3','-m','http.server','8166','--directory',R],stdout=-3,stderr=-3); time.sleep(1)
try:
  with sync_playwright() as pw:
    g=pw.chromium.launch().new_page(viewport={'width':450,'height':600})
    def rt(r):
        u=r.request.url
        if 'fluent-emoji-flat' in u and os.path.exists(EMO+u.split('/')[-1]): return r.fulfill(path=EMO+u.split('/')[-1],content_type='image/svg+xml')
        return r.continue_() if '127.0.0.1' in u or u[:5]=='data:' else r.abort()
    g.route('**/*',rt); g.goto('http://127.0.0.1:8166/index.html'); g.wait_for_timeout(1500)
    for i in range(g.evaluate('ZYSTORY.length')):
        n=g.evaluate("""i=>{const b=ZYSTORY[i],c=b.cv.split(' '),v=b.pages.find(p=>!/^P-/.test(p.v)).v.split(';')[0];document.body.className='';document.body.innerHTML=`<div style="position:fixed;inset:0;width:450px;height:600px;overflow:hidden;background:#fff"><svg viewBox="175 0 337.5 450" width="450" height="600" style="position:absolute;inset:0" preserveAspectRatio="xMidYMid slice">${ZYSCENE.svg(v+';;',true,'').replace(/^<svg[^>]*>|<\\/svg>$/g,'')}<rect x="175" width="338" height="450" fill="#fff" opacity=".18"/>${ZYSCENE.img(c[0],c[1]?292:345,432,c[1]?190:230)}${c[1]?ZYSCENE.img(c[1],435,436,118):''}</svg><div style="position:absolute;left:125px;top:26px;width:200px;height:200px;border-radius:50%;background:#ffffffe6"></div><div style="position:absolute;left:135px;top:32px;width:180px;height:180px">${ZYC.svg(b.z)}</div></div>`;document.querySelectorAll('div svg').forEach((s,k)=>{if(k){s.style.width=s.style.height='100%'}});return b.id}""",i)
        g.wait_for_timeout(350); Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(f'{R}/art/books/zy/{n}.webp',quality=82)
finally: sv.terminate()
