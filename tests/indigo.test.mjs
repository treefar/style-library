import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const style = id => JSON.parse(read('styles/' + id + '.json'));
const indigo = style('dashboard-indigo');

test('靛藍斷點與元件狀態沿用紙本結構，完整輸出至 token', () => {
  const tokens = JSON.parse(read('dist/tokens/dashboard-indigo.json'));
  function check(actual, sample) {
    for (const [key, value] of Object.entries(sample)) {
      if (typeof value === 'object') check(actual?.[key], value);
      else assert.ok(actual?.[key]?.trim(), key);
    }
  }
  for (const field of ['responsive','componentStates']) {
    check(indigo[field], style('paper-journal')[field]);
    assert.deepEqual(tokens[field], indigo[field]);
  }
});

test('單獨載入與預覽共用狀態規則，限定靛藍主題', () => {
  const css = read('dist/css/theme-dashboard-indigo.css');
  const html = read('index.html');
  for (const state of ['.ds-btn:enabled:hover','.ds-btn:enabled:active','.ds-btn:disabled',
                       '.ds-input[aria-invalid="true"]',':focus-visible','.ds-grid']) {
    assert.ok(css.includes(':root ' + state), state);
    assert.ok(html.includes('.ds-theme-dashboard-indigo ' + state), state);
  }
  for (const width of Object.values(indigo.responsive.breakpoints)) {
    assert.ok(css.includes('(min-width: ' + width + ')'), width);
  }
  const others = readdirSync(new URL('../dist/css/',import.meta.url))
    .filter(f => f.endsWith('.css') && f !== 'theme-dashboard-indigo.css');
  assert.equal(others.length, 19);
  for (const file of others) assert.ok(!read('dist/css/' + file).includes('.ds-btn:enabled[aria-pressed="true"]'), file);
});
