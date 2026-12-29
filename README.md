# 風格庫

樹遠的視覺風格系統，**20 套**：文件與介面 8 套 ＋ 遊戲題材 12 套。
每一套都從既有作品抽取，色值是實際用過並驗收過的，不是重新設計的。

一次定義，四種輸出：網頁 CSS、Unity、投影片、AI 工單。

**線上版**：https://treefar.link/style-library/ 　**原始碼**：https://github.com/treefar/style-library
這個資料夾就是該 repo 的工作區，改完跑 build 再 `git push` 線上就更新。

> 2026-08-12 由原本的「claude design風格庫」與「claude design遊戲風格庫」兩座合併而成。
> 兩者的產生器本來就同源，差別只在風格內容，合併後只剩一份 `tools/`、一個 port、一個 skill。
> 合併前的兩個舊資料夾已於 2026-08-13 刪除（20 個風格 JSON 逐檔比對確認內容相同才刪）。

## 三十秒上手

```bash
node tools/serve.mjs
```

開 http://localhost:5811 → 左上角切分類（全部／文件與介面／遊戲題材）→ 點風格 → 右邊看預覽 → 「套用指令」分頁按複製 → 貼回 Claude Code。

## 試用靛藍儀表板

在文件與介面選「靛藍儀表板」，用「只看待處理」篩掉已定稿的教材，或輸入「作業」找出待補件的說明。可用 Tab 移動焦點、空白鍵切換篩選。沒有篩選條件時，「重設」會停用。切換深淺色會保留篩選條件，展開「元件與色票」可比較兩種配色。

網頁引用 `dist/css/theme-dashboard-indigo.css`，以 `.ds-wrap` 包住 `.ds-actions` 操作列及 `.ds-grid` 卡片區。操作列從 480px 起橫排，卡片從 768px 起兩欄、1024px 起三欄。切換鈕用 `aria-pressed`，停用用原生 `disabled`。搜尋與篩選邏輯可參閱 `tools/build.mjs` 的 `drawDashboard`。斷點與狀態說明保存在 `styles/dashboard-indigo.json`，並輸出到 `dist/tokens/dashboard-indigo.json`。

### 在本機重建與驗收

```sh
npm run build
npm run validate
npm test
npm run test:browser
```

前三步只需 Node.js 與 npm。驗證應為 0 個錯誤，現有三套單深色色組各保留一則警告。瀏覽器測試另需已安裝的 Google Chrome 和可由 Node.js 載入的 `playwright` 套件。若沿用共用安裝，將 `NODE_PATH` 指向該環境的 `node_modules`。測試離線開啟本機 `index.html`，檢查 390、480、768、1024、1280px 的欄數、焦點、按下、停用、篩選與重設。可選設 `STYLE_QA_DIR` 儲存截圖。

這次試點可用下列指令比對原始版本。未列入試點的風格與輸出應無差異，結束碼應為 0。

```sh
git diff --exit-code 0f97819 -- styles dist ':(exclude)styles/dashboard-indigo.json' ':(exclude)dist/css/theme-dashboard-indigo.css' ':(exclude)dist/tokens/dashboard-indigo.json'
```

## 文件與介面 8 套（`category: doc`）

| id | 名稱 | 抽取來源 | 深色模式 |
|---|---|---|---|
| `comic-edition` | 💥 漫畫特刊 | 樹德動遊系網 COMIC EDITION | 無（刻意） |
| `paper-journal` | 📖 紙上期刊 | AI 與互動媒體特論投影片 版型 B | 有 |
| `midnight-lab` | 🧪 深夜實驗室 | 同上 版型 A | 有（主場） |
| `klein-blue` | 🔷 克萊因藍 | 同上 版型 C | 無（本身就是深藍） |
| `rpg-window` | ⚔️ RPG 訊息視窗 | RPG Maker Hub 使用手冊 | 有 |
| `spec-console` | 🎛️ 規格控制台 | Unity Project Composer | 有 |
| `dashboard-indigo` | 🚦 靛藍儀表板 | 遊戲專題進度控管系統規劃書 | 有 |
| `pipeline-teal` | 🛠️ 管線青 | AI 影片一條龍製作管線圖 | 有 |

