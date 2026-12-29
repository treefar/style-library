#!/usr/bin/env node
/**
 * 風格庫產生器（文件介面 ＋ 遊戲題材，合併版）
 * 讀 styles/*.json（唯一真相來源，每個風格用 category 欄位分 doc / game），產出：
 *   dist/css/theme-<id>.css      給網頁與 HTML 遊戲直接 <link>
 *   dist/tokens/<id>.json        扁平 token，給任何程式讀
 *   dist/unity/<Id>.uss          Unity UI Toolkit 樣式
 *   dist/unity/DesignStyleLibrary.cs  Unity C# 色票（含明暗切換）
 *   dist/pptx/<id>.json          給 treefar-pptx-style skill 的主題參數
 *   dist/index.json              風格清單
 *   index.html                   風格庫網頁（單檔，資料內嵌；本機預覽與 GitHub Pages 共用這一份）
 *
 * 用法：node tools/build.mjs
 */

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const p = (...s) => join(ROOT, ...s);

/* ── 各風格的「簽名 CSS」：無法由 token 推導、必須逐套手寫的識別特徵 ────────── */
const SIGNATURE = {
  "comic-edition": `
%S% .ds-card { box-shadow: 6px 6px 0 var(--ds-ink); border-width: 5px; }
%S% .ds-btn { border-width: 5px; box-shadow: 3px 3px 0 var(--ds-ink); font-weight: 700; }
%S% .ds-btn:hover { transform: translate(-2px,-2px); box-shadow: 6px 6px 0 var(--ds-ink); }
%S% .ds-btn:active { transform: translate(1px,1px); box-shadow: 1px 1px 0 var(--ds-ink); }
%S% .ds-h1, %S% .ds-h2 { font-family: var(--ds-font-display); }
%S% .ds-chip { border-width: 2px; font-weight: 700; }
%S% .ds-callout { border-width: 4px; background: #ffd60a; color: var(--ds-ink); }
%S% .ds-table th { background: var(--ds-ink); color: var(--ds-bg); }
%S% .ds-table td, %S% .ds-table th { border-bottom: 2px solid var(--ds-ink); }`,

  "paper-journal": `
%S% .ds-h1, %S% .ds-h2, %S% .ds-h3 { font-family: var(--ds-font-display); font-weight: 700; }
%S% .ds-eyebrow { color: var(--ds-accent2); letter-spacing: .3em; font-size: 14px; }
%S% .ds-card { box-shadow: none; }
%S% .ds-callout { border-left-width: 5px; background: var(--ds-surface2); }
%S% .ds-frame { position: relative; }
%S% .ds-frame::before { content:""; position:absolute; inset:24px; pointer-events:none;
  border:1px solid var(--ds-line); outline:1px solid var(--ds-line); outline-offset:3px; }`,

  "midnight-lab": `
%S% { background:
  radial-gradient(900px 500px at 85% -10%, rgba(91,227,203,.10), transparent 60%),
  radial-gradient(700px 400px at -5% 110%, rgba(246,190,79,.06), transparent 55%),
  repeating-linear-gradient(0deg, transparent 0 47px, rgba(150,175,210,.05) 47px 48px),
  repeating-linear-gradient(90deg, transparent 0 47px, rgba(150,175,210,.05) 47px 48px),
  linear-gradient(180deg, var(--ds-bg2), var(--ds-bg)); }
%S% .ds-h1, %S% .ds-h2 { font-weight: 900; }
%S% .ds-eyebrow { font-family: var(--ds-font-mono); text-transform: uppercase; }
%S% .ds-bignum { font-family: var(--ds-font-mono); font-size: 96px; line-height: 1; font-weight: 900;
  color: transparent; -webkit-text-stroke: 2px rgba(91,227,203,.55); }
%S% .ds-card:hover { border-color: var(--ds-accent); box-shadow: 0 0 0 1px var(--ds-accent); }`,

  "klein-blue": `
%S% { background: linear-gradient(160deg, #0335BC, #002FA7 55%, #012790); }
%S% .ds-h1, %S% .ds-h2 { font-weight: 900; letter-spacing: -.01em; }
%S% .ds-eyebrow { color: var(--ds-accent); font-weight: 700; letter-spacing: .22em; display: inline-flex; align-items: center; }
%S% .ds-eyebrow::before { content:""; display:inline-block; width:34px; height:10px; background: var(--ds-accent); margin-right:12px; }
%S% .ds-card { border-top: 4px solid var(--ds-accent); backdrop-filter: blur(2px); }
%S% .ds-btn { border-radius: 0; }
%S% .ds-btn--primary { background: var(--ds-accent); color: var(--ds-on-accent); border-color: var(--ds-accent); }
%S% .ds-bignum { font-size: 128px; font-weight: 900; line-height: 1; color: transparent; -webkit-text-stroke: 3px rgba(255,255,255,.55); }
%S% .ds-callout { border-left: 6px solid var(--ds-accent2); }`,

  "rpg-window": `
%S% .ds-window { position: relative; border: 1.5px solid #c79438; border-radius: 14px;
  background: linear-gradient(180deg, rgba(255,255,255,0.04), rgba(0,0,0,0.10)), #1c2030;
  color: #f0ead8; padding: 34px 40px;
  box-shadow: 0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.5); }
%S% .ds-window::before { content:""; position:absolute; inset:6px; border:1px solid rgba(199,148,56,0.38);
  border-radius:9px; pointer-events:none; }
%S% .ds-window .ds-h1 { font-family: var(--ds-font-mono); font-weight: 700; color: #f0ead8; }
%S% .ds-cursor { display:inline-block; color:#c79438; margin-left:4px; animation: ds-blink 1.1s steps(1) infinite; }
%S% .ds-eyebrow { font-family: var(--ds-font-mono); letter-spacing:.16em; text-transform: uppercase; color: var(--ds-accent); }
%S% .ds-chip { font-family: var(--ds-font-mono); font-weight: 600; }
%S% .ds-callout { border-left: 3px solid var(--ds-accent2); }
@keyframes ds-blink { 50% { opacity: 0 } }`,

  "spec-console": `
%S% .ds-card { box-shadow: none; border-left: 3px solid var(--ds-edge, var(--ds-line-strong)); transition: border-color .12s, background .12s; }
%S% .ds-card:hover { border-color: var(--ds-line-strong); }
%S% .ds-card[aria-pressed="true"] { background: var(--ds-accent-soft); border-color: var(--ds-accent); }
%S% .ds-pill { display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:600;
  padding:1px 7px 1px 5px; border-radius:3px; white-space:nowrap; }
%S% .ds-pill::before { content:""; width:6px; height:6px; flex:none; background: currentColor; }
%S% .ds-pill--ok::before { border-radius:50%; }
%S% .ds-pill--warn::before { clip-path: polygon(50% 0, 100% 100%, 0 100%); }
%S% .ds-pill--block::before { clip-path: polygon(50% 0,100% 50%,50% 100%,0 50%); }
%S% .ds-pill--unk::before { background:none; border:1.5px solid currentColor; border-radius:50%; }
%S% .ds-eyebrow { font-size:11px; font-weight:650; letter-spacing:.07em; text-transform:uppercase; color: var(--ds-muted); }`,

  "dashboard-indigo": `
%S% .ds-card { box-shadow: var(--ds-shadow-md); }
%S% .ds-card:hover { box-shadow: var(--ds-shadow-lg); }
%S% .ds-eyebrow { font-family: var(--ds-font-mono); font-size:12px; letter-spacing:.18em;
  text-transform: uppercase; color: var(--ds-accent2); font-weight:600; }
%S% .ds-led { width:14px; height:14px; border-radius:50%; display:inline-block; margin-inline: 5px 10px; }
%S% .ds-led--ok { background: var(--ds-ok); box-shadow: 0 0 0 5px var(--ds-ok-soft); }
%S% .ds-led--warn { background: var(--ds-warn); box-shadow: 0 0 0 5px var(--ds-warn-soft); }
%S% .ds-led--crit { background: var(--ds-danger); box-shadow: 0 0 0 5px var(--ds-danger-soft); }
%S% .ds-chip { box-shadow: var(--ds-shadow-md); }
%S% .ds-callout { border-left: 3px solid var(--ds-accent); box-shadow: var(--ds-shadow-md); }
@keyframes ds-rise { from { opacity:0; transform: translateY(10px) } to { opacity:1; transform:none } }`,

  "pipeline-teal": `
%S% .ds-card { box-shadow: var(--ds-shadow-md); transition: border-color .18s; }
%S% .ds-card:hover { border-color: var(--ds-line-strong); }
%S% .ds-eyebrow { font-size:.74rem; letter-spacing:.2em; text-transform:uppercase; color: var(--ds-accent); font-weight:800; }
%S% .ds-h1, %S% .ds-h2 { font-weight:800; letter-spacing:-.01em; }
%S% .ds-rail { display:grid; grid-template-columns:64px 1fr; gap:12px; align-items:start; font-size:.9rem; }
%S% .ds-rtag { font-size:.68rem; font-weight:800; letter-spacing:.08em; text-transform:uppercase;
  padding:4px 0; text-align:center; border-radius:7px; }
%S% .ds-rtag--local { background: var(--ds-local-soft); color: var(--ds-local); }
%S% .ds-rtag--cloud { background: var(--ds-cloud-soft); color: var(--ds-cloud); }
%S% .ds-rtag--gate { background: var(--ds-gate-soft); color: var(--ds-gate); }
%S% .ds-rtag--diverge { background: var(--ds-diverge-soft); color: var(--ds-diverge); }
%S% .ds-node { width:40px; height:40px; border-radius:50%; display:flex; align-items:center;
  justify-content:center; background: var(--ds-surface); border:2px solid var(--ds-line);
  font-weight:800; font-variant-numeric: tabular-nums; }
%S% .ds-callout { border-style: dashed; }`,
  "crt-console": `
%S% { image-rendering: pixelated; -webkit-font-smoothing: none; }
%S% .ds-card { border-width: 3px; border-radius: 0; box-shadow: 0 0 0 3px var(--ds-bg); }
%S% .ds-btn { border-width: 3px; border-radius: 0; background: transparent; color: var(--ds-ink); }
%S% .ds-btn:hover, %S% .ds-btn--primary { border-color: var(--ds-gold); box-shadow: 0 0 12px var(--ds-accent); background: transparent; color: var(--ds-gold); }
%S% .ds-h1 { font-family: var(--ds-font-display); letter-spacing: .1em; }
%S% .ds-eyebrow { font-family: var(--ds-font-display); letter-spacing: .3em; color: var(--ds-accent2); }
%S% .ds-grid { background-image:
  repeating-linear-gradient(0deg, transparent 0 38px, var(--ds-surface) 38px 40px),
  repeating-linear-gradient(90deg, transparent 0 78px, var(--ds-accent2) 78px 80px); }
%S% .ds-heart { color: var(--ds-accent); }
%S% .ds-heart--empty { color: var(--ds-muted); }
%S% .ds-chip { border-width: 3px; border-radius: 0; }
@keyframes ds-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-4px) } }`,

  "rustport-night": `
%S% { image-rendering: pixelated; }
%S% .ds-card { border-width: 3px; border-radius: 0; border-color: var(--ds-cream);
  box-shadow: 0 0 0 3px var(--ds-ink-deep), 3px 3px 0 3px rgba(0,0,0,.45); }
%S% .ds-btn { border-width: 3px; border-radius: 0; background: var(--ds-slot-bg);
  border-color: var(--ds-border-soft); color: var(--ds-cream); font-weight: 700; }
%S% .ds-btn:hover { border-color: var(--ds-cream); }
%S% .ds-btn--primary { background: var(--ds-accent); color: var(--ds-on-accent); border-color: var(--ds-cream); }
%S% .ds-slot { width: 52px; height: 52px; background: var(--ds-slot-bg); border: 3px solid var(--ds-cream);
  box-shadow: 0 0 0 3px var(--ds-ink-deep); display: grid; place-items: center; }
%S% .ds-bar { width: 132px; height: 10px; background: var(--ds-ink-deep); border: 3px solid var(--ds-ink-deep);
  box-shadow: 0 0 0 1px rgba(244,220,174,.35); }
%S% .ds-tag { font-family: var(--ds-font-display); font-size: 10px; letter-spacing: 1px; text-transform: uppercase; color: var(--ds-muted); }
%S% .ds-stat { display: flex; justify-content: space-between; font-family: var(--ds-font-display); font-size: 11px;
  color: var(--ds-muted); border-bottom: 1px dashed var(--ds-border-soft); padding-bottom: 4px; }
%S% .ds-lamp { box-shadow: 0 0 28px 12px rgba(239,138,60,.32); }
%S% .ds-chip { border-width: 3px; border-radius: 0; }
@keyframes ds-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-4px) } }`,

  "muse-dash": `
%S% .ds-card { border-width: 4px; box-shadow: 7px 7px 0 var(--ds-ink); }
%S% .ds-btn { border-width: 4px; box-shadow: 7px 7px 0 var(--ds-ink); }
%S% .ds-btn:hover { transform: translateY(-3px); box-shadow: 10px 10px 0 var(--ds-ink); }
%S% .ds-btn:active { transform: translate(3px,3px); box-shadow: 4px 4px 0 var(--ds-ink); }
%S% .ds-halftone { background-image: radial-gradient(rgba(255,61,151,.13) 2.4px, transparent 2.6px); background-size: 26px 26px; }
%S% .ds-h1, %S% .ds-h2, %S% .ds-h3 { font-family: var(--ds-font-display); }
%S% .ds-outline { color: transparent; -webkit-text-stroke: 3px var(--ds-ink); }
%S% .ds-chip { border-width: 3px; font-weight: 600; }
@keyframes ds-pop { 0% { transform: scale(.86); opacity: 0 } 60% { transform: scale(1.04); opacity: 1 } 100% { transform: none } }`,

  "capcom-codex": `
%S% .ds-frame { position: relative; }
%S% .ds-frame::before { content:""; position:absolute; inset:36px; border:1px solid var(--ds-line); opacity:.55; pointer-events:none; }
%S% .ds-h1, %S% .ds-h2 { font-family: var(--ds-font-display); text-transform: uppercase; }
%S% .ds-eyebrow { font-family: var(--ds-font-display); letter-spacing: .5em; }
%S% .ds-cartouche { display:inline-flex; align-items:center; justify-content:center; padding:14px 60px;
  background: var(--ds-cream); border:1px solid var(--ds-line);
  box-shadow: inset 0 0 0 4px var(--ds-bg), inset 0 0 0 5px var(--ds-accent);
  clip-path: polygon(0 50%, 24px 0, calc(100% - 24px) 0, 100% 50%, calc(100% - 24px) 100%, 24px 100%);
  font-family: var(--ds-font-display); letter-spacing: 6px; font-weight: 600; }
%S% .ds-medallion { width:96px; height:96px; border-radius:50%; border:1px solid var(--ds-accent);
  display:grid; place-items:center; font-family: var(--ds-font-display); }
%S% .ds-card { box-shadow: inset 0 0 0 4px var(--ds-bg); }`,

  "gris-watercolor": `
%S% .ds-card { box-shadow: none; border: none; background: transparent; padding: 0; }
%S% .ds-rule { height:1px; border:none; background: linear-gradient(90deg, var(--ds-accent), transparent); opacity:.5; }
%S% .ds-h1, %S% .ds-h2, %S% .ds-h3 { font-family: var(--ds-font-display); font-weight: 400; }
%S% .ds-body { font-weight: 300; }
%S% .ds-eyebrow { font-family: var(--ds-font-sans); font-weight: 500; display:flex; align-items:center; gap:22px; }
%S% .ds-eyebrow::before { content:""; width:56px; height:1px; background: currentColor; flex:none; }
%S% .ds-statnum { font-family: var(--ds-font-mono); font-weight:300; font-size:152px; line-height:.9; color: var(--ds-accent); }
%S% .ds-btn { background: transparent; border: none; border-bottom: 1px solid var(--ds-accent); border-radius: 0; }
@keyframes ds-bleed { from { opacity:0; transform: scale(.92); filter: blur(18px) } to { opacity:.55; transform:none; filter: blur(10px) } }`,

  "mario-8bit": `
%S% { image-rendering: pixelated; }
%S% .ds-card { border-width:4px; border-radius:2px; background: var(--ds-accent); color: var(--ds-surface);
  box-shadow: inset 0 6px 0 #E97840, inset 0 -6px 0 #7C2C0C, inset 6px 0 0 #E97840, inset -6px 0 0 #7C2C0C; }
%S% .ds-btn { border-width:4px; border-radius:2px; background: var(--ds-accent2); color: var(--ds-ink);
  box-shadow: inset 0 6px 0 #FFE060, inset 0 -6px 0 #A87800, inset 6px 0 0 #FFE060, inset -6px 0 0 #A87800;
  transition: transform .12s steps(2); font-family: var(--ds-font-display); }
%S% .ds-btn:hover { transform: translateY(-4px); }
%S% .ds-h1, %S% .ds-h2 { font-family: var(--ds-font-display); color: var(--ds-surface);
  text-shadow: 4px 0 0 var(--ds-ink), -4px 0 0 var(--ds-ink), 0 4px 0 var(--ds-ink), 0 -4px 0 var(--ds-ink), 4px 4px 0 var(--ds-ink); }
%S% .ds-chip { border-width:4px; border-radius:2px; background: var(--ds-accent2); color: var(--ds-ink); }
%S% .ds-ground { height:128px; background:
  repeating-linear-gradient(90deg, transparent 0 30px, #682818 30px 32px),
  repeating-linear-gradient(0deg, transparent 0 30px, #682818 30px 32px), #A04830; background-size: 32px 32px; }
@keyframes ds-coin-spin { 0%,100% { transform: scaleX(1) } 25% { transform: scaleX(.4) } 50% { transform: scaleX(.1) } 75% { transform: scaleX(.4) } }`,

  "witch-night": `
%S% .ds-card { border-color: var(--ds-gold-dim); box-shadow: inset 0 0 0 1px rgba(212,175,55,.25), inset 0 0 30px rgba(212,175,55,.06); }
%S% .ds-card--rare { box-shadow: 0 0 24px rgba(212,175,55,.35); animation: ds-breathe 2.4s ease-in-out infinite; }
%S% .ds-dashed { height:1px; background-image: linear-gradient(90deg, var(--ds-line) 50%, transparent 50%); background-size: 8px 1px; background-repeat: repeat-x; }
%S% .ds-h1, %S% .ds-h2 { font-family: var(--ds-font-display); text-transform: uppercase; }
%S% .ds-hand { font-family: 'Caveat', cursive; font-size: 1.35em; color: var(--ds-moon); }
%S% .ds-btn:hover { box-shadow: 0 0 24px rgba(212,175,55,.35); }
@keyframes ds-breathe { 0%,100% { box-shadow: 0 0 18px rgba(212,175,55,.25) } 50% { box-shadow: 0 0 28px rgba(212,175,55,.45) } }`,

  "sumi-getsufuu": `
%S% .ds-washi { background-color: var(--ds-paper-mid);
  background-image:
    radial-gradient(ellipse at 30% 20%, rgba(0,0,0,0.04), transparent 60%),
    repeating-linear-gradient(90deg, rgba(0,0,0,0.025) 0 1px, transparent 1px 3px),
    repeating-linear-gradient(0deg, rgba(0,0,0,0.018) 0 1px, transparent 1px 4px);
  background-blend-mode: multiply; color: #1a0f0a; }
%S% .ds-seal { border-radius: 50% 10% 50% 10%; background: var(--ds-accent); color: var(--ds-bone);
  display:grid; place-items:center; box-shadow: inset 0 0 0 2px var(--ds-accent), inset 0 0 8px rgba(0,0,0,.35); }
%S% .ds-h1, %S% .ds-h2 { font-family: var(--ds-font-display); }
%S% .ds-vertical { writing-mode: vertical-rl; letter-spacing: .2em; }
%S% .ds-card { border-color: var(--ds-gold-deep); }
@keyframes ds-float-up { from { transform: translateY(0); opacity:.8 } to { transform: translateY(-60px); opacity:0 } }`,

  "tsubaki-rose": `
%S% .ds-washi { background-color: var(--ds-bg);
  background-image:
    radial-gradient(rgba(120,80,40,0.08) 1px, transparent 1.4px),
    radial-gradient(rgba(80,40,20,0.05) 1px, transparent 1.6px),
    linear-gradient(180deg, rgba(0,0,0,0.04), rgba(0,0,0,0) 30%, rgba(0,0,0,0.06));
  background-size: 7px 7px, 13px 13px, 100% 100%; background-position: 0 0, 3px 5px, 0 0; }
%S% .ds-btn { background: var(--ds-ink); color: var(--ds-bg); letter-spacing:.25em; font-weight:700;
  border-radius:0; border:1px solid rgba(255,255,255,0.08); }
%S% .ds-btn:hover { background: var(--ds-accent); transform: translateY(-2px); }
%S% .ds-glow { box-shadow: 0 0 24px 8px rgba(200,16,46,.45); }
%S% .ds-h1, %S% .ds-h2 { font-family: var(--ds-font-display); letter-spacing: .12em; }
%S% .ds-kaisho { font-family: 'Klee One', 'Yuji Mai', serif; }
@keyframes ds-bam { 0% { transform: scale(2.4); opacity:0 } 60% { transform: scale(.94); opacity:1 } 100% { transform:none } }`,

  "urban-legend": `
%S% .ds-scanline { position: relative; }
%S% .ds-scanline::after { content:""; position:absolute; inset:0; pointer-events:none; opacity:.5;
  background: repeating-linear-gradient(0deg, rgba(0,0,0,.25) 0 1px, transparent 1px 3px); }
%S% .ds-redacted { background: currentColor; color: transparent; cursor: help; }
%S% .ds-redacted:hover { background: transparent; color: inherit; }
%S% .ds-tape { background: repeating-linear-gradient(45deg, var(--ds-warn) 0 18px, #000 18px 36px); color: #000; }
%S% .ds-eyebrow { font-family: var(--ds-font-mono); }
%S% .ds-card { box-shadow: none; }
%S% .ds-card--alert { box-shadow: 0 0 12px rgba(200,32,42,.25); border-color: var(--ds-accent); }
%S% .ds-btn--system { color: var(--ds-accent2); border-color: var(--ds-accent2); }
@keyframes ds-glitch { 0%,92%,100% { transform:none; filter:none } 94% { transform: translateX(-3px); filter: hue-rotate(20deg) } 96% { transform: translateX(4px) } 98% { transform: translateX(-2px) } }`,

  "thirteenth-frame": `
%S% .ds-card { box-shadow: none; border-color: var(--ds-line); background: transparent; }
%S% .ds-meta { display:flex; align-items:center; gap:14px; font-family: var(--ds-font-mono);
  font-size:14px; letter-spacing:.18em; color: var(--ds-ink2); }
%S% .ds-meta i { width:40px; height:1px; background: var(--ds-line); display:block; flex:none; }
%S% .ds-cover { background: radial-gradient(ellipse at center, #1a1420 0%, var(--ds-bg) 40%, var(--ds-bg2) 100%); }
%S% .ds-h1, %S% .ds-h2 { font-family: var(--ds-font-display); font-weight: 400; }
%S% .ds-latin { font-family: 'Cormorant Garamond', Georgia, serif; letter-spacing: .6em; }
%S% .ds-callout { background: rgba(143,184,200,.15); border: none; border-left: 1px solid var(--ds-accent); }`,

  "jp-classic-gold": `
%S% .ds-chrome { display:flex; justify-content:space-between; align-items:center;
  font-family: var(--ds-font-mono); font-size:14px; letter-spacing:.12em; text-transform:uppercase; color: var(--ds-muted); }
%S% .ds-kanji { font-family: var(--ds-font-display); font-weight:800; line-height:.95; letter-spacing:.02em; }
%S% .ds-window { border:1px solid var(--ds-line-2); box-shadow: inset 0 0 0 1px var(--ds-line); background: var(--ds-surface); }
%S% .ds-eyebrow { font-family: var(--ds-font-mono); }
%S% .ds-h1, %S% .ds-h2 { font-family: var(--ds-font-display); font-weight: 800; line-height: .95; }
%S% .ds-card { border-left: 2px solid var(--ds-accent); }
%S% .ds-cursor { animation: ds-cursor-blink .5s steps(1) infinite; color: var(--ds-accent); }
@keyframes ds-cursor-blink { 50% { opacity: 0 } }`,
};

