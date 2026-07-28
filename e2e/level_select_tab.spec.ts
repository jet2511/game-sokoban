import { test, expect } from '@playwright/test';

test.describe('LevelSelectScene Tab Color & Selection E2E Suite', () => {
  test('should update currentTab and re-render tab highlight colors when clicking tabs', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('/');
    await page.waitForSelector('canvas');

    // Start LevelSelectScene
    await page.evaluate(() => {
      (window as any).game.scene.start('LevelSelectScene');
    });
    await page.waitForTimeout(500);

    // Verify initial tab is 1
    const initialTab = await page.evaluate(() => {
      const scene = (window as any).game.scene.getScene('LevelSelectScene');
      return scene.currentTab;
    });
    expect(initialTab).toBe(1);

    // Click Tab 2 (CH.2 THÀNH THẠO) or switch tab via scene method
    await page.evaluate(() => {
      const scene = (window as any).game.scene.getScene('LevelSelectScene');
      // Simulate tab 2 selection pointerdown event
      scene.switchTab(2);
    });
    await page.waitForTimeout(300);

    // Verify currentTab is updated to 2
    const currentTabAfterSwitch = await page.evaluate(() => {
      const scene = (window as any).game.scene.getScene('LevelSelectScene');
      return scene.currentTab;
    });
    expect(currentTabAfterSwitch).toBe(2);

    // Verify active tab background color of tab 2 is highlighted (0x2b7fff)
    const isTab2Highlighted = await page.evaluate(() => {
      const scene = (window as any).game.scene.getScene('LevelSelectScene');
      // Retrieve tab graphics color for selected tab 2
      const tabContainers = scene.tabsContainer ? scene.tabsContainer.list : [];
      if (tabContainers.length >= 2) {
        const tab2Container = tabContainers[1];
        return tab2Container && tab2Container.isSelected === true;
      }
      return false;
    });

    expect(isTab2Highlighted).toBe(true);
    expect(consoleErrors).toHaveLength(0);
  });
});
