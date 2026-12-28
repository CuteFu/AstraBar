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
    <footer><button data-composer-navigation-target="reasoning" style="position:absolute;right:10px;bottom:8px">GPT-6.3 Astra</button></footer></div></html>`);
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
      await page.waitForFunction(() => !!document.querySelector('[data-astra-bar]').style.left);
      assert.equal(await toggle.textContent(),title);
      assert.equal(await host.locator('button:visible').count(),1);
      await page.waitForFunction(() => {const b=document.querySelector('[data-astra-bar]').shadowRoot.querySelector('.open').getBoundingClientRect(),m=document.querySelector('[data-composer-navigation-target]').getBoundingClientRect();return Math.abs(b.y+b.height/2-m.y-m.height/2)<1});
      const r = await root.boundingBox(), b = await toggle.boundingBox(), model = await page.locator('[data-composer-navigation-target]').boundingBox();
      assert.equal(r.height,height);
      assert.ok(Math.abs(b.y+b.height/2-model.y-model.height/2)<1);
      assert.ok(b.x+b.width+7 <= model.x);
      await ed.fill('Long draft '.repeat(80));
      await root.evaluate(el => {el.style.height='300px';el.style.position='relative'});
      await page.locator('[data-composer-navigation-target]').evaluate(el => el.style.bottom='8px');
      await page.waitForFunction(() => {const h=document.querySelector('[data-astra-bar]')?.shadowRoot?.querySelector('.open').getBoundingClientRect(),m=document.querySelector('[data-composer-navigation-target]').getBoundingClientRect();return Math.abs(h.y+h.height/2-m.y-m.height/2)<1});
      const withAttachment = await page.locator('[data-astra-bar] .open').boundingBox();
      const withModel = await page.locator('[data-composer-navigation-target]').boundingBox();
      assert.ok(Math.abs(withAttachment.y+withAttachment.height/2-withModel.y-withModel.height/2)<1);
      await root.evaluate(el=>el.style.height='');
      await page.locator('.frame').evaluate(f => f.scrollTop=f.scrollHeight);
      const text = await ed.boundingBox();
      assert.ok(text.width>0);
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
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});