/* ── 分類 ───────────────────────────────────────────────────────────────── */
/** 網頁分區與篩選都吃這張表。要加第三類就在這裡加一筆，其他地方不用改。 */
const CATEGORIES = [
  { key: "doc", label: "文件與介面", note: "從既有作品逆向抽取，色值都實際用過" },
  { key: "game", label: "遊戲題材", note: "來自 claude.ai Claude Design 專案的原生設計系統" },
];
const CAT_KEYS = CATEGORIES.map((c) => c.key);

/* ── 讀取風格 ───────────────────────────────────────────────────────────── */
const files = readdirSync(p("styles")).filter((f) => f.endsWith(".json")).sort();
const styles = files
  .map((f) => {
    const s = JSON.parse(readFileSync(p("styles", f), "utf8"));
    if (!CAT_KEYS.includes(s.category)) {
      throw new Error(`${f} 的 category 是「${s.category}」，必須是 ${CAT_KEYS.join(" 或 ")}`);
    }
    return s;
  })
  // 先照分類（依 CATEGORIES 順序）再照 id，讓 dist 與網頁的順序永遠一致
  .sort((a, b) => CAT_KEYS.indexOf(a.category) - CAT_KEYS.indexOf(b.category) || a.id.localeCompare(b.id));

const countOf = (k) => styles.filter((s) => s.category === k).length;
console.log(
  `讀到 ${styles.length} 個風格（${CATEGORIES.map((c) => `${c.label} ${countOf(c.key)}`).join("、")}）：` +
    styles.map((s) => s.id).join(", ")
);

