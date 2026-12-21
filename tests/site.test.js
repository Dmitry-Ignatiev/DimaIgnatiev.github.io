const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');

const html = fs.readFileSync('index.html', 'utf8');

test('every image has an alt attribute', () => {
  for (const img of html.match(/<img\b[^>]*>/gi) || []) {
    assert.match(img, /\balt=/i, `Missing alt: ${img}`);
  }
});

test('every local file linked from the page exists', () => {
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/gi)) {
    if (/^(https?:|\/\/|#|mailto:|tel:|data:|javascript:)/i.test(url)) continue;
    const path = decodeURIComponent(url.split(/[?#]/)[0]).replace(/^\//, '');
    assert.ok(fs.existsSync(path || '.'), `Missing file: ${url}`);
  }
});
test('page has images and links to check', () => {
  assert.ok(/<img\b/i.test(html), 'No <img> tags found');
  assert.ok(/(?:src|href)="/i.test(html), 'No src or href found');
});