## 遊戲題材 12 套（`category: game`）

| id | 名稱 | 抽自 Claude Design 專案 | 預設模式 |
|---|---|---|---|
| `muse-dash` | 🍬 糖果流行 | muse dash風格 | 淺 |
| `capcom-codex` | 📜 典籍金箔 | 卡普空風格 | 淺（有深色） |
| `gris-watercolor` | 🎨 水彩由灰轉彩 | GRIS風格 (Template) | 淺 |
| `mario-8bit` | 🍄 8-bit 磚塊世界 | mario風格個人網 | 固定 |
| `witch-night` | 🌙 夜巫金光 | 林中小女巫風格遊戲介面 | 深 |
| `sumi-getsufuu` | 🏮 和紙墨繪 | 月風魔傳-不朽之月 | 深 |
| `tsubaki-rose` | 🌺 薔薇與椿 | 薔薇與樁風格遊戲介面 | 淺（有深色） |
| `urban-legend` | 🔦 怪異事件簿 | 都市傳說解體中心遊戲風格模版 | 深 |
| `thirteenth-frame` | 🕯️ 第十三格 | 恐怖風投影片 | 深 |
| `jp-classic-gold` | ⛩️ 墨金古典 | 日式古典遊戲風 | 深 |
| `crt-console` | 📺 CRT 主機介面 | 動物森友會遊戲介面 →《地下鐵之夜》 | 深 |
| `rustport-night` | 🏮 鏽港夜行 | 風來之國風格遊戲介面 →《鏽港夜行》 | 深 |

遊戲那 12 套多數專案本身就附原生設計系統 CSS（`muse.css`、`tokens.css`、`styles.css`），色值是原樣搬過來的，不是逆向猜的；原始檔在 `_source/`。

## 目錄結構

```
styles/*.json        唯一真相來源。要改風格改這裡。
                     每個檔第二個欄位是 category（doc / game），決定它在網頁的哪一區。
tools/build.mjs      產生器。改完 JSON 跑 node tools/build.mjs。
tools/extract.mjs    從 _source 重抽 token 摘要（只有遊戲那批用得到）。
tools/serve.mjs      本機預覽伺服器（port 5811）。
_source/             遊戲那 12 套從 Claude Design 匯出的原始 CSS 與 HTML，最權威的參考。
                     _source/_archives/ 是原始 zip（13 個、150 MB，含 muse dash 的角色圖與音效）。
dist/                產生物，每次 build 會覆蓋，不要手改。
  css/theme-<id>.css       網頁與 HTML 遊戲直接用
  tokens/<id>.json         扁平 token，給任何程式讀
  unity/<PascalId>.uss     Unity UI Toolkit
  unity/DesignStyleLibrary.cs   Unity C# 色票，含明暗切換
  pptx/<id>.json           給 treefar-pptx-style skill 的主題參數
  index.json               風格清單（含 categories 分組計數）
index.html           風格庫網頁，資料內嵌，可離線開（字型會退回系統字）。
                     本機預覽與 GitHub Pages 共用這一份，不留第二份副本。
.nojekyll            GitHub Pages 用，別刪
```

## 四種套用方式

**網頁／HTML 遊戲／Artifact**
`<link>` 或內嵌 `dist/css/theme-<id>.css`，元素掛 `.ds-card`、`.ds-btn`、`.ds-chip`、`.ds-callout`、`.ds-table`、`.ds-h1`~`.ds-h3`、`.ds-body`、`.ds-eyebrow`。深淺模式已內建 `prefers-color-scheme` 與 `[data-theme]` 兩條路徑。

