import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { validateStyle } from "../tools/validate.mjs";

const stylesDir = new URL("../styles/", import.meta.url);
const fixturesDir = new URL("./fixtures/", import.meta.url);
const readJson = (dir, fileName) => JSON.parse(readFileSync(new URL(fileName, dir), "utf8"));
const styleFiles = readdirSync(stylesDir).filter((fileName) => fileName.endsWith(".json"));

test("現有 20 套風格皆無錯誤", () => {
  assert.ok(styleFiles.length >= 20, "應涵蓋現有的 20 套風格");
  for (const fileName of styleFiles) {
    assert.deepEqual(validateStyle(readJson(stylesDir, fileName), fileName).errors, [], fileName);
  }
});

test("僅三套已知的單深色色組風格各有一則警告", () => {
  const warned = [];
  for (const fileName of styleFiles) {
    const { errors, warnings } = validateStyle(readJson(stylesDir, fileName), fileName);
    if (warnings.length === 0) continue;
    assert.deepEqual(errors, [], fileName);
    assert.equal(warnings.length, 1, fileName);
    assert.match(warnings[0], /supportsDark/);
    warned.push(fileName);
  }
  assert.deepEqual(warned.sort(), ["jp-classic-gold.json", "thirteenth-frame.json", "urban-legend.json"]);
});

const badFixtures = [
  ["bad-id-mismatch.json", /^id .*檔名/],
  ["bad-category.json", /^category /],
  ["bad-color-code.json", /^color\.light\.bg .*色碼/],
  ["bad-missing-color.json", /^color .*必要欄位/],
  ["bad-default-mode.json", /^defaultMode .*不存在/],
];

for (const [fileName, expectedError] of badFixtures) {
  test(`擋下 ${fileName} 的指定錯誤`, () => {
    const { errors, warnings } = validateStyle(readJson(fixturesDir, fileName), fileName);
    assert.equal(errors.length, 1, errors.join("\n"));
    assert.match(errors[0], expectedError);
    assert.deepEqual(warnings, []);
  });
}

test("省略 defaultMode 時，沿用建置程式的 light 預設值", () => {
  const fileName = "capcom-codex.json";
  const style = readJson(stylesDir, fileName);
  delete style.defaultMode;
  assert.deepEqual(validateStyle(style, fileName), { errors: [], warnings: [] });
  delete style.color.light;
  assert.ok(validateStyle(style, fileName).errors.some((error) => /^defaultMode .*不存在/.test(error)));
});

test("標出空白字串與非預設色組的無效色碼", () => {
  const fileName = "capcom-codex.json";
  const style = readJson(stylesDir, fileName);
  style.type.sans = "  ";
  style.color.dark.accent = "rgba(256, 0, 0, .5)";
  style.pptx.ink = "#12345";
  const { errors } = validateStyle(style, fileName);
  assert.equal(errors.length, 3);
  for (const field of ["type.sans", "color.dark.accent", "pptx.ink"]) {
    assert.ok(errors.some((error) => error.startsWith(`${field} `)), field);
  }
});

test("supportsDark 為 false 時，有兩個色組只列警告", () => {
  const fileName = "capcom-codex.json";
  const style = readJson(stylesDir, fileName);
  style.supportsDark = false;
  const { errors, warnings } = validateStyle(style, fileName);
  assert.deepEqual(errors, []);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /supportsDark/);
});

test("合法分類與建置程式的 CATEGORIES 表一致", () => {
  const buildSource = readFileSync(new URL("../tools/build.mjs", import.meta.url), "utf8");
  const categories = buildSource.match(/const CATEGORIES = \[([\s\S]*?)\];/);
  assert.ok(categories, "找不到建置程式的 CATEGORIES 表");
  const keys = [...categories[1].matchAll(/\bkey:\s*"([^"]+)"/g)].map((match) => match[1]);
  assert.ok(keys.length > 0, "CATEGORIES 表應至少有一個分類");
  const fileName = "capcom-codex.json";
  const style = readJson(stylesDir, fileName);
  for (const category of keys) {
    assert.deepEqual(validateStyle({ ...style, category }, fileName).errors, []);
  }
  for (const category of new Set(styleFiles.map((file) => readJson(stylesDir, file).category))) {
    assert.ok(keys.includes(category), category);
  }
});
