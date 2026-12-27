# zhuyin-classroom
字遊小學堂 注音與國語線上教室

## 語音（v273 起）
- `tts.js` 接管瀏覽器朗讀。英文先播 `audio/en`。中文（v283 起）先用裝置的台灣口音（zh-TW，iPad 是美佳），沒有才播 `audio/zh`，因為 Kokoro 的中文是大陸口音。
- 檔名＝文字的雜湊，索引在 `audio/index.js`（含每個字的時間，用來跟著亮字）。
- 新增課文或書之後，新句子要另外產生語音檔，否則會用裝置語音。

## 開放資源
- 語音：[Kokoro-82M](https://github.com/hexgrad/kokoro)（Apache 2.0），模型檔取自 sherpa-onnx。
- 繪本 `sb5.js`、`books_cc.js`、`art/cc/`：[African Storybook](https://www.africanstorybook.org)／[Global ASP](https://github.com/global-asp/global-asp)，CC BY。作者、插畫者寫在每本書上；英文略有簡化，中文為改寫。
- 公版書 `sb4.js`、`books_pd.js`：Project Gutenberg。
- 小二、小三英文書 `sb6.js`（v290，107 本）：《The Aesop for Children》（1919，Milo Winter 插圖，公版）61 篇，文字以簡單英文改寫；[Book Dash](https://bookdash.org) 30 本（CC BY 4.0）；African Storybook 16 本（CC BY）。圖在 `art/pd/aesop/`、`art/cc/bd-*`、`art/cc/as-*`。

- 注音依據：教育部《國語辭典簡編本》（114/09/25 版）逐詞比對；「一、不」照《國語小字典》例句標連讀變調，三聲連讀標本調（語音會變調）。

## 閱讀館書架（v284）
- `reading.js` 的 `realShelf`＋`library.css`：一頁一頁的封面牆，一次只放一頁的書，沒有滑動、3D、逐格動畫。語言、英文程度、主題三層篩選。
- 左右滑或按 ‹ › 換一整頁（`realShelf` 的 `go`）。
- 故事裡 `{K}` 是讀者、`{S}` 是另一個孩子（Evelyn ↔ Wade）。
- 沒有封面圖的書用 `CVE` 對照表的圖案。

- Ben 10 故事 `sb7.js`（v291，10 本）：自編同人新故事，非官方，不用官方圖片。封面與內頁的外星小怪獸在 `art/mon/`，用 Kenney「Monster Builder Pack」（CC0）的零件拼成。
- 沒有插圖的英文頁 `scenepic.js`（v291）：照該頁文字挑 Fluent Emoji（MIT）排出場景，不用另外生圖。要改字與圖示的對應，改檔內的對照字串。

- 書架（v294）：手機直接往下滑看全部的書；iPad、電腦固定一個畫面、左右換頁。

## 遊戲區
- `games.js` 注音遊戲與共用外框；`games2.js` 各科目遊戲與選單；`games3.js`（v290）22 款新遊戲，由 `games2.js` 接進各科目，另加「動腦」分類。
- 每款有三級，全部用點的玩（不必拖拉），上課時才能同步給學生。新增英文語句後要補語音檔。

- 數字著色 `paint.js`（v296，230 張）：圖用 Fluent Emoji（MIT）加自畫背景拼成，每張的格子、編號位置在 `art/paint/NNN.json`，縮圖 `NNNa`（線稿）、`NNNb`（完成）。選顏色會唸中文數字和顏色名；「考考顏色」聽名字找顏色。進度跟著孩子的帳號（`cloud.js` 的 `paint`），上課時由老師那台記回學生帳號；新圖編號一律往後加，不可重排。上課工具列的「著色・學顏色」直接開。
- v297 新遊戲：`puzzle.js`（花花排隊、消消看、泡泡射手，DOM／SVG 用點的，上課可同步）；`calm.js`（canvas：鋼琴方塊、切水果、疊疊樂、捏捏樂、泡泡紙、洗洗刷刷、擠粉刺）；`duo.js`（雙人，同一台裝置；拔河搶答、滑冰拼詞上課可同步）；`sayrun.js`（開口挑戰，中文用瀏覽器語音辨識，台語由旁人判斷）。標了 `nc` 的不進上課選單。大人遊戲區的 Party & Relax 清單在 `games.js` 的 `APLAY`。
- v298 `shop.js`：珍奶店（動腦，用點的，上課可同步）、撈金魚、包水餃、節奏拍手（反應）、合作開車（雙人）；後四款只在同一台裝置玩。
- v299 `party.js`：四子棋、蛇梯棋（雙人）、找不同、打扮出門（動腦），上課都可同步；比手畫腳、掏耳朵、切肥皂只在同一台裝置玩。`sayrun.js` 有三種聽法：語音辨識 → 只聽有沒有開口（iPhone 從主畫面開啟時）→ 自己按；同音字表在 `zyflat.js`（教育部國語辭典）。
- v300：`help.js` 幫幫他（三個故事）；`skin.js` 清粉刺重做（WebGL 皮膚，取代 calm.js 的 `pimple`，沒有 WebGL 時退回舊版）；`calm.js` 鋼琴改成打在線上（點、按住、快速敲）；珍奶店、打扮出門的簡單級改成看圖一次選一樣。
- v302：清粉刺的鼻貼可拖到任何位置、三種形狀；大顆會爆汁（⚙️ 可調，0＝關）；療癒音在 `CALM.S.asmr(種類, 力道, 左右, 第幾顆)`，出口有柔化、回音和壓縮，上課也會轉送。
- v303：清粉刺加回冰敷：退紅、把毛孔的洞補平；全部清完、擦乾淨後要冰敷才結束。
- v304 `eico.js`：使用者不喜歡系統 emoji。遊戲、教室面板裡出現的 emoji 會自動換成自己畫的 SVG；程式裡寫 emoji 只是當代號，新代號要在 `M` 補圖。canvas 上不要畫 emoji，用 `EICO.img()`。
- v305 `cut.js`：切沙子、切玻璃水果、切肥皂（共用一套引擎，圖案都是程式算的；音效在 `asmr` 的 sand／glass／soap 等種類）。
- v306 切切樂加「隨意切」（預設）：手指劃過就切，凸多邊形切割＋matter.js 物理，側面露出那個位置的花紋；「切片」是原本的玩法。
- v305 `saymine.js`＋`zyword.js`：開口挑戰「自己出題」。讀音用教育部辭典自動標（注音、拼音都是台灣音，「一」「不」會變調），可手改。老師的清單存在 `zyxt_saylists`，同時寫進正在上課那位學生的 `sync/<編號>/say`。學生在上課時不能開編輯畫面（`__cpStu`）。
- v305 清粉刺：下面有進度（擠、擦、冰敷）和「在哪裡？」，剩 6 個以下或停超過 6 秒會自動圈出來；毛孔只長在看得到的範圍，畫面變小會重排或扣掉。手機橫放的工具列改成不超出畫面。
- v307 `body.js`＋`body3d.bin`：人體解剖桌（科學區第一個）。three.js r160（MIT，`three.min.js`，玩的時候才載入）。模型改自 BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 JP：磨順、簡化、頭放大腿縮短、外皮重做，`body3d.bin` 一樣用 CC BY-SA 2.1 JP；製作程式在 `tools/body/`（執行順序 build → brain → skin → skin2 → export）。切開的面是用背面塗平色做的，不用 stencil。
- v308 熱門區（`hot.js` 共用的底＋`hot1～3.js`，24 種，各 3 級）：照 App Store 流行的玩法自己重做，名字和圖都是原創。加新遊戲用 `HOT.def(代號, 名字, 英文, 說明, 圖示, g => {...})`，`g.draw(dt)` 每格畫一次，`g.bot()` 給測試機器人用（回傳要點／拖的位置）。都是 canvas，上課自動同步。不會卡關：放不下、太滿、格子滿都會幫忙清。
- v310 小醫院 `doc.js`（10 個病人：打針、擦傷、止血、縫傷口、骨折打骨釘、盲腸、燙傷沖脫泡蓋送、健康檢查、抽血、補蛀牙）：用 hot.js 的底，加病人用 `ward()`，步驟寫在 `steps`，玩法在 `ACT`。全部用程式畫，沒有圖片。
- v310 解剖桌心跳：血的路線在 `body3d.bin` 的 `vp`，由 `tools/body/ves.py` 沿著 BodyParts3D 的主動脈、腔靜脈等模型的中心線算出來；手、腳、頭的血管模型裡沒有，是沿著骨頭自己補的示意。順序 build → brain → skin → skin2 → pul → ves → export。
- v311 解剖桌可以換人：男生、女生、懷孕的媽媽、狗、貓、兔子、乳牛、雞、魚、青蛙、牙齒。資料（部位、中英說明、花紋）在 `bodyx.js`，加新的就加一筆 `FIG`；模型 `b3-*.bin`、`body3d-f.bin`。女生和媽媽共用 `body3d.bin`，頭髮、衣服、子宮、寶寶（`fem.py`）、動物（`animals.py`）、切開的牙齒（`teeth.py`）是自己用距離場捏的示意；嘴巴裡的牙齒是 BodyParts3D。媽媽的比例和肚子是在瀏覽器裡變形的（`bodyx.js` 的 `bend`）。縮圖在 `art/body/`。中英切換存在 `zyxt_bd_en`。
- v311 修正：上課時 `.cm-cv` 裡面的按鈕以前按不到（被當成畫布的手勢），現在會當成點擊。
- 授權：`matter.min.js` 是 matter-js 0.20.0（MIT，liabru），輪流疊高才載入。台語用字和羅馬拼音來自教育部《臺灣台語常用詞辭典》（創用 CC 姓名標示-禁止改作 3.0 臺灣）。

## 一起上課（v276，`app.js` 的「一起上課」段落＋`coplay.css`）
- 遊戲、注音動畫、英文書：老師那台真的在跑，畫面用鏡像傳給學生；學生按的每一下傳回老師那台執行，聲音也一起傳。
- 中文繪本：兩邊各自開同一本，翻頁、選擇、點字發音、「唸給我聽」用訊息同步（`reading.js` 的 `bookTap`）。
- 算數學（v282）：老師選年級和單元，兩邊看同一題；學生可手寫或按鍵作答、寫借位／進位格，成績存到學生的紀錄（`math.js` 的 `CP.*`）。
- 所有遊戲都能一起玩（v300）：canvas 遊戲由老師那台把畫面縮成 JPEG 傳給學生（`cp` 的 `cv`），學生的手指動作用 `cpi` 的 `ptr` 送回；聲音在 `CALM.S` 攔截後轉送。canvas 用到的外部圖片一定要設 `crossOrigin`，不然畫面傳不出去。
- 加頁面（v300）：老師可在課程裡插入空白頁、書、遊戲、數學、影片（`xp*` 訊息，存在 `zyxt_xpages`），也能開放學生加；頁碼變動時 `S.ps`、`S.ink` 會一起搬。
- YouTube：播放、暫停、快轉同步。
- 白板筆跡分三層：教材頁、書（`bk`）、遊戲／影片／英文書（`ov`），互不影響。

Updated 2026-12-27 v311.
