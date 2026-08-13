// 風格庫 Unity 色票
// 由 tools/build.mjs 從 styles/*.json 產生，不要直接改這個檔。
// 放進 Assets/Scripts/Design/ 即可用：DesignStyleLibrary.PaperJournal.Accent
using UnityEngine;

namespace Design
{
    public readonly struct DesignStyle
    {
        public readonly string Id, Name;
        public readonly Color LightBg, LightSurface, LightInk, LightMuted, LightLine, LightAccent, LightAccent2;
        public readonly Color DarkBg, DarkSurface, DarkInk, DarkMuted, DarkLine, DarkAccent, DarkAccent2;
        public readonly Color Ok, Warn, Danger;
        public readonly float Radius, BorderWidth;
        public readonly bool SupportsDark;

        public DesignStyle(string id, string name,
            Color lightBg, Color lightSurface, Color lightInk, Color lightMuted, Color lightLine, Color lightAccent, Color lightAccent2,
            Color darkBg, Color darkSurface, Color darkInk, Color darkMuted, Color darkLine, Color darkAccent, Color darkAccent2,
            Color ok, Color warn, Color danger, float radius, float borderWidth, bool supportsDark)
        {
            Id = id; Name = name;
            LightBg = lightBg; LightSurface = lightSurface; LightInk = lightInk; LightMuted = lightMuted;
            LightLine = lightLine; LightAccent = lightAccent; LightAccent2 = lightAccent2;
            DarkBg = darkBg; DarkSurface = darkSurface; DarkInk = darkInk; DarkMuted = darkMuted;
            DarkLine = darkLine; DarkAccent = darkAccent; DarkAccent2 = darkAccent2;
            Ok = ok; Warn = warn; Danger = danger;
            Radius = radius; BorderWidth = borderWidth; SupportsDark = supportsDark;
        }

        // 依目前是否深色模式取色。dark 參數請自行接 Editor 的 isProSkin 或執行期設定。
        public Color Bg(bool dark)      => dark && SupportsDark ? DarkBg : LightBg;
        public Color Surface(bool dark) => dark && SupportsDark ? DarkSurface : LightSurface;
        public Color Ink(bool dark)     => dark && SupportsDark ? DarkInk : LightInk;
        public Color Muted(bool dark)   => dark && SupportsDark ? DarkMuted : LightMuted;
        public Color Line(bool dark)    => dark && SupportsDark ? DarkLine : LightLine;
        public Color Accent(bool dark)  => dark && SupportsDark ? DarkAccent : LightAccent;
        public Color Accent2(bool dark) => dark && SupportsDark ? DarkAccent2 : LightAccent2;
    }

    public static class DesignStyleLibrary
    {
        static Color H(string hex)
        {
            ColorUtility.TryParseHtmlString(hex, out var c);
            return c;
        }

        /// <summary>漫畫特刊（Comic Edition）— 美式漫畫分格加網點紙。黑框粗、對比強、看得見聲音。</summary>
        public static readonly DesignStyle ComicEdition = new DesignStyle(
            id: "comic-edition", name: "漫畫特刊",
            lightBg: H("#f4ecd8"), lightSurface: H("#fffaf0"), lightInk: H("#0f0d0a"),
            lightMuted: H("#5a5148"), lightLine: H("#0f0d0a"), lightAccent: H("#e63946"), lightAccent2: H("#1d4ed8"),
            darkBg: H("#f4ecd8"), darkSurface: H("#fffaf0"), darkInk: H("#0f0d0a"),
            darkMuted: H("#5a5148"), darkLine: H("#0f0d0a"), darkAccent: H("#e63946"), darkAccent2: H("#1d4ed8"),
            ok: H("#1d4ed8"), warn: H("#ffd60a"), danger: H("#e63946"),
            radius: 0f, borderWidth: 5f,
            supportsDark: false);

