import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const read = (path) => readFileSync(join('dist', path), 'utf8');
const files = readdirSync('dist', { recursive: true });
const html = files.filter((f) => f.endsWith('.html'));
const map = read('sitemap.xml');
assert(read('robots.txt').includes('/sitemap.xml'));
assert(!files.some((f) => /\.(mp4|mov|webm|avi|m4v|mkv|ogv|m3u8)$/i.test(f)), '動画ファイルは同梱できません');
assert(html.includes('index.html'));
let ads = 0;
for (const file of html) {
  const page = read(file);
  const check = (pass, reason) => assert(pass, file + ' — ' + reason);
  check(page.includes('id="gate"') && page.includes('id="site" hidden'), '年齢確認');
  check(page.includes('property="og:image"') && page.includes('name="description"'), 'メタデータ');
  const canonical = page.match(/rel="canonical" href="([^"]+)"/)?.[1];
  check(
    canonical && page.includes('content="noindex"') !== map.includes('<loc>' + canonical + '</loc>'),
    'サイトマップ',
  );
  for (const [, url] of page.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) {
    const path = decodeURIComponent(url.split(/[?#]/)[0]);
    check(
      existsSync(join('dist', path, path.endsWith('/') ? 'index.html' : '')),
      '参照先がありません ' + path,
    );
  }
  for (const [link] of page.matchAll(/<a\s[^>]*href="https?:[^"]+"[^>]*>[\s\S]*?<\/a>/g)) {
    if (link.includes('href="https://policies.google.com/')) continue;
    check(
      link.includes('rel="sponsored ') && link.includes('>PR<') && page.includes('作品ページへ（PR含む）'),
      '外部リンクは products または日次JSONを使用してください',
    );
    ads++;
  }
}
console.log('静的HTML ' + html.length + '件、PRリンク ' + ads + '件の検査に合格しました。');
