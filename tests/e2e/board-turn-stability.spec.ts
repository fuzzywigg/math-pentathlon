/**
 * Board layout must stay still when the turn rotates.
 * Status copy wrapping (Blue vs Red, short vs long names) used to change
 * the status block height and shove the board.
 */
import { test } from './fixtures';
import { expect, type Page } from '@playwright/test';
import { GAMES } from '../../src/core/game-registry';
import { dismissOwl, gotoGame, startHuman } from './helpers/page';

const AVAILABLE = GAMES.filter((g) => g.available);

const VIEWPORTS = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1280, height: 800 },
] as const;

const BOARD_BOX: Record<string, string> = {
  'kings-quadraphages': '#board .board',
  hex: '.hex-board',
  'star-track': '.star-track-board',
  'hex-a-gone': '.hex-a-gone-board',
  calla: '.calla-board',
  'sum-dominoes': '.sd-board',
  'par-55': '.par55-board',
  ramrod: '.ramrod-board',
  'kwatro-sinko': '.kwa-board',
  fiar: '.fiar-board-container',
  juggle: '.juggle-board',
  'contig-60': '.contig-board',
  'stars-bars': '.stars-board',
  'fab-a-diffy': '.fab-answer-board, .fab-bar-pool',
  'queens-guards': '.qg-board-container',
  'prime-gold': '.pg-board, .prime-board',
  'remainder-islands': '.remainder-board',
  'pent-em-in': '.pent-board',
  'frac-fact': '.frac-problem, .frac-game-container',
  'fraction-pinball':
    '.pinball-board, .pinball-challenge, .pinball-game-container',
};

const TURN_SEL = [
  '.status-turn',
  '.qg-status',
  '.juggle-status',
  '.fiar-status',
  '.sd-status',
  '.contig-status',
  '.kwa-status',
  '.ramrod-status',
  '.par55-status',
  '.stars-status',
  '.fab-status',
  '.pg-status',
  '.pent-status',
  '.remainder-status',
  '.frac-status',
  '.pinball-status',
].join(', ');

type Box = { x: number; y: number; w: number; h: number };

async function boardBox(page: Page, gameId: string): Promise<Box> {
  const sel = BOARD_BOX[gameId] ?? '#board, #game-container';
  const loc = page.locator(sel).first();
  await expect(loc).toBeVisible({ timeout: 15_000 });
  const box = await loc.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return {
      x: r.x + window.scrollX,
      y: r.y + window.scrollY,
      w: r.width,
      h: r.height,
    };
  });
  return box;
}

function expectStill(before: Box, after: Box, label: string): void {
  const slack = 2;
  expect(Math.abs(after.x - before.x), `${label} x`).toBeLessThanOrEqual(slack);
  expect(Math.abs(after.y - before.y), `${label} y`).toBeLessThanOrEqual(slack);
  expect(Math.abs(after.w - before.w), `${label} w`).toBeLessThanOrEqual(slack);
  expect(Math.abs(after.h - before.h), `${label} h`).toBeLessThanOrEqual(slack);
}

async function setTurnCopy(page: Page, text: string): Promise<void> {
  await page.evaluate(
    ({ sel, next }) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = next;
    },
    { sel: TURN_SEL, next: text }
  );
}

