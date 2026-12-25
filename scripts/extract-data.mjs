// Extracts data blocks from the original single-file prototype (index.html)
// and writes them as JSON in src/data.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const ROOT = 'C:/Users/filya/Documents/MultiTool/HomeChats/Chat-336';
const SRC = `${ROOT}/index.html`;
const OUT = `${ROOT}/redesign/src/data`;

const html = readFileSync(SRC, 'utf8');

function extractConst(name) {
  const marker = `const ${name} = `;
  const i = html.indexOf(marker);
  if (i === -1) throw new Error(`const ${name} not found`);
  let start = i + marker.length;
  while (/\s/.test(html[start])) start++;
  let open, close;
  if (html[start] === '{') { open = '{'; close = '}'; }
  else if (html[start] === '[') { open = '['; close = ']'; }
  else throw new Error(`unexpected constant type for ${name}`);
  let depth = 0, j = start;
  for (; j < html.length; j++) {
    const c = html[j];
    if (c === open && (open === '{' || c === '[')) depth++;
    else if (c === close && (open === '{' || c === ']')) depth--;
    if (depth === 0) break;
  }
  return html.slice(start, j + 1);
}

function evalExpr(expr, name) {
  const fn = new Function(`return ${expr};`);
  try {
    return fn();
  } catch (e) {
    throw new Error(`Failed to eval ${name}: ${e.message}`);
  }
}

const data = {};
const simpleNames = ['DATA', 'ICONS', 'QUIZ', 'PLAY_STEPS', 'GAMES', 'GAME_LEVELS', 'TOC_ITEMS', 'THEMES', 'ST_LEVELS',
  'DIARY_EX', 'DOW_SHORT', 'MONTHS_RU', 'GAME_TIME', 'GAME_PAIRS', 'GAME_SEQ', 'GAME_DIGITS', 'GAME_TARGETS',
  'GAME_WORDS', 'GAME_SYMS', 'GAME_DIGIT_SYMBOL', 'GAME_CARD_BACK', 'GAME_RULES', 'GAME_IDS'];

for (const name of simpleNames) {
  try { data[name] = evalExpr(extractConst(name), name); }
  catch (e) { data[name] = null; data[`${name}_ERROR`] = e.message; }
}

for (let n = 1; n <= 9; n++) {
  const name = `LESSON${n}`;
  try { data[name] = evalExpr(extractConst(name), name); }
  catch (e) { data[name] = null; data[`${name}_ERROR`] = e.message; }
}

// seedSeals is a function; eval its "body" as a JSON-like expression.
const sealScript = (() => {
  const i = html.indexOf('function seedSeals()');
  if (i === -1) throw new Error('seedSeals not found');
  const start = html.indexOf('{', i);
  let depth = 0, j = start;
  for (; j < html.length; j++) {
    const c = html[j];
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) break; }
  }
  return html.slice(start + 1, j);
})();
// strip 'return' and eval the array literal
const sealArr = evalExpr(sealScript.replace(/^\s*return\s*/s, '').replace(/;\s*$/s, ''), 'seedSeals');
data.SEALS = sealArr;

const LESSONS = {};
for (let n = 1; n <= 9; n++) LESSONS[n] = data[`LESSON${n}`];
data.LESSONS = LESSONS;

for (const k of Object.keys(data)) {
  if (k.endsWith('_ERROR')) console.error(`ERROR in ${k}: ${data[k]}`);
}

mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/content.json`, JSON.stringify(data, null, 2), 'utf8');
console.log('Written to', `${OUT}/content.json`);
console.log('Keys:', Object.keys(data).filter(k => !k.endsWith('_ERROR')).join(', '));
