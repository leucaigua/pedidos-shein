import fs from 'node:fs/promises';
import { load } from 'cheerio';

// Only fetch the public posts curated in our carousel. Store covers locally so
// expired TikTok CDN signatures cannot break thumbnail rendering for visitors.
const source = await fs.readFile(new URL('../components/TikTokCarousel.tsx', import.meta.url), 'utf8');
const urls = [...new Set(source.match(/https:\/\/www\.tiktok\.com\/@shein\.maturin\/video\/\d+/g))];
await fs.mkdir(new URL('../public/tiktok/', import.meta.url), { recursive: true });
let failures = 0;
for (const url of urls) {
  const id = url.split('/').pop();
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`Post HTTP ${response.status}`);
    const $ = load(await response.text());
    const data = JSON.parse($('#__UNIVERSAL_DATA_FOR_REHYDRATION__').text());
    const item = data.__DEFAULT_SCOPE__?.['webapp.video-detail']?.itemInfo?.itemStruct;
    if (item?.id !== id) throw new Error('Post identity did not match');
    const cover = new URL(item.video?.cover);
    if (cover.protocol !== 'https:' || !/(^|\.)(tiktokcdn(-us)?\.com|tiktokcdn-eu\.com|tiktokv\.com|byteoversea\.com)$/.test(cover.hostname)) {
      throw new Error('Unexpected thumbnail host');
    }
    const image = await fetch(cover, { signal: AbortSignal.timeout(20000), redirect: 'error' });
    const type = image.headers.get('content-type')?.split(';')[0];
    const extension = { 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/png': 'png' }[type];
    if (!image.ok || !extension) throw new Error(`Thumbnail HTTP ${image.status} (${type})`);
    const bytes = Buffer.from(await image.arrayBuffer());
    if (!bytes.length || bytes.length > 5 * 1024 * 1024) throw new Error('Unexpected thumbnail size');
    await fs.writeFile(new URL(`../public/tiktok/${id}.${extension}`, import.meta.url), bytes);
    console.log(`${id}: saved ${extension} (${bytes.length} bytes)`);
  } catch (error) {
    failures++;
    console.error(`${id}: ${error.message}`);
  }
}
if (failures) process.exitCode = 1;