        /// <summary>靛藍儀表板（Dashboard Indigo）— 淺藍灰底、靛紫主色、柔和陰影與 14px 圓角。紅黃綠燈是核心語彙。</summary>
        public static readonly DesignStyle DashboardIndigo = new DesignStyle(
            id: "dashboard-indigo", name: "靛藍儀表板",
            lightBg: H("#F5F6FB"), lightSurface: H("#FFFFFF"), lightInk: H("#151924"),
            lightMuted: H("#7B8398"), lightLine: H("#E2E5F0"), lightAccent: H("#5647E6"), lightAccent2: H("#4636D6"),
            darkBg: H("#0C1017"), darkSurface: H("#141A26"), darkInk: H("#E9ECF5"),
            darkMuted: H("#6E7890"), darkLine: H("#262F3F"), darkAccent: H("#8E82FF"), darkAccent2: H("#A79CFF"),
            ok: H("#1E9D56"), warn: H("#C9820F"), danger: H("#D6382F"),
            radius: 12f, borderWidth: 1f,
            supportsDark: true);

        /// <summary>克萊因藍（Klein Blue）— 整片國際克萊因藍配橘與黃。零圓角、超粗字、直角色塊。最有膽的一套。</summary>
        public static readonly DesignStyle KleinBlue = new DesignStyle(
            id: "klein-blue", name: "克萊因藍",
            lightBg: H("#002FA7"), lightSurface: H("#FFFFFF14"), lightInk: H("#FFFFFF"),
            lightMuted: H("#B9C6F2"), lightLine: H("#FFFFFF40"), lightAccent: H("#FF8A3D"), lightAccent2: H("#FFD23F"),
            darkBg: H("#002FA7"), darkSurface: H("#FFFFFF14"), darkInk: H("#FFFFFF"),
            darkMuted: H("#B9C6F2"), darkLine: H("#FFFFFF40"), darkAccent: H("#FF8A3D"), darkAccent2: H("#FFD23F"),
            ok: H("#FFD23F"), warn: H("#FF8A3D"), danger: H("#FF5C4D"),
            radius: 0f, borderWidth: 1f,
            supportsDark: false);

        /// <summary>深夜實驗室（Midnight Lab）— 深藍底、薄荷綠螢光、等寬字與座標網格。技術感但不冰冷。</summary>
        public static readonly DesignStyle MidnightLab = new DesignStyle(
            id: "midnight-lab", name: "深夜實驗室",
            lightBg: H("#EEF3FA"), lightSurface: H("#FFFFFF"), lightInk: H("#0B1120"),
            lightMuted: H("#5A6C88"), lightLine: H("#0B112024"), lightAccent: H("#0E8F7C"), lightAccent2: H("#A8760A"),
            darkBg: H("#0B1120"), darkSurface: H("#152039"), darkInk: H("#E9F0FB"),
            darkMuted: H("#96A8C6"), darkLine: H("#96AFD22B"), darkAccent: H("#5BE3CB"), darkAccent2: H("#F6BE4F"),
            ok: H("#0E8F7C"), warn: H("#A8760A"), danger: H("#C24634"),
            radius: 14f, borderWidth: 1f,
            supportsDark: true);

        /// <summary>紙上期刊（Paper Journal）— 米色紙、森綠與磚紅、明體標題。學術場合最不會出事的一套。</summary>
        public static readonly DesignStyle PaperJournal = new DesignStyle(
            id: "paper-journal", name: "紙上期刊",
            lightBg: H("#F5F4EC"), lightSurface: H("#FDFCF6"), lightInk: H("#232B21"),
            lightMuted: H("#67705E"), lightLine: H("#232B2129"), lightAccent: H("#2F6B4F"), lightAccent2: H("#BC4F2C"),
            darkBg: H("#171B16"), darkSurface: H("#1F241E"), darkInk: H("#E8EBE2"),
            darkMuted: H("#9AA592"), darkLine: H("#E8EBE229"), darkAccent: H("#7FC7A4"), darkAccent2: H("#E08A66"),
            ok: H("#2F6B4F"), warn: H("#BC4F2C"), danger: H("#9E3B1F"),
            radius: 4f, borderWidth: 1f,
            supportsDark: true);