/* ── 工具 ───────────────────────────────────────────────────────────────── */
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const pascal = (s) => s.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("");

/** 把一組色票展開成 CSS 變數行 */
function colorVars(colors, indent = "  ") {
  return Object.entries(colors)
    .map(([k, v]) => `${indent}--ds-${kebab(k)}: ${v};`)
    .join("\n");
}

/** 額外色（extraColors / semantics）→ CSS 變數 */
function extraVars(s, mode) {
  const out = [];
  const ex = s.extraColors || {};
  for (const [k, v] of Object.entries(ex)) {
    const isDark = k.endsWith("Dark");
    const base = isDark ? k.slice(0, -4) : k;
    if (mode === "dark" ? isDark : !isDark) out.push(`  --ds-${kebab(base)}: ${v};`);
  }
  // 語意軌道色（pipeline-teal 用）
  if (s.semantics) {
    for (const [k, v] of Object.entries(s.semantics)) {
      if (k === "note") continue;
      out.push(`  --ds-${kebab(k)}: ${mode === "dark" ? v.dark : v.light};`);
    }
  }
  // 狀態淡底的別名，讓元件 CSS 可以統一寫 var(--ds-ok-soft)
  const alias = { okSoft: "ok-soft", warnSoft: "warn-soft", critSoft: "danger-soft", blockSoft: "danger-soft" };
  for (const [src, dst] of Object.entries(alias)) {
    const key = mode === "dark" ? src + "Dark" : src;
    if (ex[key]) out.push(`  --ds-${dst}: ${ex[key]};`);
  }
  return out.join("\n");
}

/** 靛藍儀表板的獨立樣式與預覽共用同一組斷點。 */
function dashboardCss(s, S) {
  const {sm, md, lg} = s.responsive.breakpoints;
  return `
${S} .ds-wrap { box-sizing: border-box; padding-inline: var(--ds-space-4); overflow-wrap: anywhere; }
${S} .ds-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--ds-space-4); margin-block: var(--ds-space-5); }
${S} .ds-card { border-radius: var(--ds-radius-lg); padding: 20px; }
${S} .ds-card .ds-body { margin: 0; }
${S} .ds-actions { display: flex; flex-direction: column; gap: 12px; margin-block: var(--ds-space-4); }
${S} .ds-actions > * { min-width: 0; }
${S} .ds-btn, ${S} .ds-input { box-sizing: border-box; min-height: 44px; max-width: 100%; }
${S} .ds-btn { justify-content: center; box-shadow: var(--ds-shadow-md); }
${S} .ds-btn:enabled:hover { box-shadow: var(--ds-shadow-lg); }
${S} .ds-btn:enabled:active, ${S} .ds-btn:enabled[aria-pressed="true"] { box-shadow: inset 0 0 0 2px currentColor, var(--ds-shadow-md); }
${S} .ds-btn:disabled { opacity: 1; color: var(--ds-ink2); background: var(--ds-surface2); border: 1px dashed var(--ds-line-strong); box-shadow: none; }
${S} .ds-input { flex: 1 1 auto; padding: 6px 12px; border-radius: var(--ds-radius-md); border: 1px solid var(--ds-line-strong); background: var(--ds-surface); color: var(--ds-ink); font: inherit; }
${S} .ds-input:focus { border-color: var(--ds-accent); }
${S} .ds-input[aria-invalid="true"], ${S} .ds-input:invalid { border-color: var(--ds-danger); }
${S} a, ${S} a:visited { color: var(--ds-accent); text-decoration: underline 1px; }
${S} a:hover { text-decoration-thickness: 2px; }
${S} :focus-visible { outline: 3px solid var(--ds-accent2); outline-offset: 3px; }
@media (min-width: ${sm}) {
  ${S} .ds-actions { flex-direction: row; flex-wrap: wrap; }
  ${S} .ds-actions .ds-input { flex-basis: 140px; }
}
@media (min-width: ${md}) {
  ${S} .ds-wrap { padding-inline: var(--ds-space-5); }
  ${S} .ds-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: ${lg}) {
  ${S} .ds-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
`;
}

