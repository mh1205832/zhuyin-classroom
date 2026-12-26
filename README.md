# zhuyin-classroom
字遊小學堂 注音與國語線上教室

## 語音（v273 起）
- `tts.js` 接管瀏覽器朗讀：先播 `audio/zh`、`audio/en` 的預錄語音，沒有檔案才用裝置內建語音。
- 檔名＝文字的雜湊，索引在 `audio/index.js`（含每個字的時間，用來跟著亮字）。
- 新增課文或書之後，新句子要另外產生語音檔，否則會用裝置語音。

## 開放資源
- 語音：[Kokoro-82M](https://github.com/hexgrad/kokoro)（Apache 2.0），模型檔取自 sherpa-onnx。
- 繪本 `sb5.js`、`books_cc.js`、`art/cc/`：[African Storybook](https://www.africanstorybook.org)／[Global ASP](https://github.com/global-asp/global-asp)，CC BY。作者、插畫者寫在每本書上；英文略有簡化，中文為改寫。
- 公版書 `sb4.js`、`books_pd.js`：Project Gutenberg。

- 注音依據：教育部《國語辭典簡編本》（114/09/25 版）逐詞比對；「一、不」照《國語小字典》例句標連讀變調，三聲連讀標本調（語音會變調）。

Updated 2026-12-26 v275.
