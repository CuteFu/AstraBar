// SPDX-FileCopyrightText: 2026 CuteFu
// SPDX-License-Identifier: GPL-3.0-only
// Run with Node and playwright-core on Windows with Edge installed.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const errors = [];
    const page = await browser.newPage({ viewport: { width: 820, height: 530 }, deviceScaleFactor: 2, colorScheme: 'dark', locale: 'zh-CN' });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(path.resolve(__dirname, '../src/demo.html')).href);
    const button = page.locator('#model');
    const pick = async word => {
      await button.click();
      await page.getByRole('menuitemradio', { name: word }).click();
    };
    await page.evaluate(() => {
      window.played = [];
      new MutationObserver(records => {
        for (const record of records) for (const el of record.addedNodes)
          if (el.dataset?.astraModel) played.push(el.dataset.astraModel);
      }).observe(document.body, {childList:true});
      const real = document.querySelector('#model [data-model-selection-label]');
      const clone = real.cloneNode(true);
      clone.style.cssText = 'visibility:hidden;position:absolute';
      real.before(clone);
      document.querySelector('[data-astra-demo]').textContent = 'Keep my draft';
    });
    const counts = () => page.evaluate(() => played);
    const idle = async () => {
      await page.waitForTimeout(225);
      assert.equal(await page.locator('[data-astra-sky]').count(), 0);
    };
    await idle();
    await button.click();
    await page.getByRole('menuitemradio', {name:'Sol'}).hover();
    await idle();
    await page.keyboard.press('Escape');
    await pick('Astra');
    await idle();
    assert.deepEqual(await counts(), []);
    for (const word of ['Sol','Terra','Luna','Astra']) {
      if (word === 'Terra') {
        await button.focus();
        await page.keyboard.press('Enter');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
      } else await pick(word);
      await page.locator('[data-astra-model="' + word.toLowerCase() + '"]').waitFor({timeout:3000});
      await page.waitForTimeout(620);
      const result = await page.evaluate(() => {
        const hi = Array.from(CSS.highlights.entries()).filter(([name])=>name.startsWith('astra-letter-'));
        const parts = hi.map(([,highlight]) => Array.from(highlight)[0]);
        const el = document.querySelector('[data-astra-sky]');
        return {
          text: parts.map(r=>r.toString()).join(''),
          visible: parts.every(r=>getComputedStyle(r.startContainer.parentElement).visibility === 'visible'),
          pixels: el?.getContext('2d').getImageData(0,0,el.width,el.height).data.some(n=>n>0),
          inert: el && getComputedStyle(el).pointerEvents === 'none',
          effort: document.querySelector('[data-reasoning-effort]').textContent,
          draft: document.querySelector('[data-astra-demo]').textContent
        };
      });
      assert.deepEqual(result, {text:word,visible:true,pixels:true,inert:true,effort:'高',draft:'Keep my draft'});
      if (process.env.ASTRA_PREVIEWS) {
        const box = await button.boundingBox();
        await page.screenshot({path:path.join(process.env.ASTRA_PREVIEWS,word+'.png'),
          clip:{x:Math.round(box.x+box.width/2)-110,y:Math.round(box.y+box.height/2)-65,width:220,height:130}});
      }
      await page.locator('[data-astra-sky]').waitFor({state:'detached',timeout:2000});
      assert.equal(await page.evaluate(() => CSS.highlights.size),0);
      console.log('PASS:',word,'only name tinted, nonempty canvas, no draft changes');
    }
    assert.deepEqual(await counts(), ['sol','terra','luna','astra']);
    await button.click();
    await page.evaluate(() => {
      document.querySelector('#models button').dispatchEvent(new MouseEvent('pointerdown',{bubbles:true}));
      document.querySelector('#model [data-reasoning-effort]').textContent = '低';
      document.querySelector('#model').setAttribute('aria-expanded','false');
      document.querySelector('#models').hidden = true;
    });
    await idle();
    await page.keyboard.press('Escape');
    await page.evaluate(() => {
      const visible = [...document.querySelectorAll('#model [data-model-selection-label]')].find(el=>getComputedStyle(el).visibility==='visible');
      visible.dataset.modelSelectionLabel='restored';
      visible.firstElementChild.textContent='Terra';
    });
    await idle();
    assert.deepEqual(await counts(), ['sol','terra','luna','astra']);
    await page.locator('#theme').click();
    await page.locator('#language').click();
    await pick('Sol');
    await page.locator('[data-astra-model=sol]').waitFor({timeout:2000});
    await pick('Astra');
    await page.locator('[data-astra-model=astra]').waitFor({timeout:2000});
    assert.equal(await page.locator('[data-astra-sky]').count(),1);
    await page.emulateMedia({reducedMotion:'reduce'});
    await pick('Terra');
    await page.waitForFunction(()=>CSS.highlights.size === 5 && [...CSS.highlights.get('astra-letter-0')][0].toString()==='T',null,{timeout:2500});
    assert.equal(await page.locator('[data-astra-sky]').count(),0);
    await page.waitForFunction(()=>CSS.highlights.size===0);
    assert.deepEqual(await counts(), ['sol','terra','luna','astra','sol','astra']);
    // The client may replace the trigger, then update its visible text in a later render.
    await page.emulateMedia({reducedMotion:'no-preference'});
    await button.click();
    await page.evaluate(() => {
      const menu = document.querySelector('#models');
      menu.querySelector('button').dispatchEvent(new MouseEvent('pointerdown',{bubbles:true}));
      menu.hidden = true;
      const original = document.querySelector('#model');
      const next = original.cloneNode(true);
      next.setAttribute('aria-expanded','false');
      next.querySelectorAll('[data-model-selection-label]')[1].dataset.modelSelectionLabel='new-astra';
      original.replaceWith(next);
    });
    await idle();
    await page.evaluate(() => {
      const name = document.querySelectorAll('#model [data-model-selection-label]')[1];
      name.firstElementChild.innerHTML = 'GPT-6.3 <span>As</span>tra';
    });
    await page.locator('[data-astra-model=astra]').waitFor({timeout:2000});
    assert.deepEqual(await counts(), ['sol','terra','luna','astra','sol','astra','astra']);
    // Reproduce the desktop picker. The menu is portalled to body, and choosing
    // a model returns to the effort view without closing or refocusing the trigger.
    await page.evaluate(() => {
      const menu = document.getElementById('models');
      const trigger = document.getElementById('model');
      document.body.append(menu);
      trigger.setAttribute('aria-expanded','true');
      menu.hidden=false;
      menu.innerHTML = '<div data-model-picker-list><div role="menuitemradio">GPT-6 Luna</div>' +
        '<div role="menuitemradio">GPT-6.2 Sol</div></div>';
      menu.onclick = e => {
        const name = trigger.querySelectorAll('[data-model-selection-label]')[1];
        name.dataset.modelSelectionLabel=e.target.textContent.toLowerCase().replace(' ','-');
        name.firstElementChild.textContent=e.target.textContent;
      };
    });
    for (const word of ['Luna','Sol']) {
      await page.getByRole('menuitemradio',{name:new RegExp(word)}).click();
      await page.locator('[data-astra-model='+word.toLowerCase()+']').waitFor({timeout:2000});
      assert.equal(await button.getAttribute('aria-expanded'),'true');
    }
    await page.keyboard.press('Escape');
    await page.locator('[data-astra-sky]').waitFor({state:'detached',timeout:2500});
    assert.deepEqual((await counts()).slice(6),['astra','luna','sol']);
    console.log('PASS: detached model list, consecutive switches with effort panel still open');
    assert.deepEqual(errors,[]);
    console.log('PASS: open/hover/cancel/same model, effort, passive updates, keyboard, rapid switching, two themes and reduced motion');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
