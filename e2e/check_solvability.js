import fs from 'fs';
import { solveSokoban } from './sokobanSolver.js';

const content = fs.readFileSync('src/data/levels/microban.ts', 'utf8');
const assignPos = content.indexOf('=', content.indexOf('MICROBAN_LEVELS'));
const start = content.indexOf('[', assignPos);
const end = content.lastIndexOf(';');
const jsonStr = content.substring(start, end).trim();
const levels = JSON.parse(jsonStr);

console.log(`🔍 Checking solvability of all ${levels.length} Microban levels...\n`);

levels.forEach((level) => {
  const result = solveSokoban(level.xsb);
  const status = result.solvable ? `✅ SOLVABLE (${result.steps} steps)` : `❌ UNSOLVABLE (${result.reason})`;
  console.log(`[${level.id}] ${level.name} -> ${status}`);
});
