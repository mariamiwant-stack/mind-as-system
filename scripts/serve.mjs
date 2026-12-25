import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const root = 'C:/Users/filya/Documents/MultiTool/HomeChats/Chat-336/redesign/dist';
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.riv': 'application/octet-stream' };
const port = Number(process.env.PORT || 4317);

createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const file = join(root, urlPath === '/' ? 'index.html' : urlPath);
  if (!existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, {
    'Content-Type': mime[extname(file)] || 'application/octet-stream',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
  });
  res.end(readFileSync(file));
}).listen(port, '127.0.0.1', () => console.log('serving on http://127.0.0.1:' + port));
