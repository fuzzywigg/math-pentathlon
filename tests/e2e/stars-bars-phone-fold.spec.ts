/**
 * Stars & Bars phone layout must keep the board on screen at game start.
 * A vertical hand plus an oversized turn chip pushed the board below the fold.
 */
import { test } from './fixtures';
import { expect } from '@playwright/test';
import { dismissOwl, gotoGame, startHuman } from './helpers/page';

test.describe('stars-bars phone fold', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('board is visible without scrolling at start', async ({ page }) => {
    await gotoGame(page, 'stars-bars');
    await page.locator('#new-game-btn').click();
    await expect(page.locator('#new-game-modal')).toBeVisible();
    await startHuman(page);
    await dismissOwl(page, { hide: true });
    await page.evaluate(() => window.scrollTo(0, 0));

    const board = page.locator('.stars-board');
    await expect(board).toBeVisible();
    const box = await board.boundingBox();
    expect(box).toBeTruthy();
    expect(box!.y).toBeLessThan(844);
    expect(box!.y + Math.min(box!.height, 80)).toBeLessThan(844);
  });
});
