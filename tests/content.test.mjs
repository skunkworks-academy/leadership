import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat, readdir, mkdtemp, mkdir, writeFile, copyFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { resolve, dirname, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const read = path => readFile(resolve(root, path), 'utf8');
const data = JSON.parse(await read('content/programmes.json'));
const manifest = JSON.parse(await read('manifest.json'));
const canonicalOrigin = 'https://leadership.skunkworksacademy.com';
const programmes = data.programmes;
const expectedRoutes = ['/', '/enquire/', ...programmes.flatMap(p => [
  `/programmes/${p.slug}/`, ...p.modules.map(m => `/programmes/${p.slug}/${m.slug}/`)
])];
const pageFile = route => route === '/404.html' ? '404.html' : route.slice(1) + 'index.html';
const pages = new Map(await Promise.all([...expectedRoutes, '/404.html'].map(async route => [route, await read(pageFile(route))])));
const attrs = (html, name) => [...html.matchAll(new RegExp(`\\b${name}="([^"]*)"`, 'g'))].map(match => match[1]);
const unescape = value => value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const requiredText = (value, label) => assert.ok(typeof value === 'string' && value.trim().length > 0, `${label} must contain text`);
const unique = (values, label) => assert.equal(new Set(values).size, values.length, `${label} must be unique`);

test('programme and module identities are unique and stable', () => {
  assert.equal(programmes.length, 4, 'this release contains the four flagship previews');
  unique(programmes.map(p => p.id), 'programme IDs');
  unique(programmes.map(p => p.slug), 'programme slugs');
  unique(expectedRoutes, 'generated routes');
  for (const p of programmes) {
    assert.match(p.id, /^SWL-[A-Z0-9]+-\d{3}$/);
    assert.match(p.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.equal(p.modules.length, 3, `${p.id}: independent three-module preview`);
    unique(p.modules.map(m => m.slug), `${p.id} module slugs`);
    requiredText(p.audience, `${p.id} audience`);
    assert.ok(p.prerequisites.length > 0, `${p.id}: prerequisites`);
    assert.match(p.duration, /estimated/i, `${p.id}: duration is an estimate`);
    p.modules.forEach(m => assert.match(m.slug, /^module-\d{2}-[a-z0-9-]+$/));
  }
});

test('every outcome maps to observable evidence and an existing module', () => {
  unique(programmes.flatMap(p => p.outcomes.map(o => o.id)), 'outcome IDs');
  for (const p of programmes) {
    assert.ok(p.outcomes.length > 0, `${p.id}: outcomes`);
    for (const o of p.outcomes) {
      requiredText(o.text, `${o.id}: outcome`);
      requiredText(o.evidence, `${o.id}: evidence`);
      assert.ok(p.modules.some(m => m.slug === o.module), `${o.id}: unknown module ${o.module}`);
    }
    for (const m of p.modules) assert.ok(p.outcomes.some(o => o.module === m.slug), `${p.id}/${m.slug}: no outcome mapping`);
  }
});

test('modules teach, demonstrate, practise and provide formative feedback', () => {
  for (const p of programmes) for (const m of p.modules) {
    const label = `${p.id}/${m.slug}`;
    assert.ok(Number.isInteger(m.minutes) && m.minutes > 0, `${label}: estimated learning time`);
    assert.ok(m.objectives.length > 0 && m.teaching.length > 0, `${label}: objectives and teaching`);
    requiredText(m.prerequisite, `${label}: prerequisite`);
    requiredText(m.example.context, `${label}: worked example`);
    assert.ok(m.example.steps.length > 0, `${label}: worked steps`);
    requiredText(m.example.result, `${label}: expected result`);
    assert.ok(m.model.steps.length > 1, `${label}: meaningful learning model`);
    requiredText(m.model.title, `${label}: visual caption`);
    for (const step of m.model.steps) {
      requiredText(step.label, `${label}: model label`);
      requiredText(step.detail, `${label}: model explanation`);
    }
    for (const field of ['tasks', 'evidence', 'successCriteria']) assert.ok(m.exercise[field].length > 0, `${label}: exercise ${field}`);
    assert.ok(m.pitfalls.length > 0, `${label}: pitfalls`);
    requiredText(m.reflection, `${label}: reflection`);
    assert.ok(m.check.options.length >= 2, `${label}: answer choices`);
    unique(m.check.options, `${label}: answer choices`);
    assert.ok(Number.isInteger(m.check.answer) && m.check.answer >= 0 && m.check.answer < m.check.options.length, `${label}: valid strongest-response index`);
    requiredText(m.check.feedback, `${label}: formative feedback`);
    assert.ok(m.references.length > 0, `${label}: references`);
    for (const ref of m.references) {
      requiredText(ref.label, `${label}: descriptive reference`);
      const url = new URL(ref.url);
      assert.equal(url.protocol, 'https:');
      assert.equal(url.username + url.password, '');
      assert.ok(url.hostname === 'nist.gov' || url.hostname.endsWith('.nist.gov') || ['learn.microsoft.com', 'www.microsoft.com'].includes(url.hostname), `${label}: review unexpected reference source ${url.hostname}`);
    }
  }
});

test('each capstone has a complete 100-point rubric and remediation', () => {
  for (const p of programmes) {
    assert.ok(p.capstone.deliverables.length > 0, `${p.id}: capstone deliverables`);
    assert.equal(p.capstone.rubric.reduce((total, row) => total + row.weight, 0), 100, `${p.id}: rubric total`);
    for (const row of p.capstone.rubric) {
      assert.ok(Number.isInteger(row.weight) && row.weight > 0, `${p.id}: positive rubric weights`);
      requiredText(row.criterion, `${p.id}: rubric criterion`);
      requiredText(row.evidence, `${p.id}: observable scoring evidence`);
    }
    assert.ok(p.capstone.passThreshold > 0 && p.capstone.passThreshold <= 100);
    requiredText(p.capstone.remediation, `${p.id}: remediation`);
  }
});

test('manifest, CNAME and sitemap describe the generated public routes', async () => {
  assert.equal((await read('CNAME')).trim(), new URL(canonicalOrigin).hostname);
  assert.equal(manifest.canonicalOrigin, canonicalOrigin);
  assert.equal(manifest.contentStatus, 'pilot-preview');
  assert.deepEqual(manifest.programmes.map(p => p.id).sort(), programmes.map(p => p.id).sort());
  assert.deepEqual(manifest.routes.map(route => route.path).sort(), [...expectedRoutes].sort());
  for (const p of manifest.programmes) {
    assert.equal(p.status, 'pilot-preview');
    assert.ok(pages.has(p.route));
    for (const m of p.modules) assert.ok(pages.has(m.route));
    assert.equal(new URL(p.enquiryRoute, canonicalOrigin).searchParams.get('programme'), p.id);
  }
  const sitemap = await read('sitemap.xml');
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => unescape(match[1]));
  unique(urls, 'sitemap locations');
  assert.deepEqual(urls.sort(), expectedRoutes.map(route => canonicalOrigin + route).sort());
  assert.ok(!(await read('robots.txt')).includes('Disallow: /\n'), 'public previews remain discoverable');
});

test('every page has one main landmark, one H1, canonical metadata and valid ID references', () => {
  for (const [route, html] of pages) {
    assert.equal((html.match(/<main\b/g) || []).length, 1, `${route}: main landmark`);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, `${route}: H1`);
    assert.match(html, /<html lang="en-ZA"/);
    assert.match(html, /<meta name="description" content="[^"]+"/);
    assert.ok(html.includes(`<link rel="canonical" href="${canonicalOrigin + route}">`), `${route}: canonical`);
    const ids = attrs(html, 'id');
    unique(ids, `${route}: IDs`);
    for (const name of ['aria-labelledby', 'aria-describedby', 'for']) {
      for (const reference of attrs(html, name)) for (const id of reference.split(/\s+/)) assert.ok(ids.includes(id), `${route}: missing ${name} target ${id}`);
    }
    assert.ok(html.includes('connect-src \'none\''), `${route}: no background submission channel`);
    assert.ok(html.includes('form-action \'none\''), `${route}: accidental form submission blocked`);
  }
});

