# Sokoban Retro Web Enhancements & Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Triển khai các cải tiến tối ưu hiệu năng, an toàn UI thread cho Solver, phân tách bundle build và tự động hóa E2E test cho dự án Sokoban Retro Web.

**Architecture:** Giữ nguyên Clean Architecture giữa Phaser Canvas và HTML DOM Overlay. Bổ sung timeout guard cho Solver, cấu hình Rollup Manual Chunks cho Vite, và viết E2E test Playwright.

**Tech Stack:** TypeScript, Phaser 3, Vite, Playwright, HTML5 DOM Overlay.

---

### Task 1: Solver Performance & Safety Guard

**Files:**
- Modify: `src/navigation/SokobanSolver.ts:100-115`

- [ ] **Step 1: Thêm timeoutMs guard vào SokobanSolver.solve()**

Nâng cấp `SokobanSolver.solve()` để nhận thêm mốc thời gian `startTime` và dừng lại an toàn sau 500ms:

```typescript
const startTime = performance.now();
const maxTimeoutMs = 500;

while (queue.length > 0 && iterations < maxIterations) {
  iterations++;
  if (performance.now() - startTime > maxTimeoutMs) {
    console.warn(`[SokobanSolver] Solving timed out after ${maxTimeoutMs}ms`);
    return null;
  }
  // ... rest of BFS loop
}
```

- [ ] **Step 2: Kiểm tra kiểu dữ liệu TypeScript**

Run: `cmd /c npx tsc --noEmit`
Expected: PASS (0 errors)

- [ ] **Step 3: Commit**

```bash
git add src/navigation/SokobanSolver.ts
git commit -m "perf: add 500ms safety timeout guard to SokobanSolver"
```

---

### Task 2: Vite Build Bundle Code Splitting

**Files:**
- Modify: `vite.config.ts`

- [ ] **Step 1: Cấu hình manualChunks trong vite.config.ts**

Tách Phaser engine ra vendor chunk riêng để giảm kích thước main bundle:

```typescript
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          phaser: ['phaser']
        }
      }
    }
  }
});
```

- [ ] **Step 2: Kiểm tra đóng gói build**

Run: `cmd /c npm run build`
Expected: PASS, chunk `phaser` được tách biệt sạch sẽ.

- [ ] **Step 3: Commit**

```bash
git add vite.config.ts
git commit -m "build: split phaser vendor chunk in vite config"
```

---

### Task 3: Playwright End-to-End Automation Tests

**Files:**
- Create: `e2e/gameplay.spec.ts`

- [ ] **Step 1: Viết test E2E cho luồng gameplay cơ bản**

Tạo file `e2e/gameplay.spec.ts`:

```typescript
import { test, expect } from '@playwright/test';

test.describe('Sokoban Retro Web E2E Flow', () => {
  test('nếu chuyển sang LevelSelect và vào GameScene thành công', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Sokoban Classic Warehouse/i);
    
    // Nhấp nút Chơi theo màn
    await page.keyboard.press('Digit1');
    
    // Kiểm tra đã vào màn chọn level
    await expect(page.getByText('CHỌN MÀN CHƠI')).toBeVisible();
  });
});
```

- [ ] **Step 2: Chạy kiểm thử Playwright**

Run: `cmd /c npx playwright test`
Expected: PASS (1 passed)

- [ ] **Step 3: Commit**

```bash
git add e2e/gameplay.spec.ts
git commit -m "test: add E2E Playwright test suite for Sokoban gameplay"
```
