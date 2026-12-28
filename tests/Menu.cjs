// SPDX-FileCopyrightText: 2026 CuteFu
// SPDX-License-Identifier: GPL-3.0-only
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
      .ComposerLayoutBody-test {position:relative;z-index:10}
      .tray {display:flex;flex-wrap:wrap;gap:5px}
      .tray img {width:74px;height:74px}
      .tray[data-visible-attachments] {padding:10px}
    </style><div class="ComposerLayoutRoot-test">
    <div class="ComposerLayoutBody-test"><div class="tray ComposerLayoutAttachments-test"></div>
    <div class="ComposerLayoutInput-test"><div class="frame">
    <div class="ProseMirror" contenteditable="true"></div></div></div>
    <footer><button data-composer-navigation-target="reasoning" style="position:absolute;right:10px;bottom:8px">GPT-6.3 Astra</button></footer></div></div></html>`);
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
        const host=document.querySelector('[data-astra-bar]');
        return parseInt(host.parentElement.style.getPropertyValue('--astrabar-inset')) === host.offsetWidth+16;
      });
      assert.equal(await toggle.textContent(),title);
      assert.equal(await host.locator('button:visible').count(),1);
      const corner = async () => {
        const r = await root.boundingBox(), b = await toggle.boundingBox();
        assert.ok(Math.abs(b.y-r.y-12)<1 && Math.abs(r.x+r.width-b.x-b.width-11)<1);
        assert.equal(await host.evaluate(h => {
          const box=h.getBoundingClientRect();
          return document.elementFromPoint(box.left+10,box.top+10)===h;
        }),true);
        return b;
      };
      const b=await corner();
      assert.equal((await root.boundingBox()).height,height);
      const tray=page.locator('.tray');
      const textWidth=(await ed.boundingBox()).width;
      for(const count of [1,6]) {
        await tray.evaluate((el,n) => {
          el.setAttribute('data-visible-attachments','');
          el.replaceChildren(...Array.from({length:n}, () => {
            const img = new Image();
            img.src='data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="74" height="74"><rect width="74" height="74" fill="teal"/></svg>';
            return img;
          }));
        },count);
        const pinned=await corner();
        assert.ok((await ed.boundingBox()).y>pinned.y+pinned.height);
        assert.ok((await ed.boundingBox()).width>textWidth);
        for(const img of await tray.locator('img').all()) {
          const rect=await img.boundingBox();
          assert.ok(rect.x+rect.width<pinned.x);
        }
        await toggle.click();
        assert.ok(await menu.isVisible());
        await page.keyboard.press('Escape');
      }
      await tray.evaluate(el=>{el.removeAttribute('data-visible-attachments');el.replaceChildren()});
      await ed.fill('Long draft '.repeat(80));
      await page.locator('.frame').evaluate(f => f.scrollTop=f.scrollHeight);
      const text = await ed.boundingBox();
      assert.ok(text.x+text.width < (await corner()).x);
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
      console.log('PASS:',title,'top right, single and wrapped attachments, wrapped draft, menu bounds, insertion and Escape');
    }
    await page.evaluate(()=>window[Symbol.for('local.astra.effects')].dispose());
    assert.equal(await host.count(),0);
    assert.equal(await page.locator('[data-astra-inset],[data-astra-relative]').count(),0);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