/** 產生一個風格的完整 CSS。scope 為 ":root" 或 ".ds-theme-<id>" */
function buildCss(s, scope) {
  const light = s.color.light || s.color.dark;
  const dark = s.color.dark;
  const t = s.type, sh = s.shape, m = s.motion;

  const structural = `
  --ds-font-sans: ${t.sans};
  --ds-font-display: ${t.display};
  --ds-font-mono: ${t.mono};
  --ds-size-base: ${t.baseSize};
  --ds-leading: ${t.leading};
${Object.entries(t.scale).map(([k, v]) => `  --ds-size-${k}: ${v};`).join("\n")}
${Object.entries(t.tracking).map(([k, v]) => `  --ds-track-${k}: ${v};`).join("\n")}
${Object.entries(t.weight).map(([k, v]) => `  --ds-weight-${k}: ${v};`).join("\n")}
${Object.entries(sh.radius).map(([k, v]) => `  --ds-radius-${k}: ${v};`).join("\n")}
  --ds-border-width: ${sh.border.width};
${Object.entries(sh.shadow).map(([k, v]) => `  --ds-shadow-${k}: ${v};`).join("\n")}
${sh.space.map((v, i) => `  --ds-space-${i + 1}: ${v};`).join("\n")}
  --ds-maxw: ${sh.maxWidth};
${Object.entries(m.duration).map(([k, v]) => `  --ds-dur-${k}: ${v};`).join("\n")}
${Object.entries(m.easing).map(([k, v]) => `  --ds-ease-${k}: ${v};`).join("\n")}`;

  const S = scope;
  let css = `/* ============================================================
   ${s.name}（${s.nameEn}）— ${s.tagline}
   來源：${s.source.from}｜抽取日 ${s.source.extracted}
   由 tools/build.mjs 從 styles/${s.id}.json 產生，不要直接改這個檔。
   ============================================================ */

${S} {
${colorVars(light)}
${extraVars(s, "light")}
${structural}
}
`;

  if (dark && s.supportsDark) {
    css += `
@media (prefers-color-scheme: dark) {
  ${S === ":root" ? ':root:not([data-theme="light"])' : `${S}:not([data-theme="light"])`} {
${colorVars(dark)}
${extraVars(s, "dark")}
  }
}
${S === ":root" ? ':root[data-theme="dark"]' : `${S}[data-theme="dark"]`} {
${colorVars(dark)}
${extraVars(s, "dark")}
}
`;
  }

  /* 基礎元件 —— 由 token 推導的通用部分 */
  css += `
/* ── 基礎 ───────────────────────────────────────── */
${S} {
  background: ${s.surface.pageBackground || "var(--ds-bg)"};
  color: var(--ds-ink);
  font-family: var(--ds-font-sans);
  font-size: var(--ds-size-base);
  line-height: var(--ds-leading);
  -webkit-font-smoothing: antialiased;
}
${S} .ds-wrap { max-width: var(--ds-maxw); margin: 0 auto; padding: var(--ds-space-6) var(--ds-space-5); }
${S} .ds-h1 { font-size: var(--ds-size-h1); font-weight: var(--ds-weight-display); letter-spacing: var(--ds-track-display); line-height: 1.15; margin: 0 0 var(--ds-space-3); text-wrap: balance; }
${S} .ds-h2 { font-size: var(--ds-size-h2); font-weight: var(--ds-weight-heading); line-height: 1.25; margin: 0 0 var(--ds-space-2); text-wrap: balance; }
${S} .ds-h3 { font-size: var(--ds-size-h3); font-weight: var(--ds-weight-strong); margin: 0 0 var(--ds-space-2); }
${S} .ds-body { font-size: var(--ds-size-body); color: var(--ds-ink2); margin: 0 0 var(--ds-space-3); }
${S} .ds-small { font-size: var(--ds-size-small); color: var(--ds-muted); }
${S} .ds-mono { font-family: var(--ds-font-mono); font-variant-numeric: tabular-nums; }
${S} .ds-eyebrow { font-size: var(--ds-size-micro); letter-spacing: var(--ds-track-eyebrow); text-transform: uppercase; color: var(--ds-accent); font-weight: var(--ds-weight-strong); margin: 0 0 var(--ds-space-3); }
${S} a { color: var(--ds-accent); text-underline-offset: 3px; }

/* ── 元件 ───────────────────────────────────────── */
${S} .ds-card {
  background: var(--ds-surface); color: var(--ds-ink);
  border: var(--ds-border-width) solid var(--ds-line);
  border-radius: var(--ds-radius-md);
  padding: var(--ds-space-4) var(--ds-space-5);
  box-shadow: var(--ds-shadow-md);
}
${S} .ds-btn {
  display: inline-flex; align-items: center; gap: var(--ds-space-2);
  font: inherit; font-weight: var(--ds-weight-strong); cursor: pointer;
  background: var(--ds-surface); color: var(--ds-ink);
  border: var(--ds-border-width) solid var(--ds-line);
  border-radius: var(--ds-radius-md);
  padding: var(--ds-space-2) var(--ds-space-4);
  transition: background var(--ds-dur-fast) var(--ds-ease-standard), border-color var(--ds-dur-fast) var(--ds-ease-standard), box-shadow var(--ds-dur-fast) var(--ds-ease-standard), transform var(--ds-dur-fast) var(--ds-ease-standard);
}
${S} .ds-btn--primary { background: var(--ds-accent); color: var(--ds-on-accent); border-color: var(--ds-accent); }
${S} .ds-btn:disabled { opacity: .55; cursor: not-allowed; }
${S} .ds-chip {
  display: inline-flex; align-items: center; gap: var(--ds-space-2);
  font-size: var(--ds-size-small);
  background: var(--ds-surface2); color: var(--ds-ink2);
  border: var(--ds-border-width) solid var(--ds-line);
  border-radius: var(--ds-radius-pill);
  padding: var(--ds-space-1) var(--ds-space-4);
}
${S} .ds-callout {
  background: var(--ds-surface); color: var(--ds-ink2);
  border: var(--ds-border-width) solid var(--ds-line);
  border-left: 3px solid var(--ds-accent);
  border-radius: var(--ds-radius-md);
  padding: var(--ds-space-4) var(--ds-space-5);
}
${S} .ds-table { width: 100%; border-collapse: collapse; font-size: var(--ds-size-small); background: var(--ds-surface); }
${S} .ds-table th, ${S} .ds-table td { text-align: left; padding: var(--ds-space-3) var(--ds-space-4); border-bottom: 1px solid var(--ds-line); vertical-align: top; }
${S} .ds-table thead th { font-family: var(--ds-font-mono); font-size: var(--ds-size-micro); letter-spacing: .06em; text-transform: uppercase; color: var(--ds-muted); background: var(--ds-surface2); }
${S} :focus-visible { outline: 2px solid var(--ds-accent); outline-offset: 2px; }
`;

  /* 簽名 CSS */
  if (SIGNATURE[s.id]) css += `\n/* ── ${s.name} 的識別特徵（不可省略，省了就不是這個風格）── */${SIGNATURE[s.id].replaceAll("%S%", S)}\n`;

  if (s.id === "dashboard-indigo") css += dashboardCss(s, S);

  /* 動態 */
  if (m.keyframes && m.keyframes !== "（無）") css += `\n${m.keyframes}\n`;
  css += `
@media (prefers-reduced-motion: reduce) {
  ${S} *, ${S} *::before, ${S} *::after { animation: none !important; transition: none !important; }
}
`;
  return css;
}

/* ── 色彩轉換：rgba(r,g,b,a) → #RRGGBBAA，Unity 的 ColorUtility 與 USS 都吃這格式 ── */
function toHex8(v) {
  if (!v) return "#00000000";
  if (v.startsWith("#")) return v;
  const m = v.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/i);
  if (!m) return "#888888"; // 真的無法解析（漸層之類）才退回中灰
  const [r, g, b] = [m[1], m[2], m[3]].map((n) => Math.round(Number(n)).toString(16).padStart(2, "0"));
  const a = m[4] === undefined ? "" : Math.round(Number(m[4]) * 255).toString(16).padStart(2, "0");
  return `#${r}${g}${b}${a}`.toUpperCase();
}

