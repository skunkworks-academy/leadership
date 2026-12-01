import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { verifyNavigationRuntime } from './navigation.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const require = createRequire(import.meta.url);
const output = resolve(root, 'test-results');
const suppliedBase = process.env.TEST_BASE_URL;
const base = suppliedBase || 'http://127.0.0.1:4183';
const ownServer = !suppliedBase;
const data = JSON.parse(await readFile(resolve(root, 'content/programmes.json'), 'utf8'));
const programmes = data.programmes;
const labels = ['Learn', 'Teach', 'Publish', 'Practice', 'Certify', 'Work', 'Connect', 'Partner', 'Manage'];
const results = [];
const accessibility = [];
await mkdir(output, { recursive: true });
let server;
let browser;

async function ready() {
  for (let attempt = 0; attempt < 80; attempt++) {
    if (server?.exitCode !== null && server?.exitCode !== undefined) throw new Error('Preview server exited before starting');
    try {
      const response = await fetch(base);
      if (response.ok && (await response.text()).includes('Skunkworks Academy')) return;
    } catch { /* Server may still be starting. */ }
    await new Promise(resolve => setTimeout(resolve, 125));
  }
  throw new Error(`Preview did not become available: ${base}`);
}

async function check(name, fn) {
  const start = Date.now();
  try {
    await fn();
    results.push({ name, status: 'passed', milliseconds: Date.now() - start });
    console.log(`PASS ${name}`);
  } catch (error) {
    results.push({ name, status: 'failed', milliseconds: Date.now() - start, error: error.stack || String(error) });
    console.error(`FAIL ${name}: ${error.message}`);
  }
}

async function usePage(options, fn) {
  const { explicitTheme, ...contextOptions } = options;
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, ...contextOptions });
  const failures = [];
  if (contextOptions.javaScriptEnabled !== false) {
    await context.addInitScript({ path: require.resolve('axe-core/axe.min.js') });
    if (explicitTheme) await context.addInitScript(theme => localStorage.setItem('swa-theme', theme), explicitTheme);
  }
  await context.route('**/*', async route => {
    const url = route.request().url();
    if (url.startsWith(base + '/') || url.startsWith('data:') || url.startsWith('about:')) return route.continue();
    failures.push(`Unexpected external request: ${url}`);
    await route.abort();
  });
  const page = await context.newPage();
  page.on('pageerror', error => failures.push(`Page error: ${error.message}`));
  page.on('console', message => { if (message.type() === 'error') failures.push(`Console: ${message.text()}`); });
  page.on('requestfailed', request => {
    if (request.failure()?.errorText !== 'net::ERR_ABORTED') failures.push(`Request failed: ${request.url()} (${request.failure()?.errorText})`);
  });
  page.on('response', response => { if (response.status() >= 400) failures.push(`HTTP ${response.status()}: ${response.url()}`); });
  page.setDefaultTimeout(10000);
  try {
    await fn(page, context);
    assert.deepEqual(failures, [], 'No console errors, failing assets or background external requests');
  } finally {
    await context.close();
  }
}

async function goto(page, path = '/') {
  const response = await page.goto(base + path, { waitUntil: 'load' });
  assert.equal(response.status(), 200, `${path}: successful direct navigation`);
  await page.locator('main').waitFor({ state: 'visible' });
  if (await page.evaluate(() => Boolean(window.SkunkworksAcademy))) {
    await page.locator('.swa-global-nav').waitFor({ state: 'visible' });
    await page.locator('.swa-global-footer').waitFor({ state: 'visible' });
  }
}

