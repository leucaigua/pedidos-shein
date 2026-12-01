import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const posts = JSON.parse(fs.readFileSync(new URL('../lib/instagram-posts.json', import.meta.url), 'utf8'));
const exports = {};
const source = ts.transpileModule(
  fs.readFileSync(new URL('../components/InstagramFeed.tsx', import.meta.url), 'utf8').replaceAll('<style jsx>', '<style>'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } },
).outputText;
vm.runInNewContext(source, { exports, require: name => name === '@/lib/instagram-posts.json' ? posts : require(name) });

test('Instagram has real local thumbnails even before a live feed request succeeds', () => {
  const html = renderToStaticMarkup(createElement(exports.default));
  assert.equal(posts.length, 12);
  assert.equal((html.match(/<img /g) ?? []).length, posts.length);
  for (const post of posts) {
    assert.match(post.link, /^https:\/\/www.instagram.com\/(p|reel)\/[A-Za-z0-9_-]+\/$/);
    assert.match(post.img, /^\/instagram\/[A-Za-z0-9_-]+\.(jpg|webp|png)$/);
    const bytes = fs.readFileSync(new URL(`../public${post.img}`, import.meta.url));
    assert.ok(bytes.length > 1000);
    assert.ok(html.includes(post.img));
    assert.ok(html.includes(post.link));
  }
});
