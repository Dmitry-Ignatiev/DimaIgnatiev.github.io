const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');

// Test the finished site that Jekyll builds, not the source files
const SITE = '_site';
const html = fs.readFileSync(`${SITE}/index.html`, 'utf8');

test('every image has an alt attribute', () => {
  for (const img of html.match(/<img\b[^>]*>/gi) || []) {
    assert.match(img, /\balt=/i, `Missing alt: ${img}`);
  }
});

test('every local file linked from the page exists', () => {
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/gi)) {
    if (/^(https?:|\/\/|#|mailto:|tel:|data:|javascript:)/i.test(url)) continue;
    const path = decodeURIComponent(url.split(/[?#]/)[0]).replace(/^\//, '');
    assert.ok(fs.existsSync(`${SITE}/${path}`), `Missing file: ${url}`);
  }
});

test('page has images and links to check', () => {
  assert.ok(/<img\b/i.test(html), 'No <img> tags found');
  assert.ok(/(?:src|href)="/i.test(html), 'No src or href found');
});

test('page is a complete HTML document', () => {
  assert.match(html, /^\s*<!DOCTYPE html>/i, 'File must start with <!DOCTYPE html>');
  assert.match(html, /<html\b[^>]*\blang=/i, 'Missing <html lang="...">');
  assert.match(html, /<title>[^<]+<\/title>/i, 'Missing <title>');
  assert.match(html, /<meta[^>]*name="viewport"/i, 'Missing viewport meta tag');
  assert.match(html, /<body\b[\s\S]*<\/body>/i, 'Missing <body>');
  assert.doesNotMatch(html, /layout:\s*default/, 'Leftover Jekyll header');
});