async function shell(page) {
  assert.equal(await page.locator('.swa-global-nav').count(), 1, 'one shared header');
  assert.equal(await page.locator('.swa-global-footer').count(), 1, 'one shared footer');
  assert.equal(await page.locator('main').count(), 1);
  assert.equal(await page.locator('h1').count(), 1);
  assert.equal(await page.locator('.swa-global-nav__brand-text').textContent(), 'Leadership');
  assert.equal(await page.getByRole('link', { name: 'Sign in to the Skunkworks Academy learner portal', exact: true }).getAttribute('href'), 'https://portal.skunkworksacademy.com/');
  const imageStates = await page.locator('.swa-global-nav img').evaluateAll(images => images.map(image => ({ complete: image.complete, width: image.naturalWidth, src: image.currentSrc })));
  assert.ok(imageStates.every(image => image.complete && image.width > 0), JSON.stringify(imageStates));
}

async function noOverflow(page) {
  const dimensions = await page.evaluate(() => ({ width: innerWidth, content: document.documentElement.scrollWidth }));
  assert.ok(dimensions.content <= dimensions.width + 1, `Horizontal page overflow: ${JSON.stringify(dimensions)}`);
}

async function axe(page, name) {
  const result = await page.evaluate(async () => window.axe.run(document, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }
  }));
  accessibility.push({ name, url: page.url(), violations: result.violations, incomplete: result.incomplete, passes: result.passes.length });
  assert.deepEqual(result.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(node => ({ target: node.target, summary: node.failureSummary })) })), [], `${name}: automated WCAG A/AA violations`);
}

