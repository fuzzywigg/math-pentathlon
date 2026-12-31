// Fab-a-Diffy Game Controller
// Manages game flow, AI, and UI updates

import type { FabADiffyState, Player } from './types';
import type { FractionOperation } from '../../core/fractions/types';
import {
  createInitialState,
  selectBar1,
  selectBar2,
  selectOperation,
  executeMove,
  clearSelection,
  passTurn,
  hasAnyValidMove,
} from './rules';
import {
  renderFractionBarPool,
  renderAnswerBoard,
  renderOperationSelector,
  renderScores,
  renderMoveHistory,
  injectFabStyles,
  getPlayerName,
} from './board-ui';
import { type AIDifficulty, applyAIMoveSteps } from './ai';
import { disposeFabAiWorker, getAIMoveAsync } from './ai-client';
import { tutorialManager } from '../../core/tutorial';
import { clearElement } from '../../core/dom-security';
import { fabADiffyTutorial } from './tutorial';
import { applyGameModeChrome, seatIcon } from '../../ui/player-colors';
import { markStatusLive } from '../../ui/board-a11y';
import { scrollBehaviorForMotion } from '../../ui/reduced-motion';
import {
  clearNullableTimeout,
  scheduleGenerationGated,
} from '../../ui/timeout-handle';

function syncOpponentChrome(isAI: boolean): void {
  const root = document.getElementById('app');
  if (!root) {
    return;
  }
  applyGameModeChrome(root, isAI ? 'human-vs-ai' : 'human-vs-human');
}

/** True while it is the computer's seat (including the think pause). */
function isComputerTurnPending(controller: FabGameController): boolean {
  return (
    controller.isAI &&
    controller.aiPlayer !== null &&
    controller.aiPlayer === controller.state.currentPlayer &&
    controller.state.phase !== 'gameOver' &&
    !controller.state.winner
  );
}

// =============================================================================
// Game Controller
// =============================================================================

export interface FabGameController {
  state: FabADiffyState;
  container: HTMLElement;
  isAI: boolean;
  aiPlayer: Player | null;
  aiDifficulty: AIDifficulty;
  update: () => void;
  newGame: (vsAI: boolean, difficulty?: AIDifficulty) => void;
}

/** Last initialized board container — used by startTutorial. */
let activeContainer: HTMLElement | null = null;
/** Invalidates in-flight worker replies after new game / destroy. */
let aiGeneration = 0;
/** Single pending AI think-delay timer — cleared on destroy / re-schedule. */
let aiTimer: ReturnType<typeof setTimeout> | null = null;

function clearAiTimer(): void {
  aiTimer = clearNullableTimeout(aiTimer);
}

/** Schedule AI work; no-ops if New Game / route leave invalidated the generation. */
function scheduleAI(fn: () => void, delayMs: number): void {
  scheduleGenerationGated(
    {
      clearTimer: clearAiTimer,
      setTimer: (t: ReturnType<typeof setTimeout> | null) => {
        aiTimer = t;
      },
      getGeneration: () => aiGeneration,
    },
    fn,
    delayMs
  );
}

/**
 * Initialize the game
 */
export function initGame(
  container: HTMLElement,
  vsAI: boolean = false,
  difficulty: AIDifficulty = 'medium'
): FabGameController {
  injectFabStyles();
  // Replacement mounts reuse the same container; drop the previous AI timer
  // and worker so a stale callback cannot repaint the abandoned game.
  aiGeneration += 1;
  clearAiTimer();
  activeContainer = container;
  disposeFabAiWorker();

  const controller: FabGameController = {
    state: createInitialState(),
    container,
    isAI: vsAI,
    aiPlayer: vsAI ? 'player2' : null,
    aiDifficulty: difficulty,
    update: () => {},
    newGame: () => {},
  };

  controller.update = () => {
    updateUI(controller);
  };
  controller.newGame = (nextVsAI: boolean, diff?: AIDifficulty) => {
    disposeFabAiWorker();
    aiGeneration += 1;
    clearAiTimer();
    controller.state = createInitialState();
    controller.isAI = nextVsAI;
    controller.aiPlayer = nextVsAI ? 'player2' : null;
    controller.aiDifficulty = diff || controller.aiDifficulty;
    syncOpponentChrome(nextVsAI);
    controller.update();
  };

  syncOpponentChrome(vsAI);
  controller.update();

  return controller;
}

