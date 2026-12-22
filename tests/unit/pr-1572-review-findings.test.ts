/**
 * Structural coverage for PR #1572 Codex findings:
 * Sum Dominoes replacement AI cancel + draw terminal UI,
 * Fab-a-Diffy input lock on the computer seat.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  initGame as initSumGame,
  destroyGame as destroySumGame,
} from '../../src/games/sum-dominoes/game-controller';
import {
  initGame as initFabGame,
  destroyGame as destroyFabGame,
} from '../../src/games/fab-a-diffy/game-controller';
import { mountAppShell } from './helpers/dom';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  destroySumGame();
  destroyFabGame();
  document.body.innerHTML = '';
  document.getElementById('sd-styles')?.remove();
  document.getElementById('fab-styles')?.remove();
});

describe('PR 1572 — Sum Dominoes controller replacement', () => {
  it('drops a pending computer callback when initGame replaces the mount', () => {
    vi.useFakeTimers();
    const container = mountAppShell();
    const abandoned = initSumGame(container, true, 'easy');
    abandoned.state = {
      ...abandoned.state,
      currentPlayer: 'player2',
      phase: 'rolling',
      currentDice: null,
      winner: null,
    };
    abandoned.update();

    const replacement = initSumGame(container, false);
    const historyBefore = replacement.state.moveHistory.length;
    vi.advanceTimersByTime(2000);

    expect(replacement.isAI).toBe(false);
    expect(replacement.state.currentPlayer).toBe('player1');
    expect(replacement.state.currentDice).toBeNull();
    expect(replacement.state.moveHistory.length).toBe(historyBefore);
    expect(container.querySelector('.sd-roll-btn')).toBeTruthy();
    expect(container.querySelector('.sd-computer-thinking')).toBeNull();
  });
});

describe('PR 1572 — Sum Dominoes draw terminal state', () => {
  it('renders a finished draw instead of a blank or thinking status', () => {
    const container = mountAppShell();
    const ctrl = initSumGame(container, true, 'easy');
    ctrl.state = {
      ...ctrl.state,
      currentPlayer: 'player2',
      phase: 'gameOver',
      winner: null,
      passCount: 2,
    };
    ctrl.update();

    expect(container.querySelector('.sd-winner-banner')).toBeTruthy();
    expect(
      container.querySelector('.sd-status')?.textContent?.length
    ).toBeGreaterThan(0);
    expect(container.querySelector('.sd-computer-thinking')).toBeNull();
  });
});

describe('PR 1572 — Fab-a-Diffy computer-turn input lock', () => {
  it('ignores bar selection while the computer seat is pending', () => {
    vi.useFakeTimers();
    const container = mountAppShell();
    const ctrl = initFabGame(container, true, 'easy');
    ctrl.state = {
      ...ctrl.state,
      currentPlayer: 'player2',
      phase: 'selectingBar1',
      winner: null,
    };
    ctrl.update();

    const bar = container.querySelector('[data-bar-id]') as HTMLElement | null;
    expect(bar).toBeTruthy();
    bar!.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(ctrl.state.selectedBar1).toBeNull();
    expect(ctrl.state.phase).toBe('selectingBar1');
    expect(ctrl.state.currentPlayer).toBe('player2');
    expect(container.querySelector('.fab-bar-selected')).toBeNull();
  });
});