        /// <summary>管線青（Pipeline Teal）— 青綠主色配四色語意軌道。專門畫流程：本地／雲端／把關／分家一眼分得出來。</summary>
        public static readonly DesignStyle PipelineTeal = new DesignStyle(
            id: "pipeline-teal", name: "管線青",
            lightBg: H("#e9edf3"), lightSurface: H("#ffffff"), lightInk: H("#141c27"),
            lightMuted: H("#576576"), lightLine: H("#d5dde7"), lightAccent: H("#0a7d9e"), lightAccent2: H("#0a8f7e"),
            darkBg: H("#080b11"), darkSurface: H("#121826"), darkInk: H("#e6edf6"),
            darkMuted: H("#5f6f85"), darkLine: H("#26324a"), darkAccent: H("#46c6e6"), darkAccent2: H("#37e0c8"),
            ok: H("#0a8f7e"), warn: H("#b06a00"), danger: H("#cf1e63"),
            radius: 14f, borderWidth: 1f,
            supportsDark: true);

        /// <summary>RPG 訊息視窗（RPG Window）— 金褐描邊的深色訊息框，等寬字標題與閃爍游標。工具文件也能有角色。</summary>
        public static readonly DesignStyle RpgWindow = new DesignStyle(
            id: "rpg-window", name: "RPG 訊息視窗",
            lightBg: H("#f1f2f6"), lightSurface: H("#ffffff"), lightInk: H("#1b1e2b"),
            lightMuted: H("#8b90a3"), lightLine: H("#e2e4ec"), lightAccent: H("#9c6a12"), lightAccent2: H("#c79438"),
            darkBg: H("#0f1118"), darkSurface: H("#171a24"), darkInk: H("#e8e9f1"),
            darkMuted: H("#767c91"), darkLine: H("#262a37"), darkAccent: H("#e0a94a"), darkAccent2: H("#b6853a"),
            ok: H("#2c8a58"), warn: H("#9a6f18"), danger: H("#b0472f"),
            radius: 10f, borderWidth: 1f,
            supportsDark: true);

        /// <summary>規格控制台（Spec Console）— 冷灰底、靛紫主色、14px 小字。資訊密度最高，狀態同時用顏色與形狀編碼。</summary>
        public static readonly DesignStyle SpecConsole = new DesignStyle(
            id: "spec-console", name: "規格控制台",
            lightBg: H("#F6F6F8"), lightSurface: H("#FFFFFF"), lightInk: H("#1A1A22"),
            lightMuted: H("#75758A"), lightLine: H("#DCDCE4"), lightAccent: H("#4B3FC4"), lightAccent2: H("#8A6416"),
            darkBg: H("#0F1016"), darkSurface: H("#171922"), darkInk: H("#EDEDF2"),
            darkMuted: H("#82859A"), darkLine: H("#2B2F3D"), darkAccent: H("#9A90FF"), darkAccent2: H("#E0B25C"),
            ok: H("#2F7D57"), warn: H("#8A6416"), danger: H("#A6402D"),
            radius: 6f, borderWidth: 1f,
            supportsDark: true);

        /// <summary>典籍金箔（Capcom Codex）— 羊皮紙配金箔線框，Cinzel 大寫襯線加紋章徽記。卡普空式的中世紀典籍派頭。</summary>
        public static readonly DesignStyle CapcomCodex = new DesignStyle(
            id: "capcom-codex", name: "典籍金箔",
            lightBg: H("#f4ead8"), lightSurface: H("#efe2bf"), lightInk: H("#1c1308"),
            lightMuted: H("#5a3a14"), lightLine: H("#5a3a14"), lightAccent: H("#8a5a1a"), lightAccent2: H("#b88a3a"),
            darkBg: H("#1a1208"), darkSurface: H("#2a1e10"), darkInk: H("#e6d4ad"),
            darkMuted: H("#8a7a55"), darkLine: H("#5a3a14"), darkAccent: H("#b88a3a"), darkAccent2: H("#e6c87a"),
            ok: H("#4a5a3a"), warn: H("#b88a3a"), danger: H("#6a1a1a"),
            radius: 0f, borderWidth: 1f,
            supportsDark: true);

