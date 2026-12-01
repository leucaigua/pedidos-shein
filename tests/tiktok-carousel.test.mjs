import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const exports = {};
const source = ts.transpileModule(
  // styled-jsx is handled by Next's compiler in production, not TypeScript.
  fs.readFileSync(new URL('../components/TikTokCarousel.tsx', import.meta.url), 'utf8').replace('<style jsx>', '<style>'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } },
).outputText;
vm.runInNewContext(source, { exports, require });

test('videos render without metadata requests or thumbnails, including direct fallback links', () => {
  const html = renderToStaticMarkup(createElement(exports.default));
  const embeds = [...html.matchAll(/<iframe\b[^>]*src="([^"]+)"[^>]*>/g)];
  assert.equal(embeds.length, 16); // Eight videos, duplicated for the scrolling loop.
  const ids = new Set();
  for (const [tag, src] of embeds) {
    const url = new URL(src.replaceAll('&amp;', '&'));
    assert.equal(url.origin, 'https://www.tiktok.com');
    assert.match(url.pathname, /^\/player\/v1\/\d+$/);
    assert.equal(url.searchParams.get('autoplay'), '0');
    assert.equal(url.searchParams.get('controls'), '1');
    assert.match(tag, /loading="lazy"/);
    assert.match(tag, /title="[^"]+"/);
    const id = url.pathname.split('/').pop();
    ids.add(id);
    assert.ok(html.includes(`href="https://www.tiktok.com/@shein.maturin/video/${id}"`));
  }
  assert.equal(ids.size, 8);
  assert.ok(!html.includes('oembed?'));
});
