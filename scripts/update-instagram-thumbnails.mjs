import fs from 'node:fs/promises';
import { load } from 'cheerio';

// Curated public posts from @shein.maturin's existing feed. No credentials.
const paths = [
  'reel/DdH1n0EBK3L', 'p/DY5dbk4FI_q', 'reel/DVO8Ma0jg_7',
  'reel/DUW7Zu5jpI2', 'reel/DPOpSMnDnLw', 'reel/DLX_E6lyUqz',
  'reel/DFOyfdhtWSd', 'p/DAw0gxKN9qe', 'p/DAw0M-GtBqG',
  'p/DAwzkJOtezk', 'p/DAwzJH8tr_M', 'p/C_NqfRyO1Mm',
];
const directory = new URL('../public/instagram/', import.meta.url);
const manifest = new URL('../lib/instagram-posts.json', import.meta.url);
await fs.mkdir(directory, { recursive: true });
const posts = [];
for (const path of paths) {
  const id = path.split('/')[1];
  const link = `https://www.instagram.com/${path}/`;
  try {
    const response = await fetch(link, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`Post HTTP ${response.status}`);
    const $ = load(await response.text());
    const canonical = $('meta[property="og:url"]').attr('content') || $('link[rel="canonical"]').attr('href');
    if (!canonical || !new URL(canonical).pathname.includes(`/${id}/`)) throw new Error('Post identity did not match');
    const cover = new URL($('meta[property="og:image"]').attr('content'));
    if (cover.protocol !== 'https:' || !/(^|\.)(cdninstagram\.com|fbcdn\.net)$/.test(cover.hostname)) throw new Error('Unexpected thumbnail host');
    const image = await fetch(cover, { signal: AbortSignal.timeout(20000), redirect: 'error' });
    const type = image.headers.get('content-type')?.split(';')[0];
    const extension = { 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/png': 'png' }[type];
    if (!image.ok || !extension) throw new Error(`Thumbnail HTTP ${image.status} (${type})`);
    const bytes = Buffer.from(await image.arrayBuffer());
    if (!bytes.length || bytes.length > 5 * 1024 * 1024) throw new Error('Unexpected thumbnail size');
    await fs.writeFile(new URL(`${id}.${extension}`, directory), bytes);
    posts.push({ img: `/instagram/${id}.${extension}`, link, type: path.startsWith('reel/') ? 'VIDEO' : 'IMAGE' });
    console.log(`${id}: saved ${extension} (${bytes.length} bytes)`);
  } catch (error) { console.error(`${id}: ${error.message}`); }
}
if (posts.length) await fs.writeFile(manifest, JSON.stringify(posts, null, 2) + '\n');
if (posts.length !== paths.length) process.exitCode = 1;
