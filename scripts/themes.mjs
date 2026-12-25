import { readFileSync } from 'node:fs';
const s = readFileSync('C:/Users/filya/Documents/MultiTool/HomeChats/Chat-336/index.html', 'utf8');
const re = /body\[data-theme="(light|dark)"\]\s*\{[^}]*\}/g;
let m;
while ((m = re.exec(s))) {
  console.log(m[0]);
  console.log('---');
}
