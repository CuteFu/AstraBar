// SPDX-FileCopyrightText: 2026 CuteFu
// SPDX-License-Identifier: GPL-3.0-only
// Optional test dependency: playwright-core. Uses only the isolated, local demo page.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const errors = [];
    const page = await browser.newPage({ colorScheme:'dark', locale:'zh-CN' });
    page.on('pageerror', err => errors.push(err.message));
    await page.goto(pathToFileURL(path.resolve(__dirname, '../src/demo.html')).href);
    const count = await page.evaluate(async () => {
      const rail = document.querySelector('[data-astra-bar]').shadowRoot;
      const ed = document.querySelector('[data-astra-demo]');
      const next = () => new Promise(resolve => requestAnimationFrame(resolve));
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      const sky = () => document.querySelectorAll('[data-astra-sky]');
      const check = (ok, text) => { if (!ok) throw new Error(text); };
      let seen = 0;
      for (const tab of rail.querySelectorAll('.tabs button')) {
        tab.click();
        for (const choice of rail.querySelectorAll('.list button')) {
          const word = choice.querySelector('.word').textContent;
          ed.focus();
          ed.replaceChildren();
          getSelection().collapse(ed, 0);
          choice.click();
          await next();
          await next();
          check(ed.innerText === word && sky().length === 1, word);
          await wait(280);
          check(CSS.highlights.has('astra-letter-0'), word + ' highlight');
          seen++;
        }
      }
      // Use nested markup like the live composer and split a trigger across text nodes.
      document.querySelector('#theme').click();
      ed.removeAttribute('data-astra-demo');
      ed.className = 'ProseMirror';
      ed.contentEditable = 'true';
      ed.innerHTML = '<p>Try A<strong>str</strong>a</p>';
      getSelection().collapse(ed.firstChild.lastChild, 1);
      const prefix = ed.innerHTML;
      ed.dispatchEvent(new InputEvent('input', { bubbles:true, data:'a' }));
      await wait(850);
      const color = getComputedStyle(ed.firstChild, '::highlight(astra-letter-0)').color;
      check(color !== getComputedStyle(ed.firstChild).color && sky().length === 1, 'nested text color');
      check(ed.innerHTML === prefix, 'no edits to composer markup');
      const left = sky()[0].style.transform;
      ed.style.paddingLeft = '45px';
      await wait(160);
      check(sky()[0].style.transform !== left, 'follows repositioned letters');
      ed.replaceChildren();
      await next();
      await next();
      check(!sky().length && !CSS.highlights.has('astra-letter-0'), 'cleanup on delete');
      check(!ed.parentElement.style.cssText.includes('--astrabar-'), 'no stale custom properties');
      return seen;
    });
    assert.equal(count,44);
    await page.emulateMedia({ reducedMotion:'reduce' });
    await page.reload();
    await page.locator('[data-astra-demo]').fill('Astra');
    await page.waitForFunction(() => CSS.highlights.has('astra-letter-0'));
    assert.equal(await page.locator('[data-astra-sky]').count(),0);
    await page.waitForFunction(() => !CSS.highlights.has('astra-letter-0'));
    assert.deepEqual(errors,[]);
    console.log('PASS: 44 phrases, nested text, layout changes, deletion, reduced motion');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