/**
 * Update the UI
 */
function updateUI(controller: FabGameController): void {
  // Drop paints after destroyGame nulled the mount ref (remount safety).
  if (!activeContainer || controller.container !== activeContainer) {
    return;
  }

  const { container, state } = controller;
  const computerTurn = isComputerTurnPending(controller);
  const inputOpts = { allowInput: !computerTurn };
  container.innerHTML = '';

  // Main game area
  const gameArea = document.createElement('div');
  gameArea.className = 'fab-game-area';

  // Status bar
  const status = document.createElement('div');
  status.className = `fab-status ${state.currentPlayer}`;
  markStatusLive(status);

  if (state.winner) {
    status.textContent = `${seatIcon(state.winner)} ${getPlayerName(state.winner)} wins!`;
  } else if (computerTurn) {
    status.textContent = `${seatIcon(state.currentPlayer)} ${getPlayerName(state.currentPlayer)} (computer) is thinking…`;
  } else if (state.phase === 'selectingBar1') {
    status.textContent = `${seatIcon(state.currentPlayer)} ${getPlayerName(state.currentPlayer)}'s turn - Select first fraction bar`;
  } else if (state.phase === 'selectingBar2') {
    status.textContent = `${seatIcon(state.currentPlayer)} ${getPlayerName(state.currentPlayer)}'s turn - Select second fraction bar`;
  } else if (state.phase === 'selectingOperation') {
    status.textContent = `${seatIcon(state.currentPlayer)} ${getPlayerName(state.currentPlayer)}'s turn - Choose an operation`;
  } else if (state.phase === 'confirmingMove') {
    status.textContent = `${seatIcon(state.currentPlayer)} ${getPlayerName(state.currentPlayer)}'s turn - Select matching answer`;
  }

  gameArea.appendChild(status);

  // Scores
  gameArea.appendChild(renderScores(state));

  // Winner banner
  if (state.winner) {
    const banner = document.createElement('div');
    banner.className = 'fab-winner-banner';
    banner.textContent = `${getPlayerName(state.winner)} Wins! 🎉`;
    gameArea.appendChild(banner);
  }

  // Main layout
  const mainLayout = document.createElement('div');
  mainLayout.className = 'fab-main-layout';

  // Left side: fraction bars and operations
  const leftColumn = document.createElement('div');
  leftColumn.className = 'fab-left-column';

  // Fraction bar pool
  leftColumn.appendChild(
    renderFractionBarPool(
      state,
      (barId) => {
        handleBarClick(controller, barId);
      },
      inputOpts
    )
  );

  // Operation selector (when two bars selected)
  if (state.selectedBar1 && state.selectedBar2) {
    leftColumn.appendChild(
      renderOperationSelector(
        state,
        (op) => {
          handleOperationSelect(controller, op);
        },
        inputOpts
      )
    );
  }

  mainLayout.appendChild(leftColumn);

  // Right side: answer board and history
  const rightColumn = document.createElement('div');
  rightColumn.className = 'fab-right-column';

  rightColumn.appendChild(
    renderAnswerBoard(
      state,
      (answerId) => {
        handleAnswerClick(controller, answerId);
      },
      inputOpts
    )
  );

  if (state.moveHistory.length > 0) {
    rightColumn.appendChild(renderMoveHistory(state));
  }

  mainLayout.appendChild(rightColumn);
  gameArea.appendChild(mainLayout);

  // Controls
  const controls = document.createElement('div');
  controls.className = 'fab-controls';

  if ((state.selectedBar1 || state.selectedBar2) && !computerTurn) {
    const clearBtn = document.createElement('button');
    clearBtn.className = 'fab-btn fab-btn-secondary';
    clearBtn.textContent = 'Clear Selection';
    clearBtn.addEventListener('click', () => {
      if (isComputerTurnPending(controller)) {
        return;
      }
      controller.state = clearSelection(state);
      controller.update();
    });
    controls.appendChild(clearBtn);
  }

  if (!hasAnyValidMove(state) && !state.winner && !computerTurn) {
    const passBtn = document.createElement('button');
    passBtn.className = 'fab-btn fab-btn-secondary';
    passBtn.textContent = 'Pass Turn';
    passBtn.addEventListener('click', () => {
      if (isComputerTurnPending(controller)) {
        return;
      }
      controller.state = passTurn(state);
      controller.update();
    });
    controls.appendChild(passBtn);
  }

  // New Game lives only in shared header chrome (#new-game-btn + modal)
  if (controls.childElementCount > 0) {
    gameArea.appendChild(controls);
  }
  container.appendChild(gameArea);

  // Narrow layouts: bring matchable answers on-screen (reduced-motion aware).
  if (state.phase === 'confirmingMove') {
    requestAnimationFrame(() => {
      const match = container.querySelector(
        '.fab-answer-matchable'
      ) as HTMLElement | null;
      if (match && typeof match.scrollIntoView === 'function') {
        match.scrollIntoView({
          block: 'center',
          behavior: scrollBehaviorForMotion(),
        });
      }
    });
  }

  // AI turn
  if (computerTurn) {
    scheduleAI(() => {
      makeAIMove(controller);
    }, 800);
  }
}