        /// <summary>CRT 主機介面（Subway Nocturne / CRT Console）— 像素 RPG 主機介面，一套骨架四種題材皮膚。掃描線、4x 像素、打字機對白。</summary>
        public static readonly DesignStyle CrtConsole = new DesignStyle(
            id: "crt-console", name: "CRT 主機介面",
            lightBg: H("#0d1024"), lightSurface: H("#1e2447"), lightInk: H("#e8ecff"),
            lightMuted: H("#8b93c9"), lightLine: H("#3d4680"), lightAccent: H("#ff4d6d"), lightAccent2: H("#4ad9d9"),
            darkBg: H("#0d1024"), darkSurface: H("#1e2447"), darkInk: H("#e8ecff"),
            darkMuted: H("#8b93c9"), darkLine: H("#3d4680"), darkAccent: H("#ff4d6d"), darkAccent2: H("#4ad9d9"),
            ok: H("#4ad9d9"), warn: H("#ffcf5c"), danger: H("#ff4d6d"),
            radius: 0f, borderWidth: 3f,
            supportsDark: false);

        /// <summary>水彩由灰轉彩（GRIS Watercolor）— 紙張質感、極簡留白、優雅襯線。每個章節一個主色，從灰慢慢長出顏色。</summary>
        public static readonly DesignStyle GrisWatercolor = new DesignStyle(
            id: "gris-watercolor", name: "水彩由灰轉彩",
            lightBg: H("#ece5d9"), lightSurface: H("#fffdf6"), lightInk: H("#2c2823"),
            lightMuted: H("#756c5e"), lightLine: H("#d8cfbd"), lightAccent: H("#2f7596"), lightAccent2: H("#bd564a"),
            darkBg: H("#ece5d9"), darkSurface: H("#fffdf6"), darkInk: H("#2c2823"),
            darkMuted: H("#756c5e"), darkLine: H("#d8cfbd"), darkAccent: H("#2f7596"), darkAccent2: H("#bd564a"),
            ok: H("#6f9266"), warn: H("#dbab44"), danger: H("#bd564a"),
            radius: 5f, borderWidth: 1f,
            supportsDark: false);

        /// <summary>墨金古典（JP Classic Gold）— 墨色底配金與朱銅，毛筆漢字標題加等寬字機構感。日式古典 RPG 的正統派頭。</summary>
        public static readonly DesignStyle JpClassicGold = new DesignStyle(
            id: "jp-classic-gold", name: "墨金古典",
            lightBg: H("#0a0807"), lightSurface: H("#1b1510"), lightInk: H("#f0e7d2"),
            lightMuted: H("#6a614f"), lightLine: H("#2a2218"), lightAccent: H("#e6b85c"), lightAccent2: H("#c47a4a"),
            darkBg: H("#0a0807"), darkSurface: H("#1b1510"), darkInk: H("#f0e7d2"),
            darkMuted: H("#6a614f"), darkLine: H("#2a2218"), darkAccent: H("#e6b85c"), darkAccent2: H("#c47a4a"),
            ok: H("#8fae6a"), warn: H("#e6b85c"), danger: H("#d46a5a"),
            radius: 0f, borderWidth: 1f,
            supportsDark: true);

        /// <summary>8-bit 磚塊世界（Mario 8-bit）— NES 原始色票、4px 像素格、內陰影做出立體磚塊。所有動畫都用 steps()，不准平滑。</summary>
        public static readonly DesignStyle Mario8bit = new DesignStyle(
            id: "mario-8bit", name: "8-bit 磚塊世界",
            lightBg: H("#5C94FC"), lightSurface: H("#FFF8E0"), lightInk: H("#201810"),
            lightMuted: H("#4c2810"), lightLine: H("#201810"), lightAccent: H("#C84C0C"), lightAccent2: H("#FCBC00"),
            darkBg: H("#5C94FC"), darkSurface: H("#FFF8E0"), darkInk: H("#201810"),
            darkMuted: H("#4c2810"), darkLine: H("#201810"), darkAccent: H("#C84C0C"), darkAccent2: H("#FCBC00"),
            ok: H("#00A800"), warn: H("#FCBC00"), danger: H("#C84C0C"),
            radius: 2f, borderWidth: 4f,
            supportsDark: false);

