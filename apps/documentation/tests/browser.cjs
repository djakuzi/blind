const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const origin = 'https://djakuzi.github.io';
const prefix = '/blind/';
const base = origin + prefix + 'docs/development/';
const artifact = process.env.PREVIEW_DIR;
const errors = [];
let failures = 0;
async function check(name, run) {
  try { await run(); console.log('PASS ' + name); }
  catch (error) { failures++; console.log('FAIL ' + name + ': ' + error.message); }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  await context.route(origin + '/blind/**', async route => {
    const url = new URL(route.request().url());
    let file = path.join(artifact, decodeURIComponent(url.pathname.slice(prefix.length)));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return route.fulfill({ status: 404, body: 'Not found' });
    if (route.request().method() === 'HEAD') return route.fulfill({ status: 200, body: '' });
    await route.fulfill({ path: file });
  });
  await context.route('https://raw.githubusercontent.com/djakuzi/blind/**', async route => {
    const p = new URL(route.request().url()).pathname.split('/').slice(4).join('/');
    const file = path.resolve(p);
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return route.fulfill({status:404});
    await route.fulfill({path:file,contentType:'text/plain',headers:{'access-control-allow-origin':'*'}});
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => { errors.push(String(e)); console.log('PAGE ERROR '+String(e)); });
  const go = async route => { await page.goto(base + route); await page.waitForLoadState('networkidle'); };
  await check('shared section groups and stable routes', async () => {
    await go('');
    for (const [group, routes] of [
      ['applications', ['client/', 'documentation/']],
      ['modules', ['engine/', 'game/']],
      ['development', ['workflow/', 'agents/', 'contributing/']],
      ['other', ['about/', 'changelog/']],
    ]) {
      const links = await page.locator(`section[aria-labelledby="${group}-sections"] a`).evaluateAll(items => items.map(item => item.href));
      assert.deepEqual(links, routes.map(route => base + route));
    }
    await go('client/projectSetup/');
    assert.deepEqual(await page.locator('.blind-sidebar-heading').allTextContents(),
      ['Приложения', 'Игровые модули', 'Разработка', 'Прочее']);
    await page.locator('.blind-sidebar-docs > .menu__list-item-collapsible > a').click();
    await page.waitForURL('**/documentation/');
    // The route can change before Docusaurus finishes rendering the active sidebar item.
    await page.locator('.blind-sidebar-docs > .menu__list-item-collapsible > a[aria-current="page"]').waitFor();
    for (const route of ['documentation/projectSetup/', 'documentation/architecture/', 'documentation/deployment/', 'documentation/interface/', 'engine/architecture/', 'engine/sections/engine-flow/', 'engine/architecture/sections/dependencies/', 'engine/systems/', 'engine/architecture/sections/math/', 'game/architecture/', 'game/sections/game-flow/', 'game/sections/gameplay/']) {
      await go(route);
      await page.locator('.theme-doc-markdown h1').waitFor();
    }
  });
  await check('repository overview pages', async () => {
    await go('about/');
    const logo = page.locator('.blind-readme-logo');
    await logo.waitFor();
    for (const theme of ['light', 'dark']) {
      await page.evaluate(t => { localStorage.setItem('theme', t); document.documentElement.dataset.theme = t; }, theme);
      await page.reload();
      await page.waitForLoadState('networkidle');
      const image = logo.locator('img:visible');
      assert.equal(await image.count(), 1);
      assert.ok(await image.evaluate(el => el.complete && el.naturalWidth > 0));
      assert.match(await image.getAttribute('alt'), theme === 'dark' ? /тёмная/ : /светлая/);
    }
    assert.ok(await page.locator('.blind-overview-cards > li').count() >= 4);
    await go('contributing/');
    assert.equal(await page.locator('.blind-overview-cards > li').count(), 4);
    assert.equal(await page.locator('.theme-doc-markdown > ol > li').count(), 5);
  });
  await check('home and search keyboard', async () => {
    await go('');
    await page.keyboard.press('Control+k');
    await page.locator('dialog[open] input').waitFor();
    await page.locator('dialog input').fill('архитектура');
    await page.waitForFunction(() => document.querySelector('dialog[open] [class*="suggestion_"]')?.textContent?.includes('Архитектура'), null, {timeout: 10000});
    console.log('SEARCH '+(await page.locator('dialog').innerText()).slice(0,800));
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1000);
    assert.notEqual(page.url(),base);
    assert.equal(await page.locator('dialog[open]').count(),0);
  });
  await check('search close and reopen', async () => {
    await go('');
    await page.locator('.blind-search-trigger').click();
    await page.locator('dialog[open] input').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('dialog[open]').waitFor({state:'detached'});
    await page.getByRole('button',{name:'Поиск по документации',exact:true}).first().click();
    await page.locator('dialog[open] input').waitFor();
    await page.keyboard.press('Escape');
  });
  await check('Mermaid both themes', async () => {
    await go('client/architecture/sections/input-flow/');
    for (const theme of ['light','dark']) {
      await page.evaluate(t=>{localStorage.setItem('theme',t);document.documentElement.dataset.theme=t},theme);
      await page.reload();await page.waitForLoadState('networkidle');
      await page.waitForFunction(()=>document.querySelectorAll('.theme-doc-markdown svg[id^="mermaid"]').length>=2 || document.querySelectorAll('.theme-doc-markdown svg[aria-roledescription="flowchart-v2"]').length>=2, null,{timeout:10000});
    }
  });
  await check('reading mode and history', async () => {
    await go('client/architecture/sections/input-flow/');
    await page.locator('.blind-reading-toggle').click();
    assert.equal(await page.locator('.theme-doc-sidebar-container').isVisible(),false);
    assert.equal(await page.locator('.theme-doc-toc-desktop').isVisible(),false);
    await page.reload(); await page.waitForLoadState('networkidle');
    assert.equal(await page.locator('.blind-reading-toggle').getAttribute('aria-pressed'),'true');
    await page.locator('.blind-reading-toggle').click();
    assert.equal(await page.locator('.theme-doc-sidebar-container').isVisible(),true);
    await go('');
    await page.getByRole('heading',{name:'Недавно открытые'}).waitFor();
    assert.ok(await page.locator('a').filter({hasText:'Input'}).count());
    await page.getByRole('button',{name:'Очистить',exact:true}).click();
    assert.equal(await page.getByRole('heading',{name:'Недавно открытые'}).count(),0);
  });
  await check('Markdown copy', async () => {
    await go('client/architecture/sections/input-flow/');
    assert.match(await page.locator('.blind-copy-markdown').getAttribute('href'), /\/blind\/[0-9a-f]{40}\//);
    await page.locator('.blind-copy-markdown').click();
    await page.getByText('Скопировано',{exact:true}).waitFor();
    const clipboard = await page.evaluate(()=>navigator.clipboard.readText());
    assert.ok(clipboard.startsWith('# Input'));
  });
  await check('branch switch retains route and hash', async () => {
    await go('client/architecture/sections/input-flow/#фокус');
    await page.locator('.blind-branch-switch').first().hover();
    await page.locator('.blind-branch-target').filter({hasText:'main'}).first().click();
    await page.waitForURL(origin+'/blind/docs/client/architecture/sections/input-flow/**');
    assert.equal(decodeURIComponent(new URL(page.url()).hash),'#фокус');
  });
  await check('mobile navigation and no horizontal overflow', async () => {
    await page.setViewportSize({width:390,height:844});
    for (const url of ['', 'about/', 'contributing/', 'client/projectSetup/', 'client/architecture/sections/input-flow/']) {
      await go(url);
      const overflow = await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
      assert.equal(overflow,false,url);
    }
    await go('client/projectSetup/');
    await page.locator('.blind-platform-tabs a').filter({hasText:'iOS'}).click();
    await page.waitForURL('**/sections/ios/');
    await page.locator('.blind-platform-tabs a[aria-current="page"]').filter({hasText:'iOS'}).waitFor();
    await page.waitForFunction(() => {
      const nav = document.querySelector('.blind-platform-tabs');
      const active = nav?.querySelector('[aria-current="page"]');
      if (!nav || !active) return false;
      const a = active.getBoundingClientRect(), n = nav.getBoundingClientRect();
      return a.left >= n.left - 2 && a.right <= n.right + 2;
    });
    await page.locator('.blind-search-trigger').click();
    await page.locator('dialog[open] input').waitFor();
    await page.locator('dialog[open] input').fill('архитектура');
    await page.waitForFunction(()=>document.querySelector('dialog[open] [class*="suggestion_"]'),null,{timeout:10000});
    await page.keyboard.press('Escape');
  });
  await check('reading progress fits short and long documents', async () => {
    await page.setViewportSize({width:1440,height:900});
    await go('client/projectSetup/sections/web/');
    await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
    await page.waitForFunction(()=>document.querySelector('.blind-reading-progress')?.style.transform==='scaleX(1)');
    await go('client/architecture/sections/input-flow/');
    await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
    await page.waitForFunction(()=>document.querySelector('.blind-reading-progress')?.style.transform==='scaleX(1)');
  });
  await check('copy code button visible and inside code card', async () => {
    await go('client/projectSetup/sections/web/');
    const card = page.locator('.theme-code-block').first();
    const button = card.locator('button').first();
    await button.waitFor({state:'visible'});
    const box = await card.boundingBox(), btn = await button.boundingBox();
    console.log('CODE BUTTON '+JSON.stringify({box,btn,opacity:await button.evaluate(el=>getComputedStyle(el).opacity)}));
    assert.ok(btn.y>=box.y && btn.y+btn.height<=box.y+box.height);
    await button.click();
    assert.equal((await page.evaluate(()=>navigator.clipboard.readText())).trim(),'npm ci');
  });
  await browser.close();
  console.log('Failures: '+failures+'; JS errors: '+errors.length);
  process.exitCode = failures || errors.length ? 1 : 0;
})().catch(error=>{console.error(error);process.exit(1)});
