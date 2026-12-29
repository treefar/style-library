// 只開本機產生的 index.html，不連外。可指定 STYLE_QA_DIR 保存兩個尺寸的預覽。
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

async function check(browser, width) {
  const page = await browser.newPage({offline:true, viewport:{width, height:900}, reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  const indigo = page.getByRole('button',{name:/靛藍儀表板/});
  const stage = page.locator('#stage');
  await indigo.click();
  const filter = stage.getByRole('button',{name:'只看待處理'});
  const reset = stage.getByRole('button',{name:'重設'});
  const search = stage.getByRole('searchbox');
  const counts = () => stage.locator('article:visible').count();
  const tab = () => page.keyboard.press('Tab');
  const focused = el => el.evaluate(e => e.matches(':focus-visible') && getComputedStyle(e).outlineWidth === '3px');
  async function layout() {
    const columns = await stage.locator('.ds-grid').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    assert.equal(columns,width < 768 ? 1 : width < 1024 ? 2 : 3);
    const overflow = await page.evaluate(() => ['html','main','#stage','.ds-wrap','.ds-grid','.ds-actions','.kv']
      .filter(s => { const el = document.querySelector(s); return el.scrollWidth > el.clientWidth; }));
    assert.deepEqual(overflow, []);
    for (const el of [filter,search,reset]) assert.ok((await el.boundingBox()).height >= 44);
    assert.equal(await stage.locator('.ds-actions').evaluate(el => getComputedStyle(el).flexDirection),width < 480 ? 'column' : 'row');
  }
  await layout();
  if (process.env.STYLE_QA_DIR) await stage.screenshot({path:path.join(process.env.STYLE_QA_DIR,'indigo-' + width + '.png')});
  const light = await stage.evaluate(el => getComputedStyle(el).backgroundColor);
  assert.equal(await counts(), 3);
  assert.ok(await reset.isDisabled());
  assert.equal(await reset.evaluate(el => getComputedStyle(el).borderStyle),'dashed');
  await page.locator('.m[data-mode="dark"]').click();
  assert.notEqual(await stage.evaluate(el => getComputedStyle(el).backgroundColor), light);
  await layout();
  await tab();
  assert.ok(await focused(filter));
  await tab();
  assert.ok(await focused(search));
  await tab();
  assert.ok(await focused(stage.getByRole('link'))); // 原生停用的重設鈕不該進入 Tab 順序
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.down('Space');
  assert.ok(await filter.evaluate(el => el.matches(':active') && getComputedStyle(el).boxShadow.includes('inset')));
  await page.keyboard.up('Space');
  assert.equal(await filter.getAttribute('aria-pressed'),'true');
  assert.equal(await counts(),2);
  assert.ok(await reset.isEnabled());
  await tab();
  await page.keyboard.insertText('作業');
  assert.equal(await counts(),1);
  await tab();
  await page.keyboard.press('Enter');
  assert.ok(await reset.isDisabled());
  assert.ok(await focused(filter));
  assert.equal(await search.inputValue(),'');
  assert.equal(await counts(),3);
  await page.getByRole('button',{name:/紙上期刊/}).click();
  assert.equal(await stage.locator('.ds-frame').count(),1);
  assert.equal(await stage.locator('.ds-actions').count(),0);
  await indigo.click();
  assert.equal(await counts(),3);
  await filter.click();
  await page.locator('.m[data-mode="dark"]').click();
  assert.equal(await counts(),2);
  await reset.click();
  await stage.locator('summary').click();
  assert.equal(await stage.locator('.sw:visible').count(),10);
  await layout();
  if (width === 390 || width === 1280) {
    const choices = page.locator('.pick');
    assert.equal(await choices.count(),20);
    for (let i = 0; i < 20; i++) {
      await choices.nth(i).click();
      const root = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth, theme: document.querySelector('#stage').className
      }));
      assert.ok(root.width <= width,root.theme);
    }
    console.log(width + 'px 的 20 套預覽均無整頁橫向溢位。');
  }
  assert.deepEqual(errors,[]);
  console.log(width + 'px 通過。欄數、操作列、溢位、淺深色、Tab、停用、空白鍵按下、篩選、重設、切換風格皆符合。');
  await page.close();
}

(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    console.log('Chrome ' + browser.version());
    for (const width of [1280,390,768,480,1024]) await check(browser,width);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