test('all local links, fragments and assets resolve within the generated site', async () => {
  for (const [route, html] of pages) {
    for (const raw of [...attrs(html, 'href'), ...attrs(html, 'src')]) {
      const value = unescape(raw);
      const url = new URL(value, canonicalOrigin + route);
      assert.ok(['https:', 'mailto:'].includes(url.protocol), `${route}: unexpected URL scheme ${value}`);
      if (url.protocol === 'mailto:' || url.origin !== canonicalOrigin) continue;
      let file = resolve(root, '.' + decodeURIComponent(url.pathname));
      assert.ok(file === root || file.startsWith(root + sep), `${route}: escaping path ${value}`);
      const details = await stat(file).catch(() => null);
      assert.ok(details, `${route}: missing destination ${value}`);
      if (details.isDirectory()) file = resolve(file, 'index.html');
      assert.ok((await stat(file)).isFile(), `${route}: missing page ${value}`);
      if (url.hash) {
        const target = await readFile(file, 'utf8');
        assert.ok(attrs(target, 'id').includes(decodeURIComponent(url.hash.slice(1))), `${route}: missing fragment ${value}`);
      }
    }
  }
});

test('the static Explore navigation retains all nine canonical groups and destinations', async () => {
  const navigation = JSON.parse(await read('assets/academy-navigation.json'));
  const expected = ['Learn', 'Teach', 'Publish', 'Practice', 'Certify', 'Work', 'Connect', 'Partner', 'Manage'];
  assert.deepEqual(navigation.map(group => group.label), expected);
  const home = pages.get('/');
  assert.equal((home.match(/<details class="explore-group"/g) || []).length, 9);
  for (const group of navigation) {
    assert.ok(home.includes(`<summary><span>${group.label}</span>`));
    for (const item of group.items) assert.ok(home.includes(`href="${item.url.replaceAll('&', '&amp;')}"`), `${group.label}: missing ${item.label}`);
  }
});

