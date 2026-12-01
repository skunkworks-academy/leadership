import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Exercise the vendored runtime at representative hosts without network access.
// The caller owns the browser; this helper closes its isolated context.
export async function verifyNavigationRuntime(browser) {
  const runtime = await readFile(new URL('../assets/academy-navigation-v11.js', import.meta.url), 'utf8');
  const context = await browser.newContext();
  const requests = [];
  const errors = [];
  let exerciseFallback = true;
  try {
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      requests.push(url.href);
      if (url.pathname === '/assets/academy-navigation-v11.js') return route.fulfill({ contentType: 'application/javascript', body: runtime });
      if (url.pathname === '/assets/academy-brand-theme.css') return route.fulfill({ contentType: 'text/css', body: '' });
      if (url.pathname === '/assets/skunkworks-ui.js') return route.fulfill({ status: url.search ? 503 : 200, contentType: 'application/javascript', body: url.search ? '' : 'window.__fallbackExecuted = (window.__fallbackExecuted || 0) + 1;' });
      if (url.pathname === '/assets/skunkworks-footer.js') return route.fulfill({ status: 503, contentType: 'application/javascript', body: '' });
      if (route.request().resourceType() !== 'document') {
        errors.push(`Unexpected request: ${url.href}`);
        return route.abort();
      }
      const placeholders = exerciseFallback ? '' : '<script data-skunkworks-ui="canonical"></script><script data-skunkworks-global-footer="canonical"></script>';
      return route.fulfill({ contentType: 'text/html', body: `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'">${placeholders}<script defer src="/assets/academy-navigation-v11.js"></script></head><body><header class="swa-global-nav"><button class="swa-global-nav__toggle">Menu</button><span class="swa-global-nav__brand-text"></span><nav class="swa-global-nav__links"></nav></header><main>Fixture</main></body></html>` });
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('https://leadership.skunkworksacademy.com/fallback/', { waitUntil: 'networkidle' });
    assert.equal(await page.evaluate(() => window.__fallbackExecuted), 1, 'fresh fallback script executes once under self-only CSP');
    for (const filename of ['skunkworks-ui.js', 'skunkworks-footer.js']) {
      const calls = requests.filter(value => new URL(value).pathname === `/assets/${filename}`);
      assert.equal(calls.length, 2, `${filename}: one versioned attempt and one unversioned fallback, even if both fail`);
      assert.ok(new URL(calls[0]).search);
      assert.equal(new URL(calls[1]).search, '');
    }
    assert.ok(requests.every(value => new URL(value).hostname === 'leadership.skunkworksacademy.com'), 'fallback requests stay on the page origin');
    assert.equal(await page.locator('script[data-skunkworks-ui="canonical"]').count(), 1, 'fallback replaces the failed tagged node');

    for (let pass = 0; pass < 2; pass++) {
      await page.evaluate(() => {
        window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
        const duplicate = document.createElement('div');
        duplicate.className = 'site-header';
        document.body.appendChild(duplicate);
      });
      await page.waitForFunction(() => !document.querySelector('.site-header'));
    }
    await page.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false }));
      const duplicate = document.createElement('div');
      duplicate.className = 'site-header';
      document.body.appendChild(duplicate);
    });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await page.locator('.site-header').count(), 1, 'observer disconnects on a final non-persisted pagehide');

    exerciseFallback = false;
    await page.goto('https://www.skunkworksacademy.com/courses/intro/', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('.swa-global-nav__drawer-link[aria-current="page"]').count(), 0, 'a parent route is not the current page');
    assert.ok((await page.locator('.swa-global-nav__drawer-group-summary[data-current]').allTextContents()).includes('Learn'), 'a descendant route retains its active group');
    await page.goto('https://www.skunkworksacademy.com/courses/?search=ignored#fragment', { waitUntil: 'networkidle' });
    const current = await page.locator('.swa-global-nav__drawer-link[aria-current="page"]').evaluateAll(nodes => nodes.map(node => node.href));
    assert.ok(current.length > 0, 'normalised exact path matches across the canonical apex/www aliases');
    assert.ok(current.every(value => new URL(value).pathname.replace(/\/+$/, '') === '/courses'));
    await page.goto('https://leadership.skunkworksacademy.com/courses/', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('.swa-global-nav__drawer-link[aria-current="page"]').count(), 0, 'matching path on another host is not current');
    await page.goto('http://127.0.0.1/courses/', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('.swa-global-nav__drawer-link[aria-current="page"]').count(), 0, 'local Leadership preview is not the Academy apex');
    assert.deepEqual(errors, [], 'no runtime exceptions or unexpected requests');
  } finally {
    await context.close();
  }
}
