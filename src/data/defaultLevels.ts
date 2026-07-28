import { LevelData } from '../domain/types';
import { XsbLevelParser } from '../parser/XsbLevelParser';
import { MICROBAN_LEVELS } from './levels/microban';
import { MICROBAN_II_LEVELS } from './levels/microban2';
import { CLASSIC_1982_LEVELS } from './levels/classic';

const ALL_RAW_LEVELS = [
  ...MICROBAN_LEVELS,
  ...MICROBAN_II_LEVELS,
  ...CLASSIC_1982_LEVELS
];

export const DEFAULT_LEVELS: LevelData[] = ALL_RAW_LEVELS.map(raw => {
  const grid = XsbLevelParser.parse(raw.xsb);
  return {
    id: raw.id,
    chapter: raw.chapter,
    name: raw.name,
    grid,
    width: grid[0].length,
    height: grid.length,
    parSteps: raw.parSteps,
    author: raw.author
  };
});
