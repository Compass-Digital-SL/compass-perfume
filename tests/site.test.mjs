import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const html = read('index.html');
const js = read('script.js');
const css = read('style.css');

test('head carries title, description, canonical and social tags', () => {
  assert.match(html, /<title>[^<]*AFTERNOTE[^<]*<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]{60,}">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/compass-perfume\.vercel\.app\/">/);
  for (const p of ['og:title', 'og:description', 'og:image', 'og:url']) assert.ok(html.includes(`property="${p}"`), p);
  assert.match(html, /<html lang="en">/);
});

test('JSON-LD parses and names the concept honestly', () => {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(m, 'JSON-LD block');
  const data = JSON.parse(m[1]);
  const text = JSON.stringify(data);
  assert.match(text, /fictional/);
  assert.match(text, /Compass Digital/);
});

test('every local file the page points to exists', () => {
  const refs = [...html.matchAll(/(?:src|href)="(?!https?:|mailto:|tel:|#|\/\/)([^"?#]+)/g)].map((m) => m[1]);
  const fromCss = [...css.matchAll(/url\(["']?(?!data:|https?:)([^"')?#]+)/g)].map((m) => m[1]);
  for (const r of [...refs, ...fromCss]) assert.ok(existsSync(join(root, r)), `missing ${r}`);
  const map = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  assert.ok(existsSync(join(root, map.imports.three)), 'three bundle');
  for (const f of ['robots.txt', 'sitemap.xml', 'assets/og.jpg', 'CREDITS.md', 'DESIGN.md', 'README.md', 'PROJECT-HANDOVER.md']) assert.ok(existsSync(join(root, f)), f);
});

test('in-page links land on real sections', () => {
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), `#${id}`);
});

test('contacts are Compass Digital and match CONFIG', () => {
  const cfg = (k) => js.match(new RegExp(`${k}: '([^']+)'`))[1];
  assert.equal(cfg('whatsapp'), '94763651998');
  assert.equal(cfg('email'), 'info@compassdigital.space');
  assert.ok(html.includes(`href="https://wa.me/${cfg('whatsapp')}"`));
  assert.ok(html.includes(`href="mailto:${cfg('email')}"`));
  assert.ok(html.includes('href="tel:+94763651998"'));
  assert.ok(html.includes(cfg('address')));
});

test('no social links, no payment or checkout', () => {
  assert.doesNotMatch(html, /facebook\.com|instagram\.com|tiktok\.com|twitter\.com|x\.com\/|linkedin\.com|youtube\.com/i);
  assert.doesNotMatch(html + js, /checkout|stripe|paypal|add to cart|buy now/i);
});

test('images are described and sized, photos are credited', () => {
  const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  assert.ok(imgs.length >= 10, 'enough photos');
  for (const tag of imgs) {
    assert.match(tag, /\salt="[^"]*"/, tag);
    assert.match(tag, /\swidth="\d+"/, tag);
    assert.match(tag, /\sheight="\d+"/, tag);
  }
  const credits = read('CREDITS.md');
  const ids = new Set([...(html + js).matchAll(/photo-\d+-[0-9a-f]+/g)].map((m) => m[0]));
  for (const id of ids) assert.ok(credits.includes(id), `credit for ${id}`);
});

test('the page keeps its own fonts', () => {
  const fams = new Set([...css.matchAll(/font-family:\s*"([^"]+)"/g)].map((m) => m[1]));
  assert.deepEqual([...fams].sort(), ['DM Sans', 'Syne']);
});

test('the 3D starts last, after every top-level const', () => {
  const lines = js.trimEnd().split('\n');
  assert.equal(lines.at(-1).trim(), 'boot();');
  const lastConst = lines.reduce((n, l, i) => (/^const\s/.test(l) ? i : n), -1);
  const bootAt = lines.lastIndexOf('boot();');
  assert.ok(lastConst < bootAt, 'boot() comes after the last const');
});

test('sample content is labelled as sample', () => {
  assert.match(html, /data-sample/);
  assert.match(html, /[Ss]ample/);
  assert.match(html, /not a real/);
});

test('quiz deck, form and pyramid nav are wired', () => {
  for (const sel of ['data-deck', 'data-like', 'data-skip', 'data-undo', 'data-form', 'data-send="whatsapp"', 'data-send="email"', 'aria-controls="pyr-map"', 'data-wear']) {
    assert.ok(html.includes(sel), sel);
  }
  assert.equal([...html.matchAll(/class="note-card"/g)].length, 10);
  assert.match(js, /wa\.me\/\$\{CONFIG\.whatsapp\}/);
  assert.match(js, /mailto:\$\{CONFIG\.email\}/);
});