**Unity**
`DesignStyleLibrary.cs` 進 `Assets/Scripts/Design/`、`.uss` 進 `Assets/UI/`。取色 `DesignStyleLibrary.PaperJournal.Accent(dark)`。
半透明色已轉成 `#RRGGBBAA`（Unity 吃得下），但疊在什麼背景上會影響觀感，落地時要實際看過。

**投影片**
把 `dist/pptx/<id>.json` 餵給 `treefar-pptx-style` skill。`layout` 欄位的版面規則是硬要求。

**交給 AI 做**
網頁上「套用指令」分頁複製一段完整指令，貼回 Claude Code。它會載入 `style-library` skill 讀同一份 JSON，所以網頁與 AI 永遠一致。

## 每個風格定義了什麼

不只是配色。每個 JSON 都含：

- **色彩**：深淺兩套完整色票、語意色、狀態淡底；遊戲那批另有 `extraColors`（如 witch-night 的藥草／藥水／魔法／火／詛咒 5 色）
- **字型**：三種字族、字級階梯、字距、字重、以及「字型紀律」一句話說明什麼絕不能改
- **形狀**：圓角、邊框、陰影、八階間距、版心寬度、形狀紀律
- **元件**：按鈕、卡片、標題、標籤、表格、提醒框各自的做法
- **動態**：時長、緩動曲線、簽名動畫的 keyframes、以及 reduced-motion 降級
- **素材語彙**：插圖風格、圖示、紋理、音效調性、可直接用的 AI 生圖 prompt
- **Unity**：色彩空間、UI Toolkit 注意事項、材質、後製
- **投影片**：字型、色彩、版面規則

## 加新風格

- 風格資料檢查：`npm run validate`。
- 回歸測試：`npm test`。
複製任一 `styles/*.json` 當骨架，改 `id`、`category`（`doc` 或 `game`）與內容，跑 `node tools/build.mjs`。網頁與 dist 會自動包含它，分區與計數也會自動更新。`category` 填錯或漏填，build 會直接報錯擋下。

若新風格有無法從 token 推導的識別特徵（像漫畫的實心偏移陰影、和紙三層疊、mario 的四邊 inset 陰影），要在 `tools/build.mjs` 的 `SIGNATURE` 表補一段 CSS，`%S%` 是 scope 佔位符。

要加第三個分類（例如「品牌識別」），改 `tools/build.mjs` 最上面的 `CATEGORIES` 表加一筆即可，網頁篩選與分區會自己長出來。

從 Claude Design 匯出新的遊戲風格：開專案 → Share → Export → **Project HTML** → **Project archive**（免費即時）→ Export，zip 落在桌面，把 CSS/HTML 抽進 `_source/` 後跑 `node tools/extract.mjs` 看 token 摘要，再依摘要寫 JSON。

## 產生紀錄

- 文件那 8 套：2026-08-10 抽取，來源為 `Desktop/最新網頁/styles.css` ＋ 六個 Claude Artifacts
- 遊戲那 12 套：2026-08-10 匯出，來源為 claude.ai Design 的 Project archive（官方匯出，非逆向抓取）；2026-08-11 補完 `crt-console` 與 `rustport-night` 兩套。`crt-console` 的來源專案名叫「動物森友會」但成品不是動森風，命名以成品為準
- 2026-08-12 兩庫合併：20 套 × 4 種格式重新產出，20 組 computed style 在瀏覽器逐一確認互不相同，分類篩選（全部 20／文件 8／遊戲 12）與分區標題實測正常，console 無錯誤
- 2026-08-13 上線：新開 repo `treefar/style-library`，Pages `main:/` 已 built，線上實測 20 套與分類篩選正常。舊的 `design-style-library`、`game-style-library` 兩站首頁換成轉跳頁（3 秒自動跳，已實測跳到新站），舊連結不會斷。首頁 Hub 的兩張卡合併成一張並補了新預覽圖