try {
  if (ownServer) {
    server = spawn(process.execPath, ['scripts/serve.mjs'], { cwd: root, env: { ...process.env, PORT: '4183' }, stdio: ['ignore', 'pipe', 'pipe'] });
    server.stderr.on('data', data => process.stderr.write(data));
  }
  await ready();
  browser = await chromium.launch({
    headless: true,
    args: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? ['--no-sandbox', '--disable-dev-shm-usage'] : [],
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {})
  });

  await check('navigation runtime fallback, exact current page and cache lifecycle', () => verifyNavigationRuntime(browser));

  for (const width of [320, 390, 768, 1440]) for (const theme of ['light', 'dark']) {
    const explicit = (width === 390 || width === 1440);
    await check(`home ${width}px ${theme} (${explicit ? 'explicit' : 'system'})`, async () => {
      await usePage({ viewport: { width, height: 900 }, colorScheme: explicit ? (theme === 'light' ? 'dark' : 'light') : theme, explicitTheme: explicit ? theme : undefined }, async page => {
        await goto(page);
        await shell(page);
        await noOverflow(page);
        assert.equal(await page.locator('[data-programme-card]:visible').count(), programmes.length);
        const state = await page.evaluate(() => ({ explicit: document.documentElement.getAttribute('data-theme'), saved: localStorage.getItem('swa-theme'), header: getComputedStyle(document.querySelector('.swa-global-nav')).backgroundColor, footer: getComputedStyle(document.querySelector('.swa-global-footer')).backgroundColor, footerText: getComputedStyle(document.querySelector('.swa-global-footer')).color }));
        assert.equal(state.explicit, explicit ? theme : null);
        assert.equal(state.saved, explicit ? theme : null);
        assert.equal(state.header, theme === 'dark' ? 'rgb(17, 17, 17)' : 'rgb(255, 255, 255)');
        assert.equal(state.footer, theme === 'dark' ? 'rgb(0, 0, 0)' : 'rgb(255, 255, 255)');
        assert.equal(state.footerText, theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)');
        await page.screenshot({ path: resolve(output, `home-${width}-${theme}.png`), fullPage: true });
        if (width === 1440 && theme === 'light') await page.screenshot({ path: resolve(output, 'home-desktop-hero.png') });
        if (width === 390 || width === 1440) await axe(page, `home-${width}-${theme}`);
      });
    });
  }

  await check('theme changes follow the OS until explicitly overridden', async () => {
    await usePage({ colorScheme: 'light' }, async page => {
      await goto(page);
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.swa-global-nav')).backgroundColor === 'rgb(17, 17, 17)');
      assert.equal(await page.evaluate(() => localStorage.getItem('swa-theme')), null);
      await page.locator('.swa-global-nav__theme').click();
      assert.equal(await page.evaluate(() => localStorage.getItem('swa-theme')), 'light');
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
      await page.reload({ waitUntil: 'load' });
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
      await page.locator('.swa-global-footer__theme summary').click();
      await page.getByRole('button', { name: 'Use system setting', exact: true }).click();
      assert.equal(await page.locator('html').getAttribute('data-theme'), null);
      assert.equal(await page.locator('.swa-global-nav__theme').getAttribute('aria-pressed'), 'true');
    });
  });

  await check('skip link is clipped until keyboard focus and reaches the main content', async () => {
    await usePage({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' }, async page => {
      await goto(page);
      const skip = page.locator('body > .swa-skip-link');
      assert.equal(await skip.evaluate(node => getComputedStyle(node).clipPath), 'inset(50%)');
      await page.keyboard.press('Tab');
      assert.equal(await skip.evaluate(node => node === document.activeElement), true);
      const focused = await skip.evaluate(node => ({ clip: getComputedStyle(node).clipPath, top: node.getBoundingClientRect().top }));
      assert.equal(focused.clip, 'none');
      assert.ok(focused.top >= 0 && focused.top < 80);
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('#main-content').evaluate(node => node === document.activeElement), true);
      assert.equal(await skip.evaluate(node => getComputedStyle(node).clipPath), 'inset(50%)');
    });
  });

  await check('nine static Explore disclosures work with the keyboard', async () => {
    await usePage({ viewport: { width: 390, height: 844 } }, async page => {
      await goto(page);
      assert.deepEqual(await page.locator('.explore-group > summary > span:first-child').allTextContents(), labels);
      for (const group of await page.locator('.explore-group').all()) {
        const summary = group.locator('summary');
        await summary.focus();
        await page.keyboard.press('Enter');
        assert.equal(await group.evaluate(node => node.open), true);
        assert.ok(await group.locator('a').first().isVisible());
        await page.keyboard.press('Space');
        assert.equal(await group.evaluate(node => node.open), false);
      }
      await page.locator('.explore-group').first().locator('summary').click();
      await axe(page, 'explore-disclosure-mobile-light');
      await noOverflow(page);
    });
  });

  await check('shared modal drawer scrolls, closes with Escape and returns focus', async () => {
    await usePage({ viewport: { width: 320, height: 640 }, colorScheme: 'dark' }, async page => {
      await goto(page);
      const toggle = page.getByRole('button', { name: 'Open Academy menu', exact: true });
      await toggle.click();
      const dialog = page.locator('.swa-global-nav__drawer-dialog');
      assert.ok(await dialog.isVisible());
      assert.deepEqual(await dialog.locator('.swa-global-nav__drawer-group > summary').allTextContents(), labels);
      await dialog.locator('.swa-global-nav__drawer-group').last().locator('summary').focus();
      await page.keyboard.press('Enter');
      assert.ok(await dialog.locator('.swa-global-nav__drawer-group').last().locator('a').last().isVisible());
      await page.screenshot({ path: resolve(output, 'academy-drawer-mobile-dark.png') });
      await axe(page, 'academy-drawer-mobile-dark');
      await page.keyboard.press('Escape');
      assert.equal(await dialog.isVisible(), false);
      assert.equal(await page.locator('.swa-global-nav__toggle').evaluate(node => node === document.activeElement), true);
    });
  });

  await check('navigation retains the Leadership host scope and survives a persisted pagehide', async () => {
    await usePage({ colorScheme: 'light' }, async page => {
      await goto(page);
      await page.evaluate(() => {
        history.pushState({}, '', '/courses/leadership-child/');
        window.dispatchEvent(new PopStateEvent('popstate'));
      });
      assert.equal(await page.locator('.swa-global-nav__drawer-link[aria-current="page"]').count(), 0, 'other Academy hosts are not labelled as the current page');
      assert.equal(await page.locator('.swa-global-nav__drawer-group-summary[data-current]').count(), 0, 'an apex-only destination does not activate on the Leadership host');
      await page.evaluate(() => {
        history.pushState({}, '', '/courses/');
        window.dispatchEvent(new PopStateEvent('popstate'));
      });
      assert.equal(await page.locator('.swa-global-nav__drawer-link[aria-current="page"]').count(), 0, 'matching paths on a different host are not the current page');
      await page.evaluate(() => {
        history.replaceState({}, '', '/');
        window.dispatchEvent(new PopStateEvent('popstate'));
        window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
        document.querySelector('.swa-global-nav__brand-text').textContent = 'Temporary restored-page label';
      });
      await page.waitForFunction(() => document.querySelector('.swa-global-nav__brand-text')?.textContent === 'Leadership');
      assert.equal(await page.locator('.swa-global-nav').count(), 1, 'restored page retains one canonical header');
    });
  });

  await check('programme search, focus-area filtering, empty state and reset', async () => {
    await usePage({}, async page => {
      await goto(page);
      await page.getByLabel('Find a programme', { exact: true }).fill(programmes[0].title);
      assert.equal(await page.locator('[data-programme-card]:visible').count(), 1);
      assert.ok((await page.locator('[data-programme-card]:visible').textContent()).includes(programmes[0].title));
      await page.getByLabel('Find a programme', { exact: true }).fill('');
      await page.getByLabel('Focus area', { exact: true }).selectOption(programmes[1].category);
      assert.equal(await page.locator('[data-programme-card]:visible').count(), programmes.filter(p => p.category === programmes[1].category).length);
      await page.getByLabel('Find a programme', { exact: true }).fill('unmatched fictional search phrase');
      assert.equal(await page.locator('[data-programme-card]:visible').count(), 0);
      assert.ok(await page.getByRole('heading', { name: 'No programmes match yet' }).isVisible());
      assert.match(await page.locator('#programme-count').textContent(), /^0 programmes shown$/);
      await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
      assert.equal(await page.locator('[data-programme-card]:visible').count(), programmes.length);
      assert.equal(await page.locator('#programme-search').evaluate(node => node === document.activeElement), true);
    });
  });

  await check('programme and nested module routes open directly with working lesson navigation', async () => {
    await usePage({ viewport: { width: 768, height: 1024 }, colorScheme: 'light' }, async page => {
      for (const p of programmes) {
        await goto(page, `/programmes/${p.slug}/`);
        assert.equal(await page.locator('h1').textContent(), p.title);
        await noOverflow(page);
        for (const [index, m] of p.modules.entries()) {
          const path = `/programmes/${p.slug}/${m.slug}/`;
          await goto(page, path);
          assert.equal(await page.locator('h1').textContent(), m.title);
          await shell(page);
          await noOverflow(page);
          const current = page.locator('nav[aria-label="Programme modules"] a[aria-current="page"]');
          assert.equal(await current.count(), 1);
          assert.equal(await current.getAttribute('href'), path);
          const next = page.locator('nav[aria-label="Lesson navigation"] a').last();
          const expected = index + 1 < p.modules.length ? `/programmes/${p.slug}/${p.modules[index + 1].slug}/` : `/programmes/${p.slug}/#capstone`;
          assert.equal(await next.getAttribute('href'), expected);
        }
      }
      const p = programmes[0];
      await goto(page, `/programmes/${p.slug}/${p.modules[1].slug}/`);
      await page.getByRole('link', { name: 'Previous module', exact: true }).click();
      await page.waitForURL(base + `/programmes/${p.slug}/${p.modules[0].slug}/`);
      await page.getByRole('link', { name: 'Next module', exact: true }).click();
      await page.waitForURL(base + `/programmes/${p.slug}/${p.modules[1].slug}/`);
      await page.getByRole('link', { name: 'Return to programme', exact: true }).click();
      await page.waitForURL(base + `/programmes/${p.slug}/`);
      await axe(page, 'programme-tablet-light');
      await page.screenshot({ path: resolve(output, 'programme-tablet-light.png'), fullPage: true });
    });
  });

  await check('formative practice handles no answer, reconsideration and strongest response', async () => {
    await usePage({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' }, async page => {
      const p = programmes[0], m = p.modules[0];
      await goto(page, `/programmes/${p.slug}/${m.slug}/`);
      await page.getByRole('button', { name: 'Check answer', exact: true }).click();
      assert.match(await page.locator('[data-check-feedback]').textContent(), /Choose an answer/);
      await page.locator(`[data-knowledge-check] input[value="${(m.check.answer + 1) % m.check.options.length}"]`).check();
      await page.getByRole('button', { name: 'Check answer', exact: true }).click();
      assert.match(await page.locator('[data-check-feedback]').textContent(), /Reconsider this response/);
      await page.locator(`[data-knowledge-check] input[value="${m.check.answer}"]`).check();
      await page.getByRole('button', { name: 'Check answer', exact: true }).click();
      assert.match(await page.locator('[data-check-feedback]').textContent(), /strongest response/);
      assert.match(await page.locator('[data-check-feedback]').textContent(), /not a recorded assessment/);
      await page.locator(`[data-knowledge-check] input[value="${(m.check.answer + 1) % m.check.options.length}"]`).check();
      assert.equal(await page.locator('[data-check-feedback]').textContent(), '', 'changing the answer clears stale feedback');
      assert.equal(await page.locator('[data-check-feedback]').evaluate(node => node.classList.contains('is-correct')), false);
      assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), []);
      await noOverflow(page);
      await axe(page, 'module-mobile-dark');
      assert.equal(await page.locator('body > .swa-skip-link').evaluate(node => getComputedStyle(node).clipPath), 'inset(50%)');
      await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }));
      await page.screenshot({ path: resolve(output, 'module-mobile-dark.png'), fullPage: true });
    });
  });

  await check('enquiry validation, safe prefill and review-only draft preserve user control', async () => {
    await usePage({ viewport: { width: 390, height: 844 }, colorScheme: 'light' }, async page => {
      await goto(page, '/enquire/?programme=UNRECOGNISED');
      assert.equal(await page.locator('#programme').inputValue(), '');
      await goto(page, `/enquire/?programme=${programmes[0].id}`);
      assert.equal(await page.locator('#programme').inputValue(), programmes[0].id);
      await page.getByRole('button', { name: 'Prepare email draft', exact: false }).click();
      assert.ok(await page.locator('#form-errors').isVisible());
      assert.equal(await page.locator('#form-errors').evaluate(node => node === document.activeElement), true);
      assert.equal(await page.locator('#enquiry-draft').isVisible(), false);
      await page.getByLabel('Full name *', { exact: true }).fill('Jordan Example');
      await page.getByLabel('Work email *', { exact: true }).fill('not-an-email');
      await page.getByLabel('Organisation *', { exact: true }).fill('Fictional Test Organisation');
      await page.getByLabel('Group size *', { exact: true }).selectOption({ label: '2–10 people' });
      await page.getByLabel('Preferred delivery *', { exact: true }).selectOption({ label: 'Virtual facilitated cohort' });
      await page.getByRole('button', { name: 'Prepare email draft', exact: false }).click();
      assert.equal(await page.locator('#work-email').getAttribute('aria-invalid'), 'true');
      assert.equal(await page.locator('#full-name').inputValue(), 'Jordan Example');
      await page.getByLabel('Work email *', { exact: true }).fill('jordan@example.test');
      const text = '<img src=x onerror="window.__enquiryExecuted=true"> Review & improve decisions.\nBcc: someone@example.test';
      await page.getByLabel('Business objective', { exact: true }).fill(text);
      const before = await page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }));
      await page.getByRole('button', { name: 'Prepare email draft', exact: false }).click();
      assert.ok(await page.locator('#enquiry-draft').isVisible());
      assert.match(await page.locator('#enquiry-status').textContent(), /Nothing has been sent/);
      const draft = await page.locator('#draft-text').inputValue();
      assert.ok(draft.includes(text), 'untrusted text remains literal in the draft');
      assert.equal(await page.locator('#enquiry-draft img').count(), 0);
      assert.equal(await page.evaluate(() => window.__enquiryExecuted), undefined);
      const target = new URL(await page.locator('#open-email').getAttribute('href'));
      assert.equal(target.protocol, 'mailto:');
      assert.equal(target.pathname, 'training@skunkworks.africa');
      assert.equal(target.searchParams.get('body'), draft);
      assert.equal(target.searchParams.has('bcc'), false, 'body content cannot add an email header');
      assert.deepEqual(await page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } })), before, 'enquiry data is not persisted');
      await axe(page, 'enquiry-draft-mobile-light');
      assert.equal(await page.locator('body > .swa-skip-link').evaluate(node => getComputedStyle(node).clipPath), 'inset(50%)');
      await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }));
      await page.screenshot({ path: resolve(output, 'enquiry-draft-mobile-light.png'), fullPage: true });
      await page.getByLabel('Organisation *', { exact: true }).fill('Changed fictional organisation');
      assert.equal(await page.locator('#enquiry-draft').isVisible(), false, 'edits invalidate the old draft');
      assert.equal(await page.locator('#open-email').getAttribute('href'), null);
      assert.equal(await page.locator('#goals').inputValue(), text, 'form values retained');
      await noOverflow(page);
      // Deliberately do not activate the mailto link or send an enquiry.
    });
  });

  await check('public learning and native disclosures remain usable without JavaScript', async () => {
    await usePage({ javaScriptEnabled: false, viewport: { width: 320, height: 800 }, colorScheme: 'light' }, async page => {
      await goto(page);
      assert.ok(await page.locator('.fallback-header').isVisible());
      assert.equal(await page.locator('[data-programme-card]:visible').count(), programmes.length);
      const group = page.locator('.explore-group').first();
      await group.locator('summary').click();
      assert.ok(await group.locator('a').first().isVisible());
      await noOverflow(page);
      const p = programmes[0], m = p.modules[0];
      await goto(page, `/programmes/${p.slug}/${m.slug}/`);
      assert.equal(await page.locator('h1').textContent(), m.title);
      await page.locator('.knowledge-check noscript details summary').click();
      assert.ok(await page.getByText(`Strongest response: ${m.check.options[m.check.answer]}`, { exact: true }).isVisible());
      await page.getByRole('link', { name: 'Return to programme', exact: true }).click();
      await page.waitForURL(base + `/programmes/${p.slug}/`);
      await goto(page, '/enquire/');
      assert.equal(await page.locator('#enquiry-form').isVisible(), false);
      assert.ok(await page.locator('noscript a[href="mailto:training@skunkworks.africa"]').isVisible());
    });
  });

  await check('print guides remain readable in explicit and system dark themes', async () => {
    const programme = programmes[0];
    const paths = ['/', `/programmes/${programme.slug}/`, `/programmes/${programme.slug}/${programme.modules[0].slug}/`];
    for (const explicitTheme of ['dark', undefined]) {
      await usePage({ colorScheme: explicitTheme ? 'light' : 'dark', explicitTheme }, async page => {
        for (const path of paths) {
          await page.emulateMedia({ media: 'screen' });
          await goto(page, path);
          const screenBackground = await page.locator('main').evaluate(node => getComputedStyle(node).backgroundColor);
          assert.ok(screenBackground.match(/[\d.]+/g).slice(0, 3).every(channel => Number(channel) < 64), `${path}: start with a dark screen theme (${screenBackground})`);
          await page.emulateMedia({ media: 'print' });
          assert.equal(await page.locator('main .enhanced-only:visible, main .actions:visible, main .programme-tools:visible, main .closing-cta:visible').count(), 0, 'interactive web controls are omitted from paper guides');
          const print = await page.evaluate(() => {
            const rgb = colour => colour.match(/[\d.]+/g).map(Number);
            const luminance = colour => rgb(colour).slice(0, 3).map(value => {
              const channel = value / 255;
              return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
            }).reduce((sum, channel, index) => sum + channel * [.2126, .7152, .0722][index], 0);
            const failures = [];
            let checked = 0;
            for (const node of document.querySelectorAll('main h1,main h2,main h3,main h4,main p,main a,main .eyebrow,main .model-index,main strong,main th,main td')) {
              if (!node.getClientRects().length || getComputedStyle(node).visibility !== 'visible' || !node.textContent.trim()) continue;
              let ancestor = node, background = 'rgb(255, 255, 255)';
              while (ancestor) {
                const value = getComputedStyle(ancestor).backgroundColor;
                if ((rgb(value)[3] ?? 1) > 0) { background = value; break; }
                ancestor = ancestor.parentElement;
              }
              const foreground = getComputedStyle(node).color;
              const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
              const contrast = (values[0] + .05) / (values[1] + .05);
              checked++;
              if (contrast < 4.5) failures.push({ text: node.textContent.trim().slice(0, 70), foreground, background, contrast });
            }
            return { checked, failures, body: getComputedStyle(document.body).backgroundColor, main: getComputedStyle(document.querySelector('main')).backgroundColor };
          });
          assert.equal(print.body, 'rgb(255, 255, 255)', `${path}: white print canvas`);
          assert.equal(print.main, 'rgb(255, 255, 255)', `${path}: white main print background`);
          assert.ok(print.checked > 15, `${path}: substantive printed content checked`);
          assert.deepEqual(print.failures, [], `${path}: readable print text with background graphics`);
          if (explicitTheme && path === `/programmes/${programme.slug}/`) await page.pdf({ path: resolve(output, 'programme-guide-dark-print.pdf'), format: 'A4', printBackground: true });
        }
      });
    }
  });

  await check('200% text resizing retains page reflow and visible focus', async () => {
    await usePage({ viewport: { width: 768, height: 1024 }, colorScheme: 'light' }, async page => {
      await goto(page);
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await noOverflow(page);
      const summary = page.locator('.explore-group summary').last();
      await summary.focus();
      assert.equal(await summary.evaluate(node => node === document.activeElement), true);
      const focus = await summary.evaluate(node => ({ outline: getComputedStyle(node).outlineStyle, width: getComputedStyle(node).outlineWidth }));
      assert.notEqual(focus.outline, 'none');
      assert.notEqual(focus.width, '0px');
      await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }));
      await page.screenshot({ path: resolve(output, 'text-resize-200-percent.png'), fullPage: true });
    });
  });
} catch (error) {
  results.push({ name: 'browser setup', status: 'failed', error: error.stack || String(error) });
  console.error(error.stack || error);
} finally {
  await browser?.close();
  if (server) server.kill('SIGTERM');
  await writeFile(resolve(output, 'browser-report.json'), JSON.stringify({ generatedAt: new Date().toISOString(), base, browser: 'Chromium', browserVersion: browser?.version(), executableOverride: Boolean(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH), results }, null, 2) + '\n');
  await writeFile(resolve(output, 'accessibility-report.json'), JSON.stringify(accessibility, null, 2) + '\n');
  const failed = results.filter(result => result.status === 'failed');
  console.log(`${results.length - failed.length}/${results.length} browser checks passed. ${accessibility.length} accessibility scans recorded.`);
  if (failed.length) process.exitCode = 1;
}