test('original assets match the reviewed provenance manifest', async () => {
  const provenance = JSON.parse(await read('docs/brand-assets.json'));
  for (const asset of provenance.assets) {
    const bytes = await readFile(resolve(root, asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.vendored_sha256, `${asset.path}: changed after review`);
  }
});

test('public content contains no third-party PDF bundles or recognised credential formats', async () => {
  const excluded = new Set(['.git', 'node_modules', 'test-results', 'tests']);
  async function walk(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    const result = [];
    for (const entry of entries) {
      if (excluded.has(entry.name)) continue;
      const path = resolve(directory, entry.name);
      if (entry.isSymbolicLink()) assert.fail(`Public source must not contain a symlink: ${path}`);
      if (entry.isDirectory()) result.push(...await walk(path));
      else result.push(path);
    }
    return result;
  }
  const files = await walk(root);
  const secret = /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{60,}\b|AccountKey=[A-Za-z0-9+/]{60,}={0,2}/;
  for (const path of files) {
    assert.ok(!/\.(pdf|pfx|p12|pem|key)$/i.test(path), `Unexpected restricted or third-party bundle: ${path}`);
    if (['.html', '.json', '.js', '.mjs', '.md', '.yml', '.yaml', '.txt'].includes(extname(path))) {
      assert.ok(!secret.test(await readFile(path, 'utf8')), `Recognised credential format in ${path}`);
    }
  }
  for (const [route, html] of pages) {
    if (route.includes('/module-')) assert.match(html, /formative practice question, not a graded or recorded assessment/);
  }
});

test('withdrawn generated routes fail freshness checks and are pruned without deleting manual pages', async t => {
  const fixture = await mkdtemp(resolve(tmpdir(), 'leadership-build-'));
  t.after(() => rm(fixture, { recursive: true, force: true }));
  for (const path of ['scripts/build.mjs', 'content/programmes.json', 'assets/academy-navigation.json']) {
    await mkdir(dirname(resolve(fixture, path)), { recursive: true });
    await copyFile(resolve(root, path), resolve(fixture, path));
  }
  const run = (...args) => execFileSync(process.execPath, ['scripts/build.mjs', ...args], { cwd: fixture, encoding: 'utf8', stdio: 'pipe' });
  run();
  const removed = programmes.at(-1);
  const manual = resolve(fixture, `programmes/${removed.slug}/editorial-note.html`);
  const manualContent = '<!doctype html>\n<html lang="en"><title>Manual editorial note</title><p>Keep this independently authored page.</p><textarea aria-label="Example generated marker"><!-- Generated by scripts/build.mjs. Edit source content or templates, then rebuild. --></textarea></html>';
  await writeFile(manual, manualContent);
  await writeFile(resolve(fixture, 'content/programmes.json'), JSON.stringify({ ...data, programmes: programmes.slice(0, -1) }));
  assert.throws(() => run('--check'), error => error.status === 1 && String(error.stderr).includes('Obsolete generated route remains:'), 'check mode detects withdrawn outputs');
  assert.ok((await stat(resolve(fixture, `programmes/${removed.slug}/index.html`))).isFile(), 'check mode does not delete files');
  run();
  for (const route of [`/programmes/${removed.slug}/`, ...removed.modules.map(m => `/programmes/${removed.slug}/${m.slug}/`)]) {
    assert.equal(await stat(resolve(fixture, pageFile(route))).catch(error => error.code === 'ENOENT' ? null : Promise.reject(error)), null, `${route}: removed generated route`);
  }
  assert.equal(await readFile(manual, 'utf8'), manualContent, 'manual HTML remains byte-for-byte intact');
  const home = await readFile(resolve(fixture, 'index.html'), 'utf8');
  assert.equal((home.match(/data-programme-card/g) || []).length, programmes.length - 1, 'withdrawn programme card is absent');
  assert.ok(home.includes(`<strong>${String(programmes.length - 1).padStart(2, '0')}</strong><span>focused programmes</span>`), 'visible programme total follows the remaining content');
  assert.ok(home.includes('Try another topic or view all programmes.'), 'empty state does not promise a fixed programme count');
  assert.match(run('--check'), /Verified/);
});
