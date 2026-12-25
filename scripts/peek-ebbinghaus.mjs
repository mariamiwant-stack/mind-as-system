import { readFileSync } from 'node:fs';
const d = JSON.parse(readFileSync('./src/data/content.json', 'utf8'));
const fig = d.LESSONS['1'].demo.fig;
console.log(fig.slice(2500));