/**
 * Handle bar click
 */
function handleBarClick(controller: FabGameController, barId: string): void {
  if (isComputerTurnPending(controller)) {
    return;
  }
  const { state } = controller;

  if (state.phase === 'selectingBar1') {
    controller.state = selectBar1(state, barId);
  } else if (state.phase === 'selectingBar2') {
    controller.state = selectBar2(state, barId);
  }

  controller.update();
}

/**
 * Handle operation selection
 */
function handleOperationSelect(
  controller: FabGameController,
  operation: FractionOperation
): void {
  if (isComputerTurnPending(controller)) {
    return;
  }
  controller.state = selectOperation(controller.state, operation);
  controller.update();
}

/**
 * Handle answer click
 */
function handleAnswerClick(
  controller: FabGameController,
  answerId: string
): void {
  if (isComputerTurnPending(controller)) {
    return;
  }

  if (controller.state.phase !== 'confirmingMove') {
    return;
  }

  controller.state = executeMove(controller.state, answerId);
  controller.update();
}

// =============================================================================
// AI Logic
// =============================================================================

/**
 * Make an AI move via worker search + validated applyAIMoveSteps (#12).
 * Async so Hard enumeration stays off the UI thread when Workers exist.
 */
function makeAIMove(controller: FabGameController): void {
  const { state, aiPlayer, aiDifficulty } = controller;

  if (state.phase === 'gameOver' || state.winner || !aiPlayer) {
    return;
  }

  const gen = ++aiGeneration;
  void (async () => {
    let move;
    try {
      move = await getAIMoveAsync(state, aiPlayer, aiDifficulty);
    } catch {
      move = null;
    }

    if (gen !== aiGeneration) {
      return;
    }
    if (controller.state !== state) {
      return;
    }

    controller.state = move ? applyAIMoveSteps(state, move) : passTurn(state);
    controller.update();
  })();
}

// =============================================================================
// Public API
// =============================================================================

/**
 * Create a new game vs human
 */
export function newGameVsHuman(container: HTMLElement): FabGameController {
  return initGame(container, false);
}

/**
 * Create a new game vs AI
 */
export function newGameVsAI(
  container: HTMLElement,
  difficulty: AIDifficulty = 'medium'
): FabGameController {
  return initGame(container, true, difficulty);
}

// Start the tutorial (Next-only; How-to modal remains available)
export function startTutorial(): void {
  if (!activeContainer) {
    return;
  }
  newGameVsHuman(activeContainer);

  const unsubscribe = tutorialManager.on((event) => {
    if (event.type === 'completed' || event.type === 'exited') {
      unsubscribe();
      if (event.type === 'completed' && activeContainer) {
        newGameVsHuman(activeContainer);
      }
    }
  });

  tutorialManager.start(fabADiffyTutorial);
}

// Check if tutorial is active
export function isTutorialActive(): boolean {
  return tutorialManager.getIsActive();
}

/** Tip-held destroy hook — cancel AI timer/worker and drop mount DOM/listeners. */
export function destroyGame(): void {
  aiGeneration += 1;
  clearAiTimer();
  disposeFabAiWorker();
  if (activeContainer) {
    clearElement(activeContainer);
  }
  activeContainer = null;
}