        /// <summary>糖果流行（Muse Dash / Candy Pop）— 二次元節奏遊戲的繽紛感。泡泡糖粉配薄荷青，粗墨框加 7px 實心陰影，圓角大到 34px。</summary>
        public static readonly DesignStyle MuseDash = new DesignStyle(
            id: "muse-dash", name: "糖果流行",
            lightBg: H("#fff4fa"), lightSurface: H("#ffffff"), lightInk: H("#2b1b3d"),
            lightMuted: H("#6b5a7e"), lightLine: H("#2b1b3d"), lightAccent: H("#ff3d97"), lightAccent2: H("#1fd0d6"),
            darkBg: H("#fff4fa"), darkSurface: H("#ffffff"), darkInk: H("#2b1b3d"),
            darkMuted: H("#6b5a7e"), darkLine: H("#2b1b3d"), darkAccent: H("#ff3d97"), darkAccent2: H("#1fd0d6"),
            ok: H("#1fd0d6"), warn: H("#ffd23f"), danger: H("#ff7a7a"),
            radius: 22f, borderWidth: 4f,
            supportsDark: false);

        /// <summary>鏽港夜行（Rustport Night）— 暖橘燈火配深紫夜色，奶油色 3px 描邊框。高解析像素 JRPG 的完整 HUD。</summary>
        public static readonly DesignStyle RustportNight = new DesignStyle(
            id: "rustport-night", name: "鏽港夜行",
            lightBg: H("#14122a"), lightSurface: H("#231a33"), lightInk: H("#f4dcae"),
            lightMuted: H("#7a6a8c"), lightLine: H("#f4dcae"), lightAccent: H("#ef8a3c"), lightAccent2: H("#48b3a4"),
            darkBg: H("#14122a"), darkSurface: H("#231a33"), darkInk: H("#f4dcae"),
            darkMuted: H("#7a6a8c"), darkLine: H("#f4dcae"), darkAccent: H("#ef8a3c"), darkAccent2: H("#48b3a4"),
            ok: H("#79c25c"), warn: H("#f6c65b"), danger: H("#d8483e"),
            radius: 0f, borderWidth: 3f,
            supportsDark: false);

        /// <summary>和紙墨繪（Sumi-e Getsufuu）— 朱紅、金與和紙纖維。紙底三態可切換：生紙、墨夜、血月。書法體標題。</summary>
        public static readonly DesignStyle SumiGetsufuu = new DesignStyle(
            id: "sumi-getsufuu", name: "和紙墨繪",
            lightBg: H("#e7d9b8"), lightSurface: H("#f0e8d3"), lightInk: H("#1a0f0a"),
            lightMuted: H("#5e4a32"), lightLine: H("#9a8868"), lightAccent: H("#c8341d"), lightAccent2: H("#806230"),
            darkBg: H("#14100c"), darkSurface: H("#1f1812"), darkInk: H("#e7d9b8"),
            darkMuted: H("#9a8868"), darkLine: H("#806230"), darkAccent: H("#c8341d"), darkAccent2: H("#c9a04a"),
            ok: H("#3d6a4a"), warn: H("#806230"), danger: H("#8c1c10"),
            radius: 0f, borderWidth: 1f,
            supportsDark: true);

        /// <summary>第十三格（The Thirteenth Frame）— 暗底冷光青配暖金，金萱襯線加細顆粒。安靜到讓人不安的視覺小說調性。</summary>
        public static readonly DesignStyle ThirteenthFrame = new DesignStyle(
            id: "thirteenth-frame", name: "第十三格",
            lightBg: H("#0a0a12"), lightSurface: H("#12121c"), lightInk: H("#e8e4d8"),
            lightMuted: H("#7a766e"), lightLine: H("#E8E4D84D"), lightAccent: H("#8fb8c8"), lightAccent2: H("#c9a961"),
            darkBg: H("#0a0a12"), darkSurface: H("#12121c"), darkInk: H("#e8e4d8"),
            darkMuted: H("#7a766e"), darkLine: H("#E8E4D84D"), darkAccent: H("#8fb8c8"), darkAccent2: H("#c9a961"),
            ok: H("#8fb8c8"), warn: H("#c9a961"), danger: H("#8b1a1a"),
            radius: 0f, borderWidth: 1f,
            supportsDark: true);