async function playOneTurn(page: Page, gameId: string): Promise<void> {
  switch (gameId) {
    case 'kings-quadraphages': {
      await page.locator('.cell[data-row="1"][data-col="5"]').click({
        force: true,
      });
      await page.locator('.cell[data-row="2"][data-col="5"]').click({
        force: true,
      });
      await page.locator('.cell[data-row="5"][data-col="5"]').click({
        force: true,
      });
      break;
    }
    case 'hex': {
      const cell = page.locator('.hex-cell-group').nth(30);
      await cell.scrollIntoViewIfNeeded();
      await cell.click({ force: true });
      break;
    }
    case 'star-track': {
      await page.locator('.star-track-draw-btn').click({ force: true });
      const chain = page.locator('.star-track-chain-btn').first();
      await expect(chain).toBeVisible({ timeout: 5000 });
      await chain.click({ force: true });
      break;
    }
    case 'hex-a-gone': {
      await page
        .locator('.hex-a-gone-block-btn:not(.empty)')
        .first()
        .click({ force: true });
      const confirm = page.locator('.hex-a-gone-confirm-btn');
      if (await confirm.isVisible().catch(() => false)) {
        await confirm.click({ force: true });
      }
      const cell = page
        .locator('.hex-a-gone-cell:not(.hex-a-gone-cell-filled)')
        .first();
      if (await cell.count()) await cell.click({ force: true });
      break;
    }
    case 'calla': {
      const pit = page.locator('.calla-pit-valid').first();
      if (await pit.count()) await pit.click({ force: true });
      else await page.locator('.calla-pit').first().click({ force: true });
      break;
    }
    case 'sum-dominoes': {
      const roll = page.locator('.sd-roll-btn');
      if (await roll.isVisible().catch(() => false)) {
        await roll.click({ force: true });
      }
      const playable = page.locator('.sd-hand-domino-playable');
      if ((await playable.count()) > 0) {
        await playable.first().click({ force: true });
        const valid = page.locator('.sd-cell-valid');
        if ((await valid.count()) > 0) {
          await valid.first().click({ force: true });
        }
      } else {
        const pass = page.locator('.sd-pass-btn');
        if (await pass.isVisible().catch(() => false)) {
          await pass.click({ force: true });
        }
      }
      break;
    }
    case 'par-55': {
      const block = page.locator('.par55-hand-block.clickable').first();
      await expect(block).toBeVisible({ timeout: 5000 });
      await block.click({ force: true });
      const base = page.locator('.par55-valid-base').first();
      if (await base.count()) await base.click({ force: true });
      break;
    }
    case 'ramrod': {
      const rod = page.locator('.ramrod-rod-wrapper.selectable').first();
      if (await rod.count()) {
        await rod.evaluate((el) => (el as HTMLElement).click());
        const slot = page.locator('.ramrod-slot.valid').first();
        if (await slot.count()) await slot.click({ force: true });
      }
      break;
    }
    case 'kwatro-sinko': {
      const chip = page.locator('.kwa-selectable-chip').first();
      await expect(chip).toBeVisible({ timeout: 5000 });
      await chip.click({ force: true });
      const dest = page.locator('.kwa-valid-node').first();
      if (await dest.count()) await dest.click({ force: true });
      break;
    }
    case 'fiar': {
      await page
        .locator('.fiar-board-container [data-node-id]')
        .first()
        .click({ force: true });
      break;
    }
    case 'juggle': {
      await page.locator('.juggle-roll-btn').click({ force: true });
      const die = page.locator('.juggle-die.selectable').first();
      if (await die.count()) await die.click({ force: true });
      const shape = page.locator('.juggle-shape-option').first();
      if (await shape.count()) await shape.click({ force: true });
      const cell = page.locator(
        '.juggle-board.player1 .juggle-cell[data-row="0"][data-col="0"]'
      );
      if (await cell.count()) {
        await cell.evaluate((el) => (el as HTMLElement).click());
      }
      break;
    }
    case 'contig-60': {
      await page.locator('.contig-roll-btn').click({ force: true });
      const valid = page.locator('.contig-cell-valid');
      if ((await valid.count()) > 0) {
        await valid.first().click({ force: true });
      } else {
        const pass = page.locator('.contig-pass-btn');
        if (await pass.isVisible().catch(() => false)) {
          await pass.click({ force: true });
        }
      }
      break;
    }
    case 'stars-bars': {
      const card = page.locator('.stars-card:not(.disabled)').first();
      await card.click({ force: true });
      const cell = page.locator('.stars-cell.valid').first();
      if (await cell.count()) await cell.click({ force: true });
      break;
    }
    case 'fab-a-diffy': {
      const bar = page
        .locator('.fab-bar-wrapper:not(.fab-bar-disabled)')
        .first();
      await bar.click({ force: true });
      const op = page
        .locator('.fab-op-valid, .fab-op-btn:not(.fab-op-disabled)')
        .first();
      if (await op.count()) await op.click({ force: true });
      break;
    }
    case 'queens-guards': {
      // Playwright click scrolls the overflow board; use a DOM click so the
      // measurement matches a real tap that does not pan the play surface.
      await page.locator('[data-cell-key="5-7"]').evaluate((el) => {
        el.dispatchEvent(
          new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            view: window,
          })
        );
      });
      const dest = page
        .locator('[data-cell-key][aria-label*="valid move"]')
        .first();
      if (await dest.count()) {
        await dest.evaluate((el) => {
          el.dispatchEvent(
            new MouseEvent('click', {
              bubbles: true,
              cancelable: true,
              view: window,
            })
          );
        });
      }
      break;
    }
    case 'prime-gold': {
      await page.locator('.pg-roll-btn, .prime-roll-btn').first().click({
        force: true,
      });
      const valid = page.locator('.pg-cell.valid, .prime-cell.valid').first();
      if (await valid.count()) await valid.click({ force: true });
      else {
        const pass = page.locator(
          '.pg-btn-secondary, .pg-pass-btn, button:has-text("Pass")'
        );
        if (
          await pass
            .first()
            .isVisible()
            .catch(() => false)
        ) {
          await pass.first().click({ force: true });
        }
      }
      break;
    }
    case 'remainder-islands': {
      await page
        .locator('.remainder-btn-roll, button:has-text("Roll")')
        .first()
        .click({ force: true });
      const island = page.locator('.island.valid').first();
      if (await island.count()) {
        await island.evaluate((el) => {
          const hit = el.querySelector('polygon:last-of-type') ?? el;
          hit.dispatchEvent(
            new MouseEvent('click', {
              bubbles: true,
              cancelable: true,
              view: window,
            })
          );
        });
      }
      break;
    }
    case 'pent-em-in': {
      await page.locator('.pent-piece-option').first().click({ force: true });
      const cell = page
        .locator('.pent-board .interaction rect, .pent-board rect[data-row]')
        .first();
      if (await cell.count()) await cell.click({ force: true });
      break;
    }
    case 'frac-fact': {
      await page.locator('.frac-choice-btn').first().click({ force: true });
      const cont = page.locator(
        '.frac-continue-btn, button:has-text("Continue")'
      );
      if (
        await cont
          .first()
          .isVisible()
          .catch(() => false)
      ) {
        await cont.first().click();
      }
      break;
    }
    case 'fraction-pinball': {
      await page.locator('.pinball-choice-btn').first().click({ force: true });
      const cont = page.locator(
        '.pinball-continue-btn, button:has-text("Continue")'
      );
      if (
        await cont
          .first()
          .isVisible()
          .catch(() => false)
      ) {
        await cont.first().click();
      }
      break;
    }
    default:
      throw new Error(`Missing play path for ${gameId}`);
  }
}

