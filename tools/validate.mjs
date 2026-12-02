import { readFileSync, readdirSync } from "node:fs";
import { basename, extname } from "node:path";
import { pathToFileURL } from "node:url";

// 對照 tools/build.mjs 的 CATEGORIES 表。建置程式在載入時會寫入檔案。
const categories = ["doc", "game"];
const modes = ["light", "dark"];
const requiredStrings = ["id", "category", "name", "nameEn", "emoji", "tagline"];
const requiredArrays = ["useFor", "avoid"];
const requiredObjects = [
  "source", "rules", "color", "type", "shape", "surface", "components", "motion",
  "assets", "unity", "pptx",
];
const paletteKeys = [
  "bg", "bg2", "surface", "surface2", "ink", "ink2", "muted", "line", "accent",
  "accent2", "ok", "warn", "danger", "info", "onAccent",
];
const pptxColorKeys = ["bg", "ink", "accent", "accent2"];
const hexColor = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const rgbaColor = /^rgba\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(0|1|\d?\.\d+)\s*\)$/;
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

function isColor(value) {
  if (typeof value !== "string" || value !== value.trim()) return false;
  if (hexColor.test(value)) return true;
  const match = rgbaColor.exec(value);
  return Boolean(match && match.slice(1, 4).every((channel) => Number(channel) <= 255) && Number(match[4]) <= 1);
}

function checkColor(value, path, errors) {
  if (!isColor(value)) errors.push(`${path} 的色碼須為 #RGB、#RRGGBB 或 rgba(r,g,b,a)`);
}

function checkPalette(palette, path, requiredKeys, errors) {
  if (!isObject(palette)) {
    errors.push(`${path} 必須是色組物件`);
    return;
  }
  for (const key of requiredKeys) {
    if (!Object.hasOwn(palette, key)) errors.push(`${path}.${key} 缺少必要欄位`);
  }
  for (const [key, value] of Object.entries(palette)) checkColor(value, `${path}.${key}`, errors);
}

function checkEmptyStrings(obj, path, errors) {
  for (const [key, value] of Object.entries(obj)) {
    const field = path ? `${path}.${key}` : key;
    if (typeof value === "string" && !value.trim()) errors.push(`${field} 不可為空白`);
    if (value !== null && typeof value === "object") checkEmptyStrings(value, field, errors);
  }
}

