#!/usr/bin/env node
/**
 * 從 _source/<專案>/ 的 CSS 與 HTML 抽出設計 token 摘要，寫成 _source/_dump.md
 * 只抽關鍵區塊（:root 變數、字型、keyframes、主要 class），避免整檔讀進來。
 * 用法：node tools/extract.mjs
 */
import { readFileSync, writeFileSync, readdirSync, statSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "_source");

const out = [];
const dirs = readdirSync(SRC).filter((d) => statSync(join(SRC, d)).isDirectory() && !d.startsWith("_"));

for (const dir of dirs) {
  out.push(`\n\n${"=".repeat(70)}\n## ${dir}\n${"=".repeat(70)}`);
  const files = readdirSync(join(SRC, dir));

  for (const f of files) {
    const p = join(SRC, dir, f);
    if (statSync(p).size > 900_000) { out.push(`\n### ${f} —— 略過（${(statSync(p).size/1024).toFixed(0)}KB 太大）`); continue; }
    const txt = readFileSync(p, "utf8");

    // :root / 自訂屬性區塊（含 html/body 上的變數宣告）
    const roots = [...txt.matchAll(/(?:^|\n)\s*(:root|html|body|\.[\w-]+)\s*\{([^{}]*--[^{}]*)\}/g)]
      .map((m) => `${m[1]} {${m[2]}}`)
      .filter((s) => s.includes("--"));

    // 字型
    const imports = [...txt.matchAll(/@import[^;]+;/g)].map((m) => m[0]);
    const fontLinks = [...txt.matchAll(/href="(https:\/\/fonts\.googleapis[^"]+)"/g)].map((m) => m[1]);
    const families = [...new Set([...txt.matchAll(/font-family\s*:\s*([^;}\n]+)/g)].map((m) => m[1].trim()))];

    // 動態
    const keyframes = [...new Set([...txt.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]))];
    const transitions = [...new Set([...txt.matchAll(/transition\s*:\s*([^;}\n]+)/g)].map((m) => m[1].trim()))].slice(0, 6);

    // 形狀
    const radii = [...new Set([...txt.matchAll(/border-radius\s*:\s*([^;}\n]+)/g)].map((m) => m[1].trim()))].slice(0, 8);
    const shadows = [...new Set([...txt.matchAll(/box-shadow\s*:\s*([^;}\n]+)/g)].map((m) => m[1].trim()))].slice(0, 6);

    // 直接寫死的色碼（統計出現次數最高的）
    const hexes = {};
    for (const m of txt.matchAll(/#[0-9a-fA-F]{6}\b/g)) { const h = m[0].toLowerCase(); hexes[h] = (hexes[h] || 0) + 1; }
    const topHex = Object.entries(hexes).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([h, n]) => `${h}(${n})`);

    // 檔頭註解（作者常在這裡寫風格說明）
    const head = (txt.match(/\/\*[\s\S]{0,600}?\*\//) || [""])[0].trim();

    if (!roots.length && !families.length && !topHex.length) continue;

    out.push(`\n### ${f}（${(statSync(p).size/1024).toFixed(0)}KB）`);
    if (head && head.length > 40) out.push(`檔頭註解：\n${head}`);
    if (roots.length) out.push(`變數區塊：\n${roots.join("\n").slice(0, 3000)}`);
    if (imports.length || fontLinks.length) out.push(`字型載入：${[...imports, ...fontLinks].join(" | ").slice(0, 400)}`);
    if (families.length) out.push(`font-family：${families.slice(0, 8).join(" ｜ ").slice(0, 500)}`);
    if (radii.length) out.push(`圓角：${radii.join(" ｜ ")}`);
    if (shadows.length) out.push(`陰影：${shadows.join(" ｜ ").slice(0, 400)}`);
    if (keyframes.length) out.push(`動畫：${keyframes.join(", ")}`);
    if (transitions.length) out.push(`轉場：${transitions.join(" ｜ ").slice(0, 300)}`);
    if (topHex.length) out.push(`高頻色碼：${topHex.join(" ")}`);
  }
}

writeFileSync(join(SRC, "_dump.md"), out.join("\n"), "utf8");
console.log(`寫出 _source/_dump.md（${dirs.length} 個專案，${(out.join("\n").length / 1024).toFixed(0)}KB）`);