for (const vp of VIEWPORTS) {
  test.describe(`board stays still on turn rotation (${vp.name})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });
    test.setTimeout(180_000);

    test(`every game keeps the board box across wrap and turns`, async ({
      page,
    }) => {
      for (const game of AVAILABLE) {
        await gotoGame(page, game.id);
        await page.locator('#new-game-btn').click();
        await expect(page.locator('#new-game-modal')).toBeVisible();
        await startHuman(page);
        await dismissOwl(page, { hide: true });
        await page.evaluate(() => window.scrollTo(0, 0));

        const start = await boardBox(page, game.id);

        await setTurnCopy(page, "Red's turn");
        expectStill(start, await boardBox(page, game.id), `${game.id} short`);

        await setTurnCopy(
          page,
          'Alexandria-Catherine Montgomery-Wellington: Select a piece to move'
        );
        expectStill(start, await boardBox(page, game.id), `${game.id} long`);

        await playOneTurn(page, game.id);
        await page.waitForTimeout(200);
        await page.evaluate(() => window.scrollTo(0, 0));
        const afterTurn = await boardBox(page, game.id);
        // Position must hold. Width/height can change when a game draws
        // extra pieces, but x/y of the board origin must not jump.
        expect(
          Math.abs(afterTurn.x - start.x),
          `${game.id} turn x`
        ).toBeLessThanOrEqual(2);
        expect(
          Math.abs(afterTurn.y - start.y),
          `${game.id} turn y`
        ).toBeLessThanOrEqual(2);

        await playOneTurn(page, game.id);
        await page.waitForTimeout(200);
        await page.evaluate(() => window.scrollTo(0, 0));
        const afterSecond = await boardBox(page, game.id);
        expect(
          Math.abs(afterSecond.x - start.x),
          `${game.id} turn2 x`
        ).toBeLessThanOrEqual(2);
        expect(
          Math.abs(afterSecond.y - start.y),
          `${game.id} turn2 y`
        ).toBeLessThanOrEqual(2);
      }
    });
  });
}