function checkExtraColors(extraColors, errors) {
  if (!isObject(extraColors)) {
    errors.push("extraColors 必須是物件");
    return;
  }
  for (const [key, value] of Object.entries(extraColors)) {
    const path = `extraColors.${key}`;
    // 這些額外 token 有獨立用途，分別是像素尺寸、顆粒強度與 RGB 通道。
    if (key === "pixel" && typeof value === "string" && /^\d+px$/.test(value)) continue;
    if (key === "grainIntensity" && typeof value === "string" && /^(?:0(?:\.\d+)?|1(?:\.0+)?)$/.test(value)) continue;
    if (key === "accentRgb" && typeof value === "string" && isColor(`rgba(${value},1)`)) continue;

    // 漸層與光暈是 CSS 表達式，驗證其中的色碼。
    if (typeof value === "string" && (key === "stageGradient" || /Glow$|^glow/.test(key))) {
      const colors = value.match(/#[\w-]*|rgba\([^)]*\)/g) ?? [];
      if (colors.length > 0) {
        for (const color of colors) checkColor(color, path, errors);
        continue;
      }
    }
    checkColor(value, path, errors);
  }
}

export function validateStyle(obj, fileName) {
  const errors = [];
  const warnings = [];
  if (!isObject(obj)) return { errors: ["風格定義必須是 JSON 物件"], warnings };

  const requiredFields = [
    ...requiredStrings.map((key) => [key, (value) => typeof value === "string", "字串"]),
    ...requiredArrays.map((key) => [key, Array.isArray, "陣列"]),
    ...requiredObjects.map((key) => [key, isObject, "物件"]),
    ["supportsDark", (value) => typeof value === "boolean", "布林值"],
  ];
  for (const [key, matchesType, type] of requiredFields) {
    if (!Object.hasOwn(obj, key)) errors.push(`${key} 缺少必要欄位`);
    else if (!matchesType(obj[key])) errors.push(`${key} 必須是${type}`);
  }
  checkEmptyStrings(obj, "", errors);

  const expectedId = basename(fileName, extname(fileName));
  if (typeof obj.id === "string" && obj.id !== expectedId) errors.push(`id 必須與檔名「${expectedId}」一致`);
  if (typeof obj.category === "string" && !categories.includes(obj.category)) {
    errors.push(`category 必須是 ${categories.join(" 或 ")}`);
  }

  // 舊有風格可省略 defaultMode，沿用建置程式的 light 預設值。
  const defaultMode = Object.hasOwn(obj, "defaultMode") ? obj.defaultMode : "light";
  if (typeof defaultMode !== "string") errors.push("defaultMode 必須是字串");

  if (isObject(obj.color)) {
    for (const [mode, palette] of Object.entries(obj.color)) {
      if (!modes.includes(mode)) errors.push(`color.${mode} 須使用 light 或 dark 色組名稱`);
      checkPalette(palette, `color.${mode}`, paletteKeys, errors);
    }
    if (typeof defaultMode === "string" && defaultMode.trim() && !Object.hasOwn(obj.color, defaultMode)) {
      errors.push(`defaultMode 指向不存在的色組「${defaultMode}」`);
    }
    const hasBothModes = modes.every((mode) => Object.hasOwn(obj.color, mode));
    if (obj.supportsDark === true && !hasBothModes) {
      warnings.push("supportsDark 為 true，應同時提供 light 與 dark 色組");
    } else if (obj.supportsDark === false && hasBothModes) {
      warnings.push("supportsDark 為 false，資料同時提供 light 與 dark 色組");
    }
  }

  if (Object.hasOwn(obj, "extraColors")) checkExtraColors(obj.extraColors, errors);
  if (isObject(obj.pptx)) {
    for (const key of pptxColorKeys) checkColor(obj.pptx[key], `pptx.${key}`, errors);
  }
  if (isObject(obj.semantics)) {
    for (const [key, value] of Object.entries(obj.semantics)) {
      if (key === "note") continue;
      for (const mode of modes) checkColor(value?.[mode], `semantics.${key}.${mode}`, errors);
    }
  }
  if (isObject(obj.skins)) {
    for (const [key, value] of Object.entries(obj.skins)) {
      if (key === "note") continue;
      checkPalette(value?.pal, `skins.${key}.pal`, [], errors);
    }
  }
  return { errors, warnings };
}

function main() {
  const stylesDir = new URL("../styles/", import.meta.url);
  const files = readdirSync(stylesDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => entry.name)
    .sort();
  let errorCount = 0;
  let warningCount = 0;

  for (const fileName of files) {
    let style;
    try {
      style = JSON.parse(readFileSync(new URL(`./${encodeURIComponent(fileName)}`, stylesDir), "utf8"));
    } catch (error) {
      console.error(`${fileName}｜錯誤｜無法讀取 JSON：${error.message}`);
      errorCount++;
      continue;
    }
    const { errors, warnings } = validateStyle(style, fileName);
    if (errors.length === 0 && warnings.length === 0) console.log(`${fileName}｜通過`);
    for (const error of errors) console.error(`${fileName}｜錯誤｜${error}`);
    for (const warning of warnings) console.warn(`${fileName}｜警告｜${warning}`);
    errorCount += errors.length;
    warningCount += warnings.length;
  }
  console.log(`已檢查 ${files.length} 套風格，${errorCount} 個錯誤，${warningCount} 則警告`);
  if (errorCount > 0) process.exitCode = 1;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();
