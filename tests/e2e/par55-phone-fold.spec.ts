/**
 * Par 55 phone fold: the board must be on screen at the start of a 390x844
 * game, and a turn must not move it.
 */
import { expect, test } from '@playwright/test';

import { dismissOwl, gotoGame, startHuman } from './helpers/page';

test.describe('Par 55 phone fold', () => {
  test('board stays in the first phone viewport across a turn', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoGame(page, 'par-55');
    await startHuman(page);
    await dismissOwl(page, { hide: true });
    await page.evaluate(() => window.scrollTo(0, 0));

    const board = page.locator('.par55-board');
    await expect(board).toBeVisible();

    const boxOf = async () => {
      const box = await board.boundingBox();
      expect(box, 'par55 board box').toBeTruthy();
      return box!;
    };

    const start = await boxOf();
    expect(start.y, 'board top').toBeLessThan(560);
    expect(start.y + start.height, 'board bottom').toBeLessThanOrEqual(844);
    expect(start.height, 'board height').toBeGreaterThan(140);

    await page
      .locator('.par55-hand-player1 .par55-hand-block.clickable')
      .first()
      .click();
    const valid = page
      .getByRole('gridcell', { name: /valid placement/ })
      .first();
    await expect(valid).toBeVisible();
    await valid.click();
    await expect(page.locator('.par55-status')).toContainText('Red');

    await page.evaluate(() => window.scrollTo(0, 0));
    const after = await boxOf();
    expect(
      Math.abs(after.y - start.y),
      'board y after turn'
    ).toBeLessThanOrEqual(2);
    expect(
      Math.abs(after.x - start.x),
      'board x after turn'
    ).toBeLessThanOrEqual(2);
  });
});
