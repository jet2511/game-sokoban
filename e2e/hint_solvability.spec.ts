import { test, expect } from '@playwright/test';
import { MICROBAN_LEVELS } from '../src/data/levels/microban';
import { SokobanSolver } from '../src/navigation/SokobanSolver';
import { XsbLevelParser } from '../src/parser/XsbLevelParser';

test.describe('Sokoban Full Solvability & Hint Feature E2E Suite', () => {
  test('should verify 36/36 Microban levels are mathematically solvable by SokobanSolver', () => {
    let solvedCount = 0;

    MICROBAN_LEVELS.forEach(level => {
      const grid = XsbLevelParser.parse(level.xsb);
      const solution = SokobanSolver.solve(grid);
      expect(solution).not.toBeNull();
      expect(solution!.length).toBeGreaterThan(0);
      solvedCount++;
    });

    expect(solvedCount).toBe(36);
  });

  test('should trigger HINT button and auto-move player 1 step towards victory', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('/');
    await page.waitForSelector('canvas');

    // Start Level 1-1 with valid LevelData
    await page.evaluate(() => {
      const game = (window as any).game;
      const levelData = {
        id: 'mb_01',
        chapter: 1,
        name: '1-1: Nhập Môn Micro 1',
        parSteps: 8,
        grid: [
          [1, 1, 1, 1, 1],
          [1, 5, 0, 0, 1],
          [1, 0, 3, 0, 1],
          [1, 0, 2, 0, 1],
          [1, 1, 1, 1, 1]
        ],
        width: 5,
        height: 5
      };
      game.scene.start('GameScene', { levelData });
    });
    await page.waitForTimeout(500);

    // Initial steps = 0
    const initialSteps = await page.locator('#stat-steps').innerText();
    expect(initialSteps).toBe('0');

    // Click HINT button
    const hintBtn = page.locator('#btn-hint');
    await expect(hintBtn).toBeVisible();
    await hintBtn.click();
    await page.waitForTimeout(300);

    // Steps should increase to 1 after auto-move hint step
    const stepsAfterHint = await page.locator('#stat-steps').innerText();
    expect(stepsAfterHint).toBe('1');

    // Click HINT again to complete Level 1-1
    await hintBtn.click();
    await page.waitForTimeout(600);

    // Level complete modal should pop up
    const winModal = page.locator('#modal-win');
    await expect(winModal).toBeVisible();

    expect(consoleErrors).toHaveLength(0);
  });
});