/* ── Unity USS ──────────────────────────────────────────────────────────── */
function buildUss(s) {
  const c = s.color.light || s.color.dark;
  const d = s.color.dark;
  const hex = toHex8; // USS 支援 rgba 與 #RRGGBBAA，一律轉成 hex8 保持一致
  const alpha = Object.entries(c).filter(([, v]) => !v.startsWith("#")).map(([k]) => k);
  return `/* ${s.name}（${s.nameEn}）— Unity UI Toolkit
   由 tools/build.mjs 產生，來源 styles/${s.id}.json
   ${alpha.length ? `注意：${alpha.join(", ")} 原值是半透明，已轉成 #RRGGBBAA。疊在什麼背景上會影響觀感，請實際看過再定案。` : ""}
   明暗切換：把 .ds-dark 掛在根 VisualElement 上。 */

:root {
  --ds-bg: ${hex(c.bg)};
  --ds-surface: ${hex(c.surface)};
  --ds-surface2: ${hex(c.surface2)};
  --ds-ink: ${hex(c.ink)};
  --ds-ink2: ${hex(c.ink2)};
  --ds-muted: ${hex(c.muted)};
  --ds-line: ${hex(c.line)};
  --ds-accent: ${hex(c.accent)};
  --ds-accent2: ${hex(c.accent2)};
  --ds-ok: ${hex(c.ok)};
  --ds-warn: ${hex(c.warn)};
  --ds-danger: ${hex(c.danger)};
}
${d && s.supportsDark ? `
.ds-dark {
  --ds-bg: ${hex(d.bg)};
  --ds-surface: ${hex(d.surface)};
  --ds-surface2: ${hex(d.surface2)};
  --ds-ink: ${hex(d.ink)};
  --ds-ink2: ${hex(d.ink2)};
  --ds-muted: ${hex(d.muted)};
  --ds-line: ${hex(d.line)};
  --ds-accent: ${hex(d.accent)};
  --ds-accent2: ${hex(d.accent2)};
  --ds-ok: ${hex(d.ok)};
  --ds-warn: ${hex(d.warn)};
  --ds-danger: ${hex(d.danger)};
}` : ""}

.ds-root {
  background-color: var(--ds-bg);
  color: var(--ds-ink);
  font-size: ${parseInt(s.type.baseSize)}px;
}
.ds-card {
  background-color: var(--ds-surface);
  border-width: ${s.shape.border.width};
  border-color: var(--ds-line);
  border-radius: ${s.shape.radius.md};
  padding: ${s.shape.space[4]} ${s.shape.space[5]};
}
.ds-btn {
  background-color: var(--ds-surface);
  color: var(--ds-ink);
  border-width: ${s.shape.border.width};
  border-color: var(--ds-line);
  border-radius: ${s.shape.radius.md};
  padding: ${s.shape.space[2]} ${s.shape.space[4]};
  -unity-font-style: bold;
}
.ds-btn--primary {
  background-color: var(--ds-accent);
  color: ${hex(c.onAccent)};
  border-color: var(--ds-accent);
}
.ds-chip {
  background-color: var(--ds-surface2);
  color: var(--ds-ink2);
  border-width: ${s.shape.border.width};
  border-color: var(--ds-line);
  border-radius: ${s.shape.radius.pill};
  padding: ${s.shape.space[1]} ${s.shape.space[3]};
}
.ds-h1 { font-size: 32px; color: var(--ds-ink); -unity-font-style: bold; }
.ds-h2 { font-size: 22px; color: var(--ds-ink); -unity-font-style: bold; }
.ds-muted { color: var(--ds-muted); }

/* 專案落地備註：${s.unity.uiToolkit} */
`;
}

/* ── Unity C# 色票 ──────────────────────────────────────────────────────── */
function buildUnityCs(all) {
  const entry = (s) => {
    const c = s.color.light || s.color.dark;
    const d = s.color.dark || c;
    const f = (v) => `H("${toHex8(v)}")`;
    return `        /// <summary>${s.name}（${s.nameEn}）— ${s.tagline}</summary>
        public static readonly DesignStyle ${pascal(s.id)} = new DesignStyle(
            id: "${s.id}", name: "${s.name}",
            lightBg: ${f(c.bg)}, lightSurface: ${f(c.surface)}, lightInk: ${f(c.ink)},
            lightMuted: ${f(c.muted)}, lightLine: ${f(c.line)}, lightAccent: ${f(c.accent)}, lightAccent2: ${f(c.accent2)},
            darkBg: ${f(d.bg)}, darkSurface: ${f(d.surface)}, darkInk: ${f(d.ink)},
            darkMuted: ${f(d.muted)}, darkLine: ${f(d.line)}, darkAccent: ${f(d.accent)}, darkAccent2: ${f(d.accent2)},
            ok: ${f(c.ok)}, warn: ${f(c.warn)}, danger: ${f(c.danger)},
            radius: ${parseFloat(s.shape.radius.md) || 0}f, borderWidth: ${parseFloat(s.shape.border.width) || 1}f,
            supportsDark: ${s.supportsDark ? "true" : "false"});`;
  };
  return `// 風格庫 Unity 色票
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

${all.map(entry).join("\n\n")}

        public static readonly DesignStyle[] All =
        {
${all.map((s) => `            ${pascal(s.id)},`).join("\n")}
        };

        public static DesignStyle ById(string id)
        {
            foreach (var s in All) if (s.Id == id) return s;
            Debug.LogWarning($"[DesignStyleLibrary] 找不到風格 {id}，退回第一個。");
            return All[0];
        }
    }
}
`;
}

/* ── 扁平 token ─────────────────────────────────────────────────────────── */
function buildTokens(s) {
  return {
    id: s.id, category: s.category || "doc", name: s.name, nameEn: s.nameEn, tagline: s.tagline,
    source: s.source, supportsDark: s.supportsDark, darkNote: s.darkNote || "",
    defaultMode: s.defaultMode || "light",
    color: s.color, extraColors: s.extraColors || {}, semantics: s.semantics || null,
    type: s.type, shape: s.shape, motion: s.motion, surface: s.surface,
    components: s.components, assets: s.assets, unity: s.unity, pptx: s.pptx,
    ...(s.id === "dashboard-indigo" ? {responsive: s.responsive, componentStates: s.componentStates} : {}),
    useFor: s.useFor, avoid: s.avoid,
  };
}

/* ── PPTX 參數 ──────────────────────────────────────────────────────────── */
function buildPptx(s) {
  return {
    styleId: s.id,
    styleName: s.name,
    slideSize: "1280x720",
    fonts: { title: s.pptx.titleFont, body: s.pptx.bodyFont, mono: s.type.mono },
    colors: {
      background: s.pptx.bg, ink: s.pptx.ink, accent: s.pptx.accent, accent2: s.pptx.accent2,
      muted: (s.color.light || s.color.dark).muted, line: (s.color.light || s.color.dark).line,
      surface: (s.color.light || s.color.dark).surface,
    },
    typeScale: { title: "42pt", h1Cover: "74pt", body: "21pt", caption: "16pt", footer: "13pt" },
    layout: s.pptx.layoutNotes,
    motionNote: s.motion.signature,
    printSafe: !!(s.color.light && s.color.light.bg.toLowerCase() !== "#0b1120" && s.id !== "klein-blue" && s.id !== "midnight-lab"),
    usage: `交給 treefar-pptx-style skill 時，把這份 JSON 當主題參數，並要求它遵守 layout 欄位描述的版面規則。`,
  };
}

/* ── 產出 ───────────────────────────────────────────────────────────────── */
for (const d of ["dist/css", "dist/tokens", "dist/unity", "dist/pptx"]) mkdirSync(p(d), { recursive: true });

for (const s of styles) {
  writeFileSync(p("dist/css", `theme-${s.id}.css`), buildCss(s, ":root"), "utf8");
  writeFileSync(p("dist/tokens", `${s.id}.json`), JSON.stringify(buildTokens(s), null, 2), "utf8");
  writeFileSync(p("dist/unity", `${pascal(s.id)}.uss`), buildUss(s), "utf8");
  writeFileSync(p("dist/pptx", `${s.id}.json`), JSON.stringify(buildPptx(s), null, 2), "utf8");
}
writeFileSync(p("dist/unity", "DesignStyleLibrary.cs"), buildUnityCs(styles), "utf8");

writeFileSync(
  p("dist", "index.json"),
  JSON.stringify(
    {
      generated: "由 tools/build.mjs 產生",
      count: styles.length,
      categories: CATEGORIES.map((c) => ({ ...c, count: countOf(c.key) })),
      styles: styles.map((s) => ({
        id: s.id, category: s.category, name: s.name, nameEn: s.nameEn, emoji: s.emoji, tagline: s.tagline,
        useFor: s.useFor, avoid: s.avoid, supportsDark: s.supportsDark, source: s.source.from,
      })),
    },
    null, 2
  ),
  "utf8"
);

/* ── 網頁 ───────────────────────────────────────────────────────────────── */
const scopedCss = styles.map((s) => buildCss(s, `.ds-theme-${s.id}`)).join("\n");
const webData = styles.map((s) => ({ ...buildTokens(s), emoji: s.emoji, css: buildCss(s, ":root") }));
// 網頁只產一份，放在根目錄：本機預覽（tools/serve.mjs）與 GitHub Pages（來源 main:/）都吃這一份，
// 不留第二份副本，才不會發生「本機改了、線上是舊的」。
writeFileSync(p("index.html"), buildHtml(webData, scopedCss, CATEGORIES), "utf8");

console.log(`✅ 完成：${styles.length} 個風格 × 4 種格式 → dist/，網頁 → index.html`);

/* ── 網頁模板 ───────────────────────────────────────────────────────────── */
function buildHtml(data, scoped, cats) {
  const webfonts = [...new Set(data.map((s) => s.type.webfont).filter(Boolean))];
  return `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>風格庫 · ${data.length} 套，點一下就能套</title>
