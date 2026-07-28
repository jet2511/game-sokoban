import fs from 'fs';
import { solveSokoban } from './sokobanSolver.js';

const content = fs.readFileSync('src/data/levels/microban.ts', 'utf8');
const assignPos = content.indexOf('=', content.indexOf('MICROBAN_LEVELS'));
const start = content.indexOf('[', assignPos);
const end = content.lastIndexOf(';');
const jsonStr = content.substring(start, end).trim();
const levels = JSON.parse(jsonStr);

console.log(`🔍 Found ${levels.length} levels in microban.ts to test...\n`);

levels.forEach(level => {
  const res = solveSokoban(level.xsb, { maxIterations: 80000 });
  const mark = res.solvable ? '✅ OK' : '❌ KHÔNG THỂ THẮNG';
  console.log(`[${level.id}] ${level.name}: ${mark} -> ${res.solvable ? `${res.steps} bước` : res.reason}`);
});
