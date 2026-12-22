/**
 * Wave 58 leftover after #275 — Sum Dominoes draw (null winner) terminal UI.
 * Tests-only. Banner presence is structural; do not pin status copy.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { newGameVsHuman } from '../../src/games/sum-dominoes/game-controller';

afterEach(() => {
  document.body.innerHTML = '';
  document.getElementById('sd-styles')?.remove();
});

describe('Wave 58 sum — null winner draw banner', () => {
  it('gameOver with null winner mounts a result banner and non-empty status', () => {
    const root = document.createElement('div');
    document.body.appendChild(root);
    const ctrl = newGameVsHuman(root);
    ctrl.state = {
      ...ctrl.state,
      phase: 'gameOver',
      winner: null,
    };
    ctrl.update();
    expect(root.querySelector('.sd-winner-banner')).toBeTruthy();
    expect(
      (root.querySelector('.sd-status')?.textContent ?? '').length
    ).toBeGreaterThan(0);
  });
});