${webfonts.map((u) => `<link rel="stylesheet" href="${u}">`).join("\n")}
<style>
  *, *::before, *::after { box-sizing: border-box; }
  :root {
    --ui-bg: #14161c; --ui-panel: #1c1f28; --ui-panel2: #232733;
    --ui-ink: #eceef5; --ui-muted: #969db0; --ui-line: #2e3342;
    --ui-accent: #7dd3fc; --ui-accent2: #fbbf24;
    --ui-font: "Noto Sans TC", "Microsoft JhengHei", "PingFang TC", system-ui, sans-serif;
    --ui-mono: ui-monospace, "Cascadia Code", Consolas, monospace;
  }
  body { margin: 0; background: var(--ui-bg); color: var(--ui-ink); font-family: var(--ui-font); line-height: 1.65; }
  header.top { padding: 28px 24px 20px; border-bottom: 1px solid var(--ui-line); background: linear-gradient(180deg, #191c24, #14161c); }
  .top-in { max-width: 1280px; margin: 0 auto; }
  .kicker { font-family: var(--ui-mono); font-size: 12px; letter-spacing: .2em; text-transform: uppercase; color: var(--ui-accent); margin: 0 0 8px; }
  h1.site { font-size: clamp(24px, 4vw, 34px); margin: 0 0 8px; font-weight: 800; letter-spacing: -.01em; }
  .sub { color: var(--ui-muted); margin: 0; font-size: 15px; max-width: 68ch; }
  main { max-width: 1280px; margin: 0 auto; padding: 22px 24px 80px; display: grid; grid-template-columns: 300px minmax(0,1fr); gap: 26px; align-items: start; }
  @media (max-width: 940px) { main { grid-template-columns: 1fr; } }

  .pickwrap { position: sticky; top: 16px; display: flex; flex-direction: column; gap: 10px; max-height: calc(100vh - 32px); }
  @media (max-width: 940px) { .pickwrap { position: static; max-height: none; } }
  .find { display: flex; gap: 6px; }
  .find input { min-width: 0; flex: 1; color: inherit; font: inherit; background: var(--ui-panel); border: 1px solid var(--ui-line); border-radius: 9px; padding: 8px 10px; }
  .find input::placeholder { color: var(--ui-muted); }
  .pickwrap :focus-visible, .panel > :not(.preview) :focus-visible, dialog :focus-visible { outline: 3px solid var(--ui-accent); outline-offset: 2px; }
  .pickwrap .pick:focus-visible { outline-offset: -4px; }
  #matches { color: var(--ui-muted); font-size: 13px; margin: 0; }
  dialog { width: min(90vw, 620px); background: var(--ui-panel); color: var(--ui-ink); border: 1px solid var(--ui-line); border-radius: 14px; }
  dialog::backdrop { background: #0009; }
  dialog textarea { width: 100%; height: 35vh; padding: 8px; margin: 10px 0; font: 14px/1.5 var(--ui-mono); }
  .filters { display: flex; gap: 6px; flex-wrap: wrap; }
  .f { font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; background: var(--ui-panel);
    color: var(--ui-muted); border: 1px solid var(--ui-line); border-radius: 999px; padding: 5px 12px; }
  .f:hover { border-color: var(--ui-accent); }
  .f[aria-pressed="true"] { background: var(--ui-accent); color: #0b1017; border-color: var(--ui-accent); }
  .f .n { opacity: .7; font-family: var(--ui-mono); font-size: 11.5px; margin-left: 4px; }
  .picker { display: flex; flex-direction: column; gap: 8px; overflow-y: auto; padding-right: 3px; }
  @media (max-width: 940px) {
    .picker { max-height: 42vh; }
    .pickwrap .f, .find input, .panel .m, .tabs .tab, .panel .b, dialog .b { min-height: 44px; }
  }
  .ghead { font-family: var(--ui-mono); font-size: 11px; letter-spacing: .16em; text-transform: uppercase;
    color: var(--ui-muted); padding: 10px 2px 2px; display: flex; align-items: center; gap: 8px; }
  .ghead::after { content: ""; flex: 1; height: 1px; background: var(--ui-line); }
  .ghead:first-child { padding-top: 0; }
  .pick {
    text-align: left; cursor: pointer; font: inherit; color: var(--ui-ink);
    background: var(--ui-panel); border: 1px solid var(--ui-line); border-left: 4px solid var(--sw, var(--ui-line));
    border-radius: 10px; padding: 11px 13px; display: flex; flex-direction: column; gap: 3px;
    transition: border-color .15s, background .15s;
  }
  .pick:hover { background: var(--ui-panel2); }
  .pick[aria-pressed="true"] { background: var(--ui-panel2); border-color: var(--ui-accent); border-left-color: var(--sw); }
  .pick .nm { font-weight: 700; font-size: 15px; display: flex; align-items: center; gap: 7px; }
  .pick .tg { font-size: 12.5px; color: var(--ui-muted); line-height: 1.45; }
  .pick .sws { display: flex; gap: 4px; margin-top: 5px; }
  .pick .sws i { width: 16px; height: 8px; border-radius: 2px; display: block; }

  .panel { background: var(--ui-panel); border: 1px solid var(--ui-line); border-radius: 14px; overflow: hidden; }
  .panel > h2 { margin: 0; font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
    color: var(--ui-muted); padding: 12px 16px; border-bottom: 1px solid var(--ui-line); background: var(--ui-panel2); }
  .panel .bd { padding: 16px; }

  .meta { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 14px; }
  .tag { font-size: 12.5px; padding: 4px 11px; border-radius: 999px; border: 1px solid var(--ui-line); color: var(--ui-muted); background: var(--ui-panel2); }
  .tag.good { color: #86efac; border-color: #2c5540; }
  .tag.bad { color: #fca5a5; border-color: #5a3131; }

  .tabs { display: flex; gap: 4px; flex-wrap: wrap; padding: 10px 16px 0; }
  .tab { font: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer; border: 1px solid transparent;
    background: transparent; color: var(--ui-muted); padding: 7px 13px; border-radius: 9px 9px 0 0; }
  .tab[aria-selected="true"] { background: var(--ui-bg); color: var(--ui-ink); border-color: var(--ui-line); border-bottom-color: var(--ui-bg); }
  .tabbody { padding: 16px; border-top: 1px solid var(--ui-line); margin-top: -1px; }

  pre.code { margin: 0; background: #0e1016; border: 1px solid var(--ui-line); border-radius: 10px; padding: 14px;
    overflow: auto; max-height: 460px; font-family: var(--ui-mono); font-size: 12.5px; line-height: 1.6; color: #cfd6e4; }
  .btnrow { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
  .b { font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; background: var(--ui-panel2);
    color: var(--ui-ink); border: 1px solid var(--ui-line); border-radius: 9px; padding: 8px 14px; }
  .b:hover { border-color: var(--ui-accent); }
  .b.primary { background: var(--ui-accent); color: #0b1017; border-color: var(--ui-accent); }
  .hint { font-size: 12.5px; color: var(--ui-muted); margin: 10px 0 0; }

  .modebar { display: flex; gap: 8px; align-items: center; padding: 10px 16px; border-bottom: 1px solid var(--ui-line); flex-wrap: wrap; }
  .modebar .lab { font-size: 12px; color: var(--ui-muted); letter-spacing: .1em; }
  .m { font: inherit; font-size: 12.5px; cursor: pointer; background: var(--ui-panel2); color: var(--ui-muted);
    border: 1px solid var(--ui-line); border-radius: 999px; padding: 5px 12px; }
  .m[aria-pressed="true"] { background: var(--ui-accent); color: #0b1017; border-color: var(--ui-accent); font-weight: 700; }

  .preview { padding: 0; }
  .stage { padding: 26px; min-height: 340px; }
  .stage.ds-theme-dashboard-indigo { padding: 0; }
  .demo-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px; margin: 16px 0; }
  .rowline { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin: 14px 0; }
  .swatchbar { display: flex; flex-wrap: wrap; gap: 8px; }
  .sw { display: flex; flex-direction: column; gap: 4px; align-items: center; font-size: 11px; color: var(--ui-muted); font-family: var(--ui-mono); }
  .sw b { width: 62px; height: 40px; border-radius: 7px; border: 1px solid var(--ui-line); display: block; }
  .kv { display: grid; grid-template-columns: 130px 1fr; gap: 6px 14px; font-size: 13.5px; }
  .kv dt { color: var(--ui-muted); }
  .kv dd { margin: 0; }
  .toast { position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%) translateY(20px); opacity: 0;
    background: var(--ui-accent); color: #0b1017; font-weight: 700; font-size: 14px; padding: 10px 20px;
    border-radius: 999px; pointer-events: none; transition: .25s; z-index: 50; }
  .toast.on { opacity: 1; transform: translateX(-50%) translateY(0); }
  footer { max-width: 1280px; margin: 0 auto; padding: 0 24px 60px; color: var(--ui-muted); font-size: 13px; }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
</style>
<style id="scoped-themes">
${scoped}
</style>
</head>
<body>

<header class="top">
  <div class="top-in">
    <p class="kicker">Style Library · ${data.length} styles · ${cats
      .map((c) => `${c.label} ${data.filter((s) => s.category === c.key).length}`)
      .join(" + ")}</p>
    <h1 class="site">風格庫</h1>
    <p class="sub">${data.length} 套風格，全部從既有作品抽取，每個色值都實際用過。<b>文件與介面</b>取自系網與投影片等作品，<b>遊戲題材</b>取自 Claude Design 專案。搜尋名稱或用途，選取風格後即可預覽、複製指令或下載樣式。</p>
  </div>
</header>

<main>
  <div class="pickwrap">
    <div class="find">
      <input id="findStyle" type="search" aria-label="搜尋風格名稱或用途" aria-controls="picker" placeholder="搜尋名稱或用途，例如投影片">
      <button class="f" id="resetStyles" type="button">清除篩選</button>
    </div>
    <div class="filters" id="filters" role="group" aria-label="分類篩選"></div>
    <p id="matches" role="status"></p>
    <nav class="picker" id="picker" aria-label="風格選擇"></nav>
  </div>

  <div style="display:flex; flex-direction:column; gap:18px; min-width:0">
    <section class="panel">
      <h2 id="styleName">風格</h2>
      <div class="modebar">
        <button class="m" id="backToStyles" type="button">回到風格搜尋</button>
        <span class="lab">預覽模式</span>
        <button class="m" data-mode="light" aria-pressed="true">淺色</button>
        <button class="m" data-mode="dark" aria-pressed="false">深色</button>
        <span class="lab" id="darkNote" style="margin-left:6px"></span>
      </div>
      <div class="preview"><div class="stage" id="stage"></div></div>
    </section>

    <section class="panel">
      <h2>這個風格是什麼</h2>
      <div class="bd" id="about"></div>
    </section>

    <section class="panel">
      <h2>拿去用</h2>
      <div class="tabs" role="tablist" aria-label="套用方式" id="tabs">
        <button class="tab" role="tab" data-t="apply" aria-selected="true">套用指令</button>
        <button class="tab" role="tab" data-t="css" aria-selected="false">CSS</button>
        <button class="tab" role="tab" data-t="unity" aria-selected="false">Unity</button>
        <button class="tab" role="tab" data-t="pptx" aria-selected="false">投影片</button>
        <button class="tab" role="tab" data-t="assets" aria-selected="false">素材語彙</button>
      </div>
      <div class="tabbody" role="tabpanel" id="tabbody"></div>
    </section>
  </div>
</main>

<footer>
  資料來源為 tools/build.mjs 由 styles/*.json 產生。要改風格請改 JSON 再跑一次 <code>node tools/build.mjs</code>，不要直接改這個網頁。
</footer>

<div class="toast" id="toast" role="status"></div>
<dialog id="manualCopy" aria-labelledby="manualHint">
  <p id="manualHint">無法自動複製。請按 Ctrl+C 或長按選取的文字複製。</p>
  <textarea readonly aria-label="待複製的內容"></textarea>
  <form method="dialog"><button class="b" type="submit">關閉</button></form>
</dialog>

<script>
const STYLES = ${JSON.stringify(data)};
const CATS = ${JSON.stringify(cats)};
let cur = STYLES[0], mode = "light", tab = "apply", filter = "all";
const countIn = (k) => STYLES.filter(s => s.category === k).length;
const $ = (id) => document.getElementById(id);

function esc(s){ return String(s).replace(/[&<>]/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[m])); }
let toastTimer;
async function copy(text, msg){
  const t = $("toast");
  clearTimeout(toastTimer);
  t.classList.remove("on");
  t.textContent = "";
  try {
    await navigator.clipboard.writeText(text);
    t.textContent = msg || "已複製";
    t.classList.add("on");
    toastTimer = setTimeout(() => t.classList.remove("on"), 1600);
  } catch {
    const dialog = $("manualCopy"), field = dialog.querySelector("textarea");
    field.value = text;
    dialog.showModal();
    field.focus();
    field.select();
  }
}

/* 左側分類篩選 */
function drawFilters(){
  const box = $("filters");
  box.innerHTML = "";
  const mk = (key, label, n) => {
    const b = document.createElement("button");
    b.className = "f";
    b.dataset.category = key;
    b.setAttribute("aria-pressed", filter === key);
    b.innerHTML = esc(label) + '<span class="n">' + n + '</span>';
    b.onclick = () => {
      filter = key;
      for (const option of box.children) option.setAttribute("aria-pressed", option === b);
      drawPicker();
    };
    box.append(b);
  };
  mk("all", "全部", STYLES.length);
  for (const c of CATS) mk(c.key, c.label, countIn(c.key));
}

/* 左側風格清單 */
function drawPicker(){
  $("picker").innerHTML = "";
  const words = $("findStyle").value.normalize("NFKC").toLowerCase().trim().split(/\\s+/);
  const matched = STYLES.filter(s => {
    const text = [s.name, s.nameEn, s.id, s.tagline, ...s.useFor].join(" ").normalize("NFKC").toLowerCase();
    return words.every(word => text.includes(word));
  });
  const inCategory = key => matched.filter(s => key === "all" || s.category === key);
  for (const button of $("filters").children) {
    button.querySelector(".n").textContent = inCategory(button.dataset.category).length;
  }
  const list = inCategory(filter);
  $("matches").textContent = list.length
    ? "找到 " + list.length + " 套，選取後即可預覽。"
    : "沒有符合的風格。請換個關鍵字或清除篩選。目前仍預覽「" + cur.name + "」。";
  let lastCat = null;
  for (const s of list){
    if (filter === "all" && s.category !== lastCat){
      lastCat = s.category;
      const meta = CATS.find(x => x.key === s.category);
      const h = document.createElement("div");
      h.className = "ghead";
      h.textContent = (meta ? meta.label : s.category) + " " + inCategory(s.category).length + " 套";
      if (meta) h.title = meta.note;
      $("picker").append(h);
    }
    const c = s.color.light || s.color.dark;
    const el = document.createElement("button");
    el.className = "pick";
    el.style.setProperty("--sw", c.accent);
    el.setAttribute("aria-pressed", s.id === cur.id);
    el.innerHTML =
      '<span class="nm">' + s.emoji + " " + esc(s.name) + '</span>' +
      '<span class="tg">' + esc(s.tagline) + '</span>' +
      '<span class="sws">' +
        ['bg','surface','ink','accent','accent2'].map(k => '<i style="background:'+c[k]+'"></i>').join("") +
      '</span>';
    el.onclick = () => {
      cur = s; mode = s.supportsDark ? (s.defaultMode || "light") : "light"; draw();
      document.querySelector('.m[data-mode][aria-pressed="true"]').focus({preventScroll:true});
      $("styleName").scrollIntoView({block:matchMedia("(max-width: 940px)").matches ? "start" : "nearest"});
    };
    $("picker").append(el);
  }
}

function drawDashboard(stage) {
  // 深淺色只切換 CSS 變數，保留使用者的搜尋與篩選。
  if (stage.querySelector(".ds-actions")) return;
  const items = [
    ["ok", "已定稿", "課程大綱", "教師已確認週次與評量方式。"],
    ["warn", "校對中", "課堂講義", "已收到初稿，請核對圖表編號。"],
    ["crit", "待補件", "作業說明", "請補上繳交日期與時間。"]
  ];
  stage.innerHTML =
    '<div class="ds-wrap"><p class="ds-eyebrow">§01 · COURSE FILES</p>' +
    '<h1 class="ds-h1">教材進度</h1>' +
    '<p class="ds-body">由授課教師標記進度。待處理的教材包含校對中與待補件兩類。</p>' +
    '<div class="ds-actions"><button class="ds-btn ds-btn--primary" aria-pressed="false">只看待處理</button>' +
    '<input class="ds-input" type="search" aria-label="搜尋教材" placeholder="搜尋教材">' +
    '<button class="ds-btn" disabled>重設</button></div>' +
    '<div class="ds-grid">' + items.map(([signal, state, title, detail]) =>
      '<article class="ds-card"><p class="ds-body"><span aria-hidden="true" class="ds-led ds-led--' + signal + '"></span>' +
      state + '</p><h2 class="ds-h3">' + title + '</h2><p class="ds-body">' + detail + '</p></article>'
    ).join("") + '</div><p class="ds-body" role="status"></p><a href="#about">查看風格規格</a>' +
    '<details style="margin-top:16px"><summary style="cursor:pointer">元件與色票</summary>' +
    '<div class="ds-callout"><span class="ds-chip">提醒</span> 紅燈旁請寫出下一步。</div>' +
    '<table class="ds-table"><thead><tr><th>項目</th><th>數值</th></tr></thead>' +
    '<tbody><tr><td>卡片圓角</td><td>' + esc(cur.shape.radius.lg) + '</td></tr>' +
    '<tr><td>內文行高</td><td>' + esc(cur.type.leading) + '</td></tr></tbody></table>' +
    '<div class="swatchbar" style="margin-top:18px">' +
    ['bg','surface','ink','muted','line','accent','accent2','ok','warn','danger'].map(k =>
      '<span class="sw" style="color:var(--ds-ink2)"><b style="background:var(--ds-' + k + ')"></b>' + k + '</span>'
    ).join("") + '</div></details></div>';
  const [filter, reset] = stage.querySelectorAll("button");
  const search = stage.querySelector("input");
  const cards = stage.querySelectorAll("article");
  function update() {
    const pending = filter.getAttribute("aria-pressed") === "true";
    let count = 0;
    cards.forEach((card, i) => {
      card.hidden = (pending && items[i][0] === "ok") || !card.textContent.includes(search.value.trim());
      if (!card.hidden) count++;
    });
    reset.disabled = !pending && !search.value;
    stage.querySelector('[role="status"]').textContent = count ? "顯示 " + count + " 份教材" : "找不到教材，請換個關鍵字或重設。";
  }
  filter.onclick = () => {
    filter.setAttribute("aria-pressed", filter.getAttribute("aria-pressed") !== "true");
    update();
  };
  search.oninput = update;
  reset.onclick = () => {
    filter.setAttribute("aria-pressed", "false");
    search.value = "";
    update();
    filter.focus();
  };
  update();
}

/* 預覽 */
function drawStage(){
  const s = cur;
  const c = (mode === "dark" && s.color.dark) ? s.color.dark : (s.color.light || s.color.dark);
  $("styleName").textContent = s.emoji + " " + s.name + "（" + s.nameEn + "）";
  $("darkNote").textContent = s.supportsDark ? "" : "此風格沒有深色模式：" + (s.darkNote || "");
  document.querySelectorAll(".m[data-mode]").forEach(b => {
    b.setAttribute("aria-pressed", b.dataset.mode === mode);
    b.disabled = (b.dataset.mode === "dark" && !s.supportsDark);
    b.style.opacity = b.disabled ? .4 : 1;
  });

  const stage = $("stage");
  stage.className = "stage ds-theme-" + s.id;
  stage.setAttribute("data-theme", mode);
  if (s.id === "dashboard-indigo") return drawDashboard(stage);
  const extra = s.id === "paper-journal" ? " ds-frame" : "";
  const win = s.id === "rpg-window"
    ? '<div class="ds-window"><p class="ds-eyebrow">DEMO · 訊息視窗</p><h2 class="ds-h1">' + esc(s.name) + '</h2><p style="margin:0">這是這套風格的簽名元件。<span class="ds-cursor">▶</span></p></div>'
    : "";
  stage.innerHTML =
    '<div class="' + extra.trim() + '">' + win +
    '<p class="ds-eyebrow">DEMO · ' + esc(s.nameEn) + '</p>' +
    '<h1 class="ds-h1">' + esc(s.name) + '</h1>' +
    '<p class="ds-body">' + esc(s.tagline) + ' 這段是內文示範，用來看行高、字級與文字色的實際對比。</p>' +
    '<div class="rowline">' +
      '<button class="ds-btn ds-btn--primary">主要動作</button>' +
      '<button class="ds-btn">次要動作</button>' +
      '<span class="ds-chip">標籤</span>' +
      '<span class="ds-chip">' + (s.supportsDark ? "支援深色" : "僅淺色") + '</span>' +
    '</div>' +
    '<div class="demo-grid">' +
      '<div class="ds-card"><h3 class="ds-h3">卡片標題</h3><p class="ds-small">卡片的圓角、邊框、陰影都是這套風格的實際值。</p></div>' +
      '<div class="ds-card"><h3 class="ds-h3">第二張</h3><p class="ds-small">兩張並排時可以看出間距與底色的層次關係。</p></div>' +
    '</div>' +
    '<div class="ds-callout"><b>提醒框</b>：' + esc(s.components.callout || "") + '</div>' +
    '<table class="ds-table" style="margin-top:16px"><thead><tr><th>項目</th><th>值</th><th>說明</th></tr></thead>' +
    '<tbody>' +
      '<tr><td>圓角</td><td class="ds-mono">' + s.shape.radius.md + '</td><td>卡片與按鈕</td></tr>' +
      '<tr><td>邊框</td><td class="ds-mono">' + s.shape.border.width + '</td><td>' + esc(s.shape.border.style) + '</td></tr>' +
      '<tr><td>行高</td><td class="ds-mono">' + s.type.leading + '</td><td>內文</td></tr>' +
    '</tbody></table>' +
    '<div class="swatchbar" style="margin-top:18px">' +
      ['bg','surface','ink','muted','line','accent','accent2','ok','warn','danger'].map(k =>
        '<span class="sw"><b style="background:' + c[k] + '"></b>' + k + '</span>').join("") +
    '</div>' +
    '</div>';
}

/* 說明 */
function drawAbout(){
  const s = cur;
  $("about").innerHTML =
    '<div class="meta">' +
      s.useFor.map(x => '<span class="tag good">適合 ' + esc(x) + '</span>').join("") +
      s.avoid.map(x => '<span class="tag bad">別用在 ' + esc(x) + '</span>').join("") +
    '</div>' +
    '<dl class="kv">' +
      '<dt>來源</dt><dd>' + esc(s.source.from) + '<span style="color:var(--ui-muted)">（' + esc(s.source.path) + '，抽取於 ' + s.source.extracted + '）</span></dd>' +
      '<dt>字型</dt><dd>標題 ' + esc(s.type.display.split(",")[0]) + '｜內文 ' + esc(s.type.sans.split(",")[0]) + '｜等寬 ' + esc(s.type.mono.split(",")[0]) + '</dd>' +
      '<dt>字型紀律</dt><dd>' + esc(s.type.note) + '</dd>' +
      '<dt>形狀紀律</dt><dd>' + esc(s.shape.note) + '</dd>' +
      '<dt>簽名動態</dt><dd>' + esc(s.motion.signature) + '</dd>' +
      '<dt>版面簽名</dt><dd>' + esc(s.surface.signature || s.surface.pageBackground) + '</dd>' +
    '</dl>';
}

/* 分頁內容 */
function applyPrompt(s){
  return [
    "套用「" + s.name + "」風格（風格庫 id: " + s.id + "）到這個專案。",
    "",
    "風格定義檔：C:\\\\Users\\\\USER\\\\Desktop\\\\claude design 風格庫\\\\styles\\\\" + s.id + ".json",
    "產生好的資源：dist/css/theme-" + s.id + ".css、dist/unity/、dist/pptx/" + s.id + ".json",
    "",
    "請載入 style-library skill 後執行，並遵守：",
    "1. 色彩、字型、圓角、陰影一律取自定義檔，不要自行調整色相或亮度。",
    "2. 必做的識別特徵：" + (s.surface.signature || "見定義檔 surface 欄位"),
    "3. 字型紀律：" + s.type.note,
    "4. 形狀紀律：" + s.shape.note,
    "5. 動態：" + s.motion.signature + "，並保留 prefers-reduced-motion 的降級。",
    "6. " + (s.supportsDark ? "深淺色兩套都要接。" : "這個風格沒有深色模式，不要自行發明一組。"),
    "",
    "改完請回報：動到哪些檔、哪些原有樣式被覆蓋、有沒有對比度不足的地方。",
  ].join("\\n");
}

function drawTab(){
  const s = cur, body = $("tabbody");
  document.querySelectorAll(".tab").forEach(b => {
    const active = b.dataset.t === tab;
    b.id = "tab-" + b.dataset.t;
    b.setAttribute("aria-selected", active);
    b.setAttribute("aria-controls", "tabbody");
    b.tabIndex = active ? 0 : -1;
    if (active) body.setAttribute("aria-labelledby", b.id);
  });

  if (tab === "apply"){
    const txt = applyPrompt(s);
    body.innerHTML =
      '<div class="btnrow"><button class="b primary" id="cpApply">複製這段指令</button></div>' +
      '<pre class="code">' + esc(txt) + '</pre>' +
      '<p class="hint">複製後貼回 Claude Code 就會依這套風格改專案。skill 會讀同一份 JSON，所以網頁與 skill 永遠一致。</p>';
    $("cpApply").onclick = () => copy(txt, "指令已複製，貼回 Claude Code");
  }

  if (tab === "css"){
    body.innerHTML =
      '<div class="btnrow">' +
        '<button class="b primary" id="cpCss">複製完整 CSS</button>' +
        '<button class="b" id="dlCss">下載 theme-' + s.id + '.css</button>' +
        '<button class="b" id="cpVars">只複製色彩變數</button>' +
      '</div>' +
      '<pre class="code">' + esc(s.css) + '</pre>' +
      '<p class="hint">檔案已在 dist/css/theme-' + s.id + '.css。直接 &lt;link&gt; 進頁面，元素掛 .ds-card / .ds-btn / .ds-chip / .ds-callout / .ds-table 就有樣式。</p>';
    $("cpCss").onclick = () => copy(s.css, "CSS 已複製");
    $("dlCss").onclick = () => {
      const b = new Blob([s.css], {type:"text/css"});
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b); a.download = "theme-" + s.id + ".css"; a.click();
      URL.revokeObjectURL(a.href);
    };
    $("cpVars").onclick = () => {
      const c = s.color.light || s.color.dark;
      copy(Object.entries(c).map(([k,v]) => "--" + k + ": " + v + ";").join("\\n"), "色彩變數已複製");
    };
  }

  if (tab === "unity"){
    const cs = "DesignStyleLibrary." + s.id.split("-").map(w=>w[0].toUpperCase()+w.slice(1)).join("");
    body.innerHTML =
      '<div class="btnrow"><button class="b primary" id="cpU">複製 C# 取色範例</button></div>' +
      '<dl class="kv">' +
        '<dt>色彩空間</dt><dd>' + esc(s.unity.colorSpace) + '</dd>' +
        '<dt>UI Toolkit</dt><dd>' + esc(s.unity.uiToolkit) + '</dd>' +
        '<dt>材質</dt><dd>' + esc(s.unity.materials) + '</dd>' +
        '<dt>後製</dt><dd>' + esc(s.unity.postprocess) + '</dd>' +
      '</dl>' +
      '<pre class="code" style="margin-top:14px">' + esc(
        "// 1) 複製 dist/unity/DesignStyleLibrary.cs 到 Assets/Scripts/Design/\\n" +
        "// 2) 複製 dist/unity/" + s.id.split(\"-\").map(w=>w[0].toUpperCase()+w.slice(1)).join(\"\") + \".uss 到 Assets/UI/\\n\\n\" +
        "using Design;\\n\\n" +
        "var style = " + cs + ";\\n" +
        "bool dark = " + (s.supportsDark ? "EditorGUIUtility.isProSkin" : "false // 這個風格只有淺色") + ";\\n" +
        "image.color   = style.Accent(dark);\\n" +
        "panel.color   = style.Surface(dark);\\n" +
        "label.color   = style.Ink(dark);\\n" +
        "// 圓角 " + s.shape.radius.md + "、邊框 " + s.shape.border.width
      ) + '</pre>';
    $("cpU").onclick = () => copy(body.querySelector("pre").textContent, "已複製");
  }

  if (tab === "pptx"){
    const j = {
      styleId: s.id, fonts: { title: s.pptx.titleFont, body: s.pptx.bodyFont },
      colors: { background: s.pptx.bg, ink: s.pptx.ink, accent: s.pptx.accent, accent2: s.pptx.accent2 },
      layout: s.pptx.layoutNotes,
    };
    const prompt = "用 treefar-pptx-style skill 做投影片，主題套用風格庫的「" + s.name + "」：\\n" + JSON.stringify(j, null, 2);
    body.innerHTML =
      '<div class="btnrow"><button class="b primary" id="cpP">複製投影片指令</button></div>' +
      '<dl class="kv">' +
        '<dt>標題字</dt><dd>' + esc(s.pptx.titleFont) + '</dd>' +
        '<dt>內文字</dt><dd>' + esc(s.pptx.bodyFont) + '</dd>' +
        '<dt>版面規則</dt><dd>' + esc(s.pptx.layoutNotes) + '</dd>' +
      '</dl>' +
      '<pre class="code" style="margin-top:14px">' + esc(prompt) + '</pre>' +
      '<p class="hint">完整參數檔在 dist/pptx/' + s.id + '.json。</p>';
    $("cpP").onclick = () => copy(prompt, "投影片指令已複製");
  }

  if (tab === "assets"){
    const a = s.assets;
    body.innerHTML =
      '<dl class="kv">' +
        '<dt>插圖語彙</dt><dd>' + esc(a.illustration) + '</dd>' +
        '<dt>圖示</dt><dd>' + esc(a.icon) + '</dd>' +
        '<dt>紋理</dt><dd>' + esc(a.texture) + '</dd>' +
        '<dt>音效與 BGM</dt><dd>' + esc(a.audio) + '</dd>' +
        '<dt>介面準則</dt><dd>' + esc(a.ui) + '</dd>' +
      '</dl>' +
      '<div class="btnrow" style="margin-top:14px"><button class="b primary" id="cpImg">複製生圖 prompt</button></div>' +
      '<pre class="code">' + esc(a.imagePrompt) + '</pre>';
    $("cpImg").onclick = () => copy(a.imagePrompt, "生圖 prompt 已複製");
  }
}

function draw(){ drawFilters(); drawPicker(); drawStage(); drawAbout(); drawTab(); }

$("findStyle").oninput = drawPicker;
$("findStyle").onkeydown = e => {
  if (e.isComposing) return;
  if (e.key === "Enter") $("picker").querySelector(".pick")?.click();
  if (e.key === "Escape") $("resetStyles").click();
};
$("resetStyles").onclick = () => {
  $("findStyle").value = "";
  filter = "all";
  drawFilters(); drawPicker(); $("findStyle").focus();
};
$("backToStyles").onclick = () => $("findStyle").focus();
document.querySelectorAll(".m[data-mode]").forEach(b => b.onclick = () => { mode = b.dataset.mode; drawStage(); });
const tabs = Array.from(document.querySelectorAll(".tab"));
tabs.forEach((b, i) => {
  b.onclick = () => { tab = b.dataset.t; drawTab(); };
  b.onkeydown = e => {
    const n = tabs.length;
    const next = {ArrowRight:(i+1)%n, ArrowLeft:(i+n-1)%n, Home:0, End:n-1}[e.key];
    if (next === undefined) return;
    e.preventDefault();
    tabs[next].click(); tabs[next].focus();
  };
});
draw();
</script>
</body>
</html>
`;
}
