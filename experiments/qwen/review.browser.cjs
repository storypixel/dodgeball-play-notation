const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
if (!process.argv[2]) throw new Error('Pass a generated review.html path');
(async () => {
  const browser = await chromium.launch({ headless:true });
  try {
    const page = await browser.newPage({ viewport:{width:1440,height:1000} });
    const errors = []; page.on('pageerror',(e)=>errors.push(e.message));
    await page.goto(pathToFileURL(resolve(process.argv[2])).href);
    const count = await page.locator('#case option').count();
    assert.ok(count > 0);
    for (let i=0;i<count;i++) {
      await page.locator('#case').selectOption(String(i));
      const stage = page.locator('#court .dbp__stage');
      await stage.waitFor(); assert.ok(await stage.locator('circle').count() >= 12);
      const before = await stage.screenshot();
      await page.evaluate(()=>window.QwenProof.player().seek(.8));
      const after = await stage.screenshot(); assert.notDeepEqual(before,after,'animation changes pixels for case '+i);
    }
    await page.locator('#case').selectOption('0');
    for (const width of [390,1440]) {
      await page.setViewportSize({width,height:1000});
      await page.screenshot({path:'/tmp/callbook-qwen-proof-'+width+'.png',fullPage:true});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    assert.deepEqual(errors,[]);
    console.log('PASS: '+count+' generated plays animate; desktop/mobile layouts fit; no browser errors.');
  } finally { await browser.close(); }
})().catch((e)=>{ console.error(e);process.exitCode=1; });
