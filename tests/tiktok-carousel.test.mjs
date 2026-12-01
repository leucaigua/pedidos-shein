import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const require = createRequire(import.meta.url);
function load(name, overrides = {}, globals = {}) {
  const exports = {};
  const source = ts.transpileModule(
    fs.readFileSync(new URL(`../components/${name}.tsx`, import.meta.url), 'utf8').replaceAll('<style jsx>', '<style>'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } },
  ).outputText;
  vm.runInNewContext(source, { exports, ...globals, require: name => overrides[name] ?? require(name) });
  return exports;
}
const carousel = load('TikTokCarousel');

test('carousel always renders direct video links without eagerly loading third-party players', () => {
  const html = renderToStaticMarkup(createElement(carousel.default));
  assert.equal((html.match(/class="pstk-video-link"/g) ?? []).length, 16);
  const links = new Set([...html.matchAll(/href="(https:\/\/www.tiktok.com\/@shein.maturin\/video\/\d+)"/g)].map(m => m[1]));
  assert.equal(links.size, 8);
  assert.ok(!html.includes('<iframe'));
  const covers = [...html.matchAll(/src="(\/tiktok\/\d+\.jpg)"/g)];
  assert.equal(covers.length, 16);
  for (const [, cover] of covers) {
    const bytes = fs.readFileSync(new URL(`../public${cover}`, import.meta.url));
    assert.ok(bytes.length > 1000);
    assert.equal(bytes[0], 0xff);
    assert.equal(bytes[1], 0xd8);
  }
  const cards = [...html.matchAll(/<a\b[^>]*class="pstk-card"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
  assert.equal(cards.length, 16);
  for (const [tag, url, body] of cards) {
    assert.match(tag, /target="_blank"/);
    const id = url.split('/').pop();
    assert.ok(body.includes(`/tiktok/${id}.jpg`));
  }
  assert.ok(!html.includes('oembed?'));
});
