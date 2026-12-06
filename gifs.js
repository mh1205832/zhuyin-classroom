/* 動態貼圖：Google Noto 動態表情（免費、兒童安全），可用中文或英文搜尋 */
(function () {
  const RAW = `1f600|smile|笑 開心 微笑 高興
1f603|big smile|大笑 開心 高興
1f604|grin|笑 開心 哈哈
1f606|laughing|大笑 哈哈 好笑
1f602|joy|笑哭 好笑 哈哈
1f923|rofl|笑翻 好笑 哈哈
1f62d|loudly crying|大哭 哭 難過
1f609|wink|眨眼 調皮
1f618|kiss heart|飛吻 愛 親親
1f970|love face|愛 喜歡 害羞
1f60d|heart eyes|愛心眼 喜歡 好棒
1f929|star struck|星星眼 好棒 哇
1f973|party face|派對 慶祝 生日 好棒
1f643|upside down|倒過來 調皮
1f972|happy cry|感動 開心 哭
1f60a|blush|害羞 開心 微笑
1f60c|relieved|放鬆 鬆一口氣
1f60b|yum|好吃 美味 吃
1f61b|tongue|吐舌頭 調皮
1f61c|winky tongue|吐舌頭 眨眼 調皮
1f92a|zany|瘋狂 好玩 調皮
1f97a|pleading|拜託 可憐 求求
1f62c|grimacing|尷尬 糟糕
1f610|neutral|無言 普通
1fae1|salute|敬禮 遵命 好的
1f914|thinking|想一想 思考 嗯
1f92b|shush|噓 安靜 小聲
1fae2|hand over mouth|驚訝 哇 偷笑
1f92d|giggle|偷笑 哈哈
1f971|yawn|打哈欠 想睡 累
1f917|hug|抱抱 擁抱 愛
1fae3|peeking|偷看 害羞 躲貓貓
1f631|scream|尖叫 嚇 好可怕
1f9d0|monocle|觀察 仔細看 偵探
1f644|rolling eyes|翻白眼
1f624|triumph|生氣 哼
1f620|angry|生氣
1f61e|sad|難過 傷心
1f622|cry|哭 難過
1f630|anxious|緊張 擔心
1f628|scared|害怕 好可怕
1f62e|mouth open|哇 張嘴 驚訝
1f62f|surprised|驚訝 哇
1f632|astonished|嚇一跳 驚訝 哇
1f633|flushed|臉紅 害羞
1f92f|mind blown|腦袋爆炸 好厲害 哇
1f635|dizzy|頭暈 暈
1f634|sleep|睡覺 晚安 想睡
1f62a|sleepy|想睡 累
1f927|sneeze|打噴嚏 感冒
1f637|mask|口罩 生病
1f607|halo|天使 乖 好孩子
1f920|cowboy|牛仔 帥
1f913|nerd|聰明 書呆子 讀書
1f60e|cool|酷 帥 太陽眼鏡
1f921|clown|小丑 好笑
1f47b|ghost|鬼 萬聖節
1f916|robot|機器人
2603_fe0f|snowman|雪人 冬天 下雪
1f47d|alien|外星人
1f47e|space invader|外星怪獸 遊戲
1f31e|sun face|太陽 早安 晴天
1f31d|full moon|月亮 晚上
1f63a|cat smile|貓 貓咪 開心
1f639|cat joy|貓 笑哭
1f63b|cat love|貓 愛心
1f640|cat scream|貓 嚇
1f648|see no evil|猴子 不看 害羞
1f649|hear no evil|猴子 不聽
1f64a|speak no evil|猴子 不說 安靜
2b50|star|星星 好棒
1f31f|glowing star|星星 閃亮 好棒
2728|sparkles|閃亮 魔法 好棒
26a1|lightning|閃電 快
1f4a5|boom|碰 爆炸 碰撞
1f525|fire|火 厲害 好熱
1f4af|100|一百分 滿分 好棒
1f389|party popper|拉炮 慶祝 恭喜 好棒
1f38a|confetti|彩球 慶祝 恭喜
2764_fe0f|red heart|愛心 紅心 愛
1f9e1|orange heart|愛心 橘色
1f49b|yellow heart|愛心 黃色
1f49a|green heart|愛心 綠色
1f499|blue heart|愛心 藍色
1f49c|purple heart|愛心 紫色
1fa77|pink heart|愛心 粉紅
1f496|sparkling heart|愛心 閃亮
1f497|growing heart|愛心 心跳
1f493|beating heart|心跳 愛心
1f49e|revolving hearts|愛心 轉圈
1f495|two hearts|愛心 兩個
1f48c|love letter|情書 信 愛
1f9e0|brain|大腦 聰明 想
1f440|eyes|眼睛 看
1f443|nose|鼻子
1f442|ear|耳朵 聽
1f9b6|foot|腳
1f4aa|muscle|加油 力氣 強壯
1f44f|clap|拍手 鼓掌 好棒
1f44d|thumbs up|讚 好棒 很好
1f44e|thumbs down|不好 爛
1faf6|heart hands|愛心手 比心 愛
1f64c|raising hands|萬歲 好耶 慶祝
1f44b|wave|揮手 你好 再見 嗨
270b|raised hand|舉手 停 我要
270c_fe0f|victory|耶 勝利 比耶
1f91e|crossed fingers|祝好運 希望
1f44c|ok|好 可以 OK
1f449|point right|右邊 指
1f448|point left|左邊 指
1f446|point up|上面 指
1f447|point down|下面 指
270d_fe0f|writing|寫字 寫
1f64f|please|拜託 謝謝 祈禱
1f91d|handshake|握手 好朋友
1f483|dance|跳舞
1f337|tulip|花 鬱金香
1f338|cherry blossom|櫻花 花 春天
1f33c|blossom|花
1f342|fallen leaf|落葉 秋天
1f341|maple leaf|楓葉 秋天
1f344|mushroom|香菇 蘑菇
1f331|sprout|發芽 植物 長大
1f340|clover|幸運草 好運
1f335|cactus|仙人掌
1f30b|volcano|火山
1f305|sunrise|日出 早上
1f30a|wave|海浪 海 水
2744_fe0f|snowflake|雪花 下雪 冬天
1f300|cyclone|颱風 漩渦 轉
1f308|rainbow|彩虹
1f4a7|droplet|水滴 水
2601_fe0f|cloud|雲
1f327_fe0f|rain|下雨 雨 雲
1f329_fe0f|thunder|打雷 閃電
26c5|partly sunny|晴天 雲
1fa90|planet|星球 土星 太空
1f30f|earth|地球 世界
2604_fe0f|comet|彗星 流星
1f981|lion|獅子
1f43c|panda|熊貓
1f43b|bear|熊
1f98a|fox|狐狸
1f42e|cow|牛 乳牛
1f984|unicorn|獨角獸
1f409|dragon|龍
1f996|t-rex|恐龍 暴龍
1f995|dinosaur|恐龍
1f422|turtle|烏龜
1f40a|crocodile|鱷魚
1f40d|snake|蛇
1f438|frog|青蛙
1f407|rabbit|兔子
1f400|rat|老鼠
1f415|dog|狗 小狗
1f416|pig|豬
1f40e|horse|馬
1f410|goat|羊 山羊
1f9a5|sloth|樹懶
1f998|kangaroo|袋鼠
1f405|tiger|老虎
1f412|monkey|猴子
1f98d|gorilla|大猩猩
1f994|hedgehog|刺蝟
1f9a6|otter|水獺
1f426|bird|鳥 小鳥
1f413|rooster|公雞 雞
1f423|hatching chick|小雞 孵蛋
1f424|baby chick|小雞
1f989|owl|貓頭鷹
1f9a9|flamingo|紅鶴
1f99a|peacock|孔雀
1f427|penguin|企鵝
1f9ad|seal|海豹
1f988|shark|鯊魚
1f42c|dolphin|海豚
1f433|whale|鯨魚
1f41f|fish|魚
1f421|blowfish|河豚
1f980|crab|螃蟹
1f419|octopus|章魚
1fabc|jellyfish|水母
1fae7|bubbles|泡泡
1f40c|snail|蝸牛
1f41c|ant|螞蟻
1f41d|bee|蜜蜂
1f41e|ladybug|瓢蟲
1f98b|butterfly|蝴蝶
1f41b|bug|毛毛蟲 蟲
1f43e|paw prints|腳印 貓 狗
1f353|strawberry|草莓
1f352|cherries|櫻桃
1f34e|apple|蘋果
1f345|tomato|番茄
1f349|watermelon|西瓜
1f34a|tangerine|橘子
1f955|carrot|紅蘿蔔
1f96d|mango|芒果
1f34d|pineapple|鳳梨
1f33d|corn|玉米
1f34b|lemon|檸檬
1f350|pear|梨子
1f966|broccoli|花椰菜
1f952|cucumber|小黃瓜
1f347|grapes|葡萄
1f954|potato|馬鈴薯
1f35e|bread|麵包
1f95e|pancakes|鬆餅
1f373|cooking|煎蛋 煮飯
1f354|hamburger|漢堡
1f32d|hot dog|熱狗
1f355|pizza|披薩
1f35d|spaghetti|義大利麵 麵
1f35c|noodles|麵 拉麵
1f368|ice cream|冰淇淋
1f366|soft serve|霜淇淋 冰淇淋
1f369|doughnut|甜甜圈
1f36a|cookie|餅乾
1f37f|popcorn|爆米花
1f9cb|bubble tea|珍珠奶茶 奶茶
1f37c|baby bottle|奶瓶
1f962|chopsticks|筷子
1f6a8|siren|警車 警報
1f6b2|bicycle|腳踏車
1f697|car|汽車 車子
1f69a|truck|卡車
1f69c|tractor|拖拉機
1f3ce_fe0f|racing car|賽車
1f695|taxi|計程車
1f68c|bus|公車
1f682|train|火車
26f5|sailboat|帆船 船
1f6f8|ufo|飛碟
1f680|rocket|火箭 太空
2708_fe0f|airplane|飛機
1f3a2|roller coaster|雲霄飛車
1f3a1|ferris wheel|摩天輪
1f3a0|carousel|旋轉木馬
1f3e0|house|房子 家
1f388|balloon|氣球
1f382|birthday cake|生日蛋糕 蛋糕 生日
1f381|gift|禮物
1f386|fireworks|煙火 慶祝
1f947|gold medal|金牌 第一名
1f3c6|trophy|獎盃 冠軍
26bd|soccer|足球
26be|baseball|棒球
1f3c0|basketball|籃球
1f3be|tennis|網球
1f3f8|badminton|羽毛球
1f6f9|skateboard|滑板
1f3af|target|射中 目標
1fa81|kite|風箏
1f3b2|dice|骰子
1fa84|magic wand|魔法棒 魔法
1f4f7|camera|相機 拍照
1f3b7|saxophone|薩克斯風
1f3ba|trumpet|小號 喇叭
1f3b8|guitar|吉他
1f3bb|violin|小提琴
1f941|drum|鼓 打鼓
1fa87|maracas|沙鈴
1f4fa|tv|電視
1f3ac|clapper|開拍 電影
1f48e|gem|寶石 鑽石
1f4a1|light bulb|燈泡 好主意 想到了
1f9f9|broom|掃把 打掃
1f9e6|socks|襪子
1f393|graduation|畢業 博士帽
1f451|crown|皇冠 國王 公主
2602_fe0f|umbrella|雨傘
270f_fe0f|pencil|鉛筆 寫字
1f4da|books|書 讀書
1f4c8|chart up|進步 變好
1f4e6|package|包裹 箱子
23f0|alarm clock|鬧鐘 時間 起床
231b|hourglass|沙漏 時間
1f514|bell|鈴鐺 鐘
1f4e3|megaphone|大聲公 注意
1f50e|magnifier|放大鏡 找一找 搜尋
1f52e|crystal ball|水晶球 魔法
1f4ac|speech bubble|說話 對話
2757|exclamation|驚嘆號 注意
2753|question|問號 問題 為什麼
274c|cross|錯 叉叉 不對
2705|check|對 打勾 正確 答對
1f195|new|新的
1f197|ok button|OK 好
1f3b6|music|音樂 唱歌
1f3c1|checkered flag|終點 完成 旗子`;
  const LIST = RAW.split('\n').map(l => { const [cp, en, zh] = l.split('|'); return {cp, en, zh, q: (en + ' ' + zh).toLowerCase()}; });
  const url = cp => `https://fonts.gstatic.com/s/e/notoemoji/latest/${cp}/512.gif`;
  const toCp = e => [...e].map(c => c.codePointAt(0).toString(16)).filter(h => h !== 'fe0f').join('_');
  const BY = {}; LIST.forEach(x => { BY[x.cp.replace(/_fe0f/g, '')] = x.cp; });
  window.GIFS = {
    list: LIST, url,
    search(q) { q = (q || '').trim().toLowerCase(); if (!q) return LIST; const ws = q.split(/\s+/); return LIST.filter(x => ws.every(w => x.q.includes(w))); },
    of(emoji) { const cp = BY[toCp(emoji)]; return cp ? url(cp) : null; } // 某個 emoji 有沒有動態版
  };
})();
