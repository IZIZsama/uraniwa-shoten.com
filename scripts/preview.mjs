// 同梱のdistだけをローカルPCで確認するためのサーバー。Node.jsの標準機能のみ使用。
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, sep, extname } from 'node:path';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.avif': 'image/avif',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (path.includes('\\') || path.includes(':')) throw Error();
    const target = resolve(root, '.' + path, path.endsWith('/') ? 'index.html' : '');
    if (!target.startsWith(resolve(root) + sep) || !types[extname(target)]) throw Error();
    const body = await readFile(target);
    res.writeHead(200, { 'Content-Type': types[extname(target)], 'Cache-Control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(await readFile(resolve(root, '404.html')).catch(() => '404'));
  }
});
server.on('error', (err) => {
  console.error(err.message);
  process.exitCode = 1;
});
server.listen(Number(process.env.PORT || 4321), '127.0.0.1', () => {
  console.log(
    'http://127.0.0.1:' + server.address().port + '/ をブラウザで開いてください。停止は Ctrl+C です。',
  );
});
