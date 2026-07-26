import { chromium } from '@playwright/test';

(async () => {
  console.log('🔍 Playwright Verification: Testing MenuScene Help Modal Close Button...');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  await page.goto('http://localhost:5173/');
  await page.waitForSelector('canvas');
  await page.waitForTimeout(500);

  // Click "? HƯỚNG DẪN CHƠI" button in MenuScene (at canvas relative coordinates)
  // Button 3 is around y = 0.78 * height (468px on 600px height canvas)
  const canvas = page.locator('canvas');
  const box = await canvas.boundingBox();
  if (box) {
    console.log(`Canvas dimensions: ${box.width}x${box.height}`);
    // Click "? HƯỚNG DẪN CHƠI" at x = center, y = 0.78 * height
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.78);
    await page.waitForTimeout(500);

    console.log('Clicked "? HƯỚNG DẪN CHƠI" button. Now attempting to click "[ ĐÃ HIỂU - ĐÓNG ]" button at y = 0.70 (height/2 + 120)...');

    // Click "[ ĐÃ HIỂU - ĐÓNG ]" at x = center, y = (height/2 + 120) / height = 420 / 600 = 0.70
    await page.mouse.click(box.x + box.width / 2, box.y + (box.height / 2 + 120));
    await page.waitForTimeout(500);

    // Try clicking again
    await page.mouse.click(box.x + box.width / 2, box.y + (box.height / 2 + 120));
    await page.waitForTimeout(500);

    // Check if clicking another button (e.g. ▶ CHƠI THEO MÀN at y = 0.58) works or if blocked by Help modal
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.58);
    await page.waitForTimeout(500);

    const levelHeaderVisible = await page.locator('#game-header').isVisible();
    console.log(`Is Level Header visible (Navigated to LevelSelectScene?): ${levelHeaderVisible}`);

    if (!levelHeaderVisible) {
      console.log('❌ VERIFIED BUG: Help Modal CANNOT BE CLOSED by clicking "[ ĐÃ HIỂU - ĐÓNG ]" because backdrop setInteractive blocks click events!');
    } else {
      console.log('✅ Help Modal closed successfully.');
    }
  }

  await browser.close();
})();
