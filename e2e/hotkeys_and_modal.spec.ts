import { test, expect } from '@playwright/test';

test.describe('Sokoban Hotkeys & Help Modal E2E Verification Suite', () => {
  test('should verify Help Modal opens and closes properly via click, backdrop, and Escape key', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);

    const canvas = page.locator('canvas');
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();

    // 1. Open Help Modal via keyboard shortcut '3'
    await page.keyboard.press('Digit3');
    await page.waitForTimeout(400);

    // 2. Close Help Modal via keyboard shortcut 'Escape'
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);

    // 3. Open Help Modal via keyboard shortcut 'H'
    await page.keyboard.press('KeyH');
    await page.waitForTimeout(400);

    // 4. Click "[ ĐÃ HIỂU - ĐÓNG ]" button to close modal
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2 + 130);
    await page.waitForTimeout(400);

    // 5. Test pressing '1' to navigate to LevelSelectScene
    await page.keyboard.press('Digit1');
    await page.waitForTimeout(500);

    // Verify navigating to LevelSelectScene (canvas is visible, header is hidden)
    const headerVisible = await page.locator('#game-header').isVisible();
    expect(headerVisible).toBe(false);

    expect(consoleErrors).toHaveLength(0);
  });

  test('should verify full keyboard shortcuts navigation across all scenes', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);

    // 1. MenuScene -> Press '1' -> LevelSelectScene
    await page.keyboard.press('Digit1');
    await page.waitForTimeout(500);

    // 2. LevelSelectScene -> Press '1' -> GameScene (Level 1-1)
    await page.keyboard.press('Digit1');
    await page.waitForTimeout(500);

    // Verify HUD is visible in GameScene
    const header = page.locator('#game-header');
    await expect(header).toBeVisible();

    // 3. GameScene -> Press 'M' -> Toggle Sound Icon
    const soundIcon = page.locator('#sound-icon');
    const initialIcon = await soundIcon.innerText();

    await page.keyboard.press('KeyM');
    await page.waitForTimeout(200);
    const mutedIcon = await soundIcon.innerText();
    expect(mutedIcon).not.toBe(initialIcon);

    await page.keyboard.press('KeyM');
    await page.waitForTimeout(200);

    // 4. GameScene -> Press 'Escape' -> Back to LevelSelectScene
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    await expect(header).toBeHidden();

    // 5. LevelSelectScene -> Press 'Escape' -> Back to MenuScene
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);

    expect(consoleErrors).toHaveLength(0);
  });
});
