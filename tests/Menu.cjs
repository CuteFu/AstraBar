const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({channel: 'msedge'});
  try {
    const page = await browser.newPage({locale: 'zh-CN', colorScheme: 'dark'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setContent(`<html lang="zh-CN"><style>
      :root {color-scheme:light dark}
      body {display:grid;align-items:end;margin:0;height:100vh;font:14px/20px "Segoe UI",sans-serif}
      .ComposerLayoutRoot-test {position:relative;margin:12px;overflow:auto;border:1px solid grey;border-radius:22px}
      .ComposerLayoutInput-test {overflow:auto}
      .frame {padding:14px 12px 0;overflow:auto;max-height:100px}
      .ProseMirror {min-height:40px;overflow-wrap:anywhere;white-space:pre-wrap}
      footer {height:44px}
    </style><div class="ComposerLayoutRoot-test">
    <div class="ComposerLayoutInput-test"><div class="frame">
    <div class="ProseMirror" contenteditable="true"></div></div></div>
    <footer></footer></div></html>`);
    const root = page.locator('.ComposerLayoutRoot-test');
    const ed = page.locator('.ProseMirror');
    const host = page.locator('[data-astra-bar]');
    const toggle = host.locator('.open');
    const menu = host.locator('.menu');
    const height = (await root.boundingBox()).height;
    await page.addScriptTag({path:path.resolve(__dirname,'../src/AstraBar.js')});
    for (const [lang, theme, width, title] of [
      ['zh-CN','dark',768,'全部彩蛋'], ['en','light',348,'All Easter eggs'],
    ]) {
      await page.setViewportSize({width,height:550});
      await page.emulateMedia({colorScheme:theme});
      await page.evaluate(lang => document.documentElement.lang=lang,lang);
      await page.waitForFunction(() => {
        const host = document.querySelector('[data-astra-bar]');
        return parseInt(host.parentElement.style.getPropertyValue('--astrabar-inset')) === host.offsetWidth+6;
      });
      assert.equal(await toggle.textContent(),title);
      assert.equal(await host.locator('button:visible').count(),1);
      const r = await root.boundingBox(), b = await toggle.boundingBox();
      assert.equal(r.height,height);
      assert.ok(b.y-r.y>0 && b.y-r.y<16 && Math.abs(r.x+r.width-b.x-b.width-10)<3);
      await ed.fill('Long draft '.repeat(80));
      await page.locator('.frame').evaluate(f => f.scrollTop=f.scrollHeight);
      const text = await ed.boundingBox();
      assert.ok(text.x+text.width < b.x);
      await ed.fill('Hello world');
      await ed.evaluate(e=>getSelection().setBaseAndExtent(e.firstChild,6,e.firstChild,11));
      await toggle.click();
      const popup = await menu.boundingBox();
      assert.ok(popup.x>=0 && popup.x+popup.width<=width && popup.y>=0 && popup.y+popup.height<=b.y);
      await host.getByRole('button',{name:lang==='en'?'Models':'模型',exact:true}).click();
      await host.locator('.list button').filter({hasText:'Luna'}).click();
      assert.equal(await ed.innerText(),'Hello Luna');
      assert.ok(!await menu.isVisible());
      await toggle.click();
      await page.keyboard.press('Escape');
      assert.ok(!await menu.isVisible());
      await ed.fill('');
      console.log('PASS:',title,'top right, no extra row, wrapped draft, menu bounds, insertion and Escape');
    }
    await page.evaluate(()=>window[Symbol.for('local.astra.effects')].dispose());
    assert.equal(await host.count(),0);
    assert.equal(await page.locator('[data-astra-inset],[data-astra-relative]').count(),0);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