        /// <summary>薔薇與椿（Tsubaki & Rose）— 椿紅配和紙金，楷書體與墨滴動畫。大正浪漫的濃烈與克制。</summary>
        public static readonly DesignStyle TsubakiRose = new DesignStyle(
            id: "tsubaki-rose", name: "薔薇與椿",
            lightBg: H("#f4ecd8"), lightSurface: H("#ece1c4"), lightInk: H("#1a1310"),
            lightMuted: H("#6a5a44"), lightLine: H("#8a6a2a"), lightAccent: H("#c8102e"), lightAccent2: H("#c9a14a"),
            darkBg: H("#1a1310"), darkSurface: H("#2b2018"), darkInk: H("#f4ecd8"),
            darkMuted: H("#a8926a"), darkLine: H("#8a6a2a"), darkAccent: H("#c8102e"), darkAccent2: H("#e8c878"),
            ok: H("#4a6a48"), warn: H("#c9a14a"), danger: H("#8b1a1a"),
            radius: 0f, borderWidth: 1f,
            supportsDark: true);

        /// <summary>怪異事件簿（Urban Legend Dossier）— 深黑配血紅與螢光綠，雜訊與掃描線可調。三套主題：現場、檔案、賽博。</summary>
        public static readonly DesignStyle UrbanLegend = new DesignStyle(
            id: "urban-legend", name: "怪異事件簿",
            lightBg: H("#08080a"), lightSurface: H("#15131a"), lightInk: H("#ece7d8"),
            lightMuted: H("#6e685c"), lightLine: H("#2a2630"), lightAccent: H("#c8202a"), lightAccent2: H("#2dff8a"),
            darkBg: H("#08080a"), darkSurface: H("#15131a"), darkInk: H("#ece7d8"),
            darkMuted: H("#6e685c"), darkLine: H("#2a2630"), darkAccent: H("#c8202a"), darkAccent2: H("#2dff8a"),
            ok: H("#2dff8a"), warn: H("#f5b13a"), danger: H("#c8202a"),
            radius: 2f, borderWidth: 1f,
            supportsDark: true);

        /// <summary>夜巫金光（Night Witch）— 深藍紫夜色配月光羊皮與金線光暈。藥草綠、藥水粉、魔法青三支輔色。</summary>
        public static readonly DesignStyle WitchNight = new DesignStyle(
            id: "witch-night", name: "夜巫金光",
            lightBg: H("#f2eee2"), lightSurface: H("#fffdf6"), lightInk: H("#1a1d2e"),
            lightMuted: H("#6b6a78"), lightLine: H("#1A1D2E29"), lightAccent: H("#8a7330"), lightAccent2: H("#4a3a6a"),
            darkBg: H("#1a1d2e"), darkSurface: H("#232744"), darkInk: H("#e8e2d0"),
            darkMuted: H("#7a8aa8"), darkLine: H("#E8E2D02E"), darkAccent: H("#d4af37"), darkAccent2: H("#6b5689"),
            ok: H("#4f6a42"), warn: H("#9a5a26"), danger: H("#7a2f2f"),
            radius: 8f, borderWidth: 1f,
            supportsDark: true);

        public static readonly DesignStyle[] All =
        {
            ComicEdition,
            DashboardIndigo,
            KleinBlue,
            MidnightLab,
            PaperJournal,
            PipelineTeal,
            RpgWindow,
            SpecConsole,
            CapcomCodex,
            CrtConsole,
            GrisWatercolor,
            JpClassicGold,
            Mario8bit,
            MuseDash,
            RustportNight,
            SumiGetsufuu,
            ThirteenthFrame,
            TsubakiRose,
            UrbanLegend,
            WitchNight,
        };

        public static DesignStyle ById(string id)
        {
            foreach (var s in All) if (s.Id == id) return s;
            Debug.LogWarning($"[DesignStyleLibrary] 找不到風格 {id}，退回第一個。");
            return All[0];
        }
    }
}
