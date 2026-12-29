// 先 npm run build，再用可載入 Playwright 的 Node.js 執行 node tests/library.browser.cjs。
// 以本機 Chrome 離線檢查。設定 STYLE_QA_DIR 可保留截圖。複製測試會寫入測試瀏覽器的剪貼簿。
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

async function check(browser, width) {
  const mobile = width === 390;
  const page = await browser.newPage({offline:true, viewport:{width,height:850}, hasTouch:mobile, isMobile:mobile, reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.setDefaultTimeout(6000);
  await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
  const activate = el => mobile ? el.tap() : el.press('Enter');
  const snap = id => process.env.STYLE_QA_DIR && page.screenshot({path:path.join(process.env.STYLE_QA_DIR,'style-after-'+width+'-'+id+'.png')});
  const find = page.locator('#findStyle'), choices = page.locator('.pick');
  const doc = page.locator('#filters button').nth(1);
  await activate(doc);
  if (!mobile) assert.ok(await doc.evaluate(el=>el.matches(':focus-visible')));
  assert.equal(await choices.count(),8);
  await find.fill('無符合項目');
  assert.equal(await choices.count(),0);
  assert.match(await page.locator('#matches').textContent(), /沒有符合/);
  await snap('empty');
  if (mobile) await page.locator('#resetStyles').tap();
  else await page.keyboard.press('Escape');
  assert.equal(await choices.count(),20);
  assert.ok(await find.evaluate(el=>el===document.activeElement));
  await find.fill('ＰＡＰＥＲ');
  assert.equal(await choices.count(),1);
  await find.fill('期刊　紙上');
  assert.equal(await choices.count(),1);
  await find.fill('紙上期刊');
  assert.match(await page.locator('.ghead').innerText(),/ 1 套$/);
  assert.deepEqual(await page.locator('#filters .n').allTextContents(),['1','1','0']);
  assert.equal(await choices.count(),1);
  if (mobile) await choices.first().tap();
  else await page.keyboard.press('Enter');
  assert.match(await page.locator('#styleName').textContent(),/紙上期刊/);
  const stageY = Math.round((await page.locator('#stage').boundingBox()).y);
  assert.ok(stageY < 850 && stageY >= 0, '風格預覽位置 ' + stageY);
  await snap('pick');
  await activate(page.locator('#backToStyles'));
  assert.ok(await find.evaluate(el=>el===document.activeElement));
  await find.fill('靛藍');
  await activate(choices.first());
  await page.locator('.ds-input').fill('無符合項目');
  assert.equal(await page.locator('.ds-grid article:visible').count(),0);
  await activate(page.locator('#stage button').last());
  assert.equal(await page.locator('.ds-grid article:visible').count(),3);
  if (mobile) await page.locator('[data-t=pptx]').tap();
  else {
    await page.locator('[data-t=apply]').press('End');
    await page.keyboard.press('ArrowLeft');
  }
  assert.ok(await page.locator('#cpP').isVisible());
  if (mobile) await page.locator('[data-t=css]').tap();
  else {
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Tab');
    assert.ok(await page.locator('#cpCss').evaluate(el=>el.matches(':focus-visible')));
  }
  const expected = await page.locator('#tabbody pre').textContent();
  const button = page.locator('#cpCss');
  await activate(button);
  await page.locator('#toast.on').waitFor();
  // 真實貼上，只比對剛複製的樣式，不輸出剪貼簿內容。
  await page.evaluate(()=>{const probe=document.createElement('textarea');probe.id='probe';document.body.append(probe);probe.focus()});
  await page.keyboard.press('Control+v');
  assert.ok(await page.locator('#probe').evaluate((el,text)=>{const ok=el.value===text;el.remove();return ok},expected));
  for (const available of [false,true]) {
    await page.evaluate(ok=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:ok ? {writeText:async()=>{throw new Error('denied')}} : undefined}),available);
    await activate(button);
    const dialog = page.locator('#manualCopy');
    await dialog.waitFor();
    assert.ok(await dialog.locator('textarea').evaluate((el,text)=>el.value===text && el.selectionStart===0 && el.selectionEnd===text.length, expected));
    assert.equal(await page.locator('#toast.on').count(),0);
    if (available) await snap('copy');
    if (mobile) await dialog.locator('button').tap();
    else await page.keyboard.press('Escape');
    assert.ok(await dialog.isHidden());
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors,[]);
  console.log(width + 'px ' + (mobile ? '觸控' : '鍵盤') + ' 通過。預覽 y=' + stageY + '，8→0→20、搜尋、切頁、複製全文、兩種失敗復原，無橫向溢位。');
  await page.close();
}
(async()=>{
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try { for(const width of [1280,390]) await check(browser,width); }
  finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
