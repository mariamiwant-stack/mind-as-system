import { readFileSync } from 'node:fs';
const s = readFileSync('C:/Users/filya/Documents/MultiTool/HomeChats/Chat-336/index.html', 'utf8');
const i = s.indexOf('id="aboutView"');
if (i < 0) { console.log('not found'); process.exit(1); }
const a = s.indexOf('>', i) + 1;
let depth = 1, k = a;
while (k < s.length && depth > 0) {
  if (s.startsWith('<section', k)) depth++;
  if (s.startsWith('</section>', k)) { depth--; if (depth === 0) break; }
  k++;
}
const html = s.slice(a, k);
const txt = html
  .replace(/<svg[\s\S]*?<\/svg>/g, '')
  .replace(/<[^>]+>/g, '\n')
  .replace(/&nbsp;/g, ' ')
  .replace(/&laquo;/g, '«').replace(/&raquo;/g, '»')
  .replace(/\n\s*\n+/g, '\n')
  .trim();
console.log(txt);
