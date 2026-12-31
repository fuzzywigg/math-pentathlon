// Sum Dominoes & Dice Game Controller
// Manages game flow, AI, and UI updates

import type { SumDominoesState, Player, BoardPosition } from './types';
import {
  createInitialState,
  doRollDice,
  selectDomino,
  placeDomino,
  passTurn,
} from './rules';
import { type AIDifficulty, getAIMove } from './ai';
import {
  renderBoard,
  renderHand,
  renderDice,
  injectSDStyles,
  getPlayerName,
} from './board-ui';
import { tutorialManager } from '../../core/tutorial';
import { clearElement } from '../../core/dom-security';
import { sumDominoesTutorial } from './tutorial';
import { applyGameModeChrome, seatIcon } from '../../ui/player-colors';
import {
  captureFocusedCell,
  restoreGridFocus,
  markStatusLive,
} from '../../ui/board-a11y';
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
function isComputerTurnPending(controller: SDGameController): boolean {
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

export interface SDGameController {
  state: SumDominoesState;
  container: HTMLElement;
  isAI: boolean;
  aiPlayer: Player | null;
  aiDifficulty: AIDifficulty;
  update: () => void;
  newGame: (vsAI: boolean, difficulty?: AIDifficulty) => void;
}

/** Last initialized board container — used by startTutorial. */
let activeContainer: HTMLElement | null = null;
/** Invalidates nested AI setTimeouts after route leave / new game. */
let aiGeneration = 0;
/** Single pending AI timer — cleared on destroy / re-schedule. */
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
): SDGameController {
  injectSDStyles();
  // Replacement mounts reuse the same container; drop the previous AI timer
  // so a stale callback cannot repaint the abandoned game.
  aiGeneration += 1;
  clearAiTimer();
  activeContainer = container;

  const controller: SDGameController = {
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
function updateUI(controller: SDGameController): void {
  // Drop paints after destroyGame nulled the mount ref (remount safety).
  if (!activeContainer || controller.container !== activeContainer) {
    return;
  }

  const { container, state } = controller;
  const previousFocus = captureFocusedCell(container);
  const computerTurn = isComputerTurnPending(controller);
  container.innerHTML = '';

  // Main game area
  const gameArea = document.createElement('div');
  gameArea.className = 'sd-game-area';

  // Status
  const status = document.createElement('div');
  status.className = `sd-status ${state.currentPlayer}`;
  markStatusLive(status);

  if (state.phase === 'gameOver' && state.winner) {
    status.textContent = `${seatIcon(state.winner)} ${getPlayerName(state.winner)} wins!`;
  } else if (state.phase === 'gameOver') {
    status.textContent = "It's a Draw!";
  } else if (computerTurn) {
    status.textContent = `${seatIcon(state.currentPlayer)} ${getPlayerName(state.currentPlayer)} (computer) is thinking…`;
  } else if (state.phase === 'rolling') {
    status.textContent = `${seatIcon(state.currentPlayer)} ${getPlayerName(state.currentPlayer)}'s turn - Roll the dice`;
  } else if (state.phase === 'placing') {
    if (state.selectedDomino) {
      status.textContent = `${seatIcon(state.currentPlayer)} ${getPlayerName(state.currentPlayer)} - Click a valid position to place`;
    } else {
      status.textContent = `${seatIcon(state.currentPlayer)} ${getPlayerName(state.currentPlayer)} - Select a domino to play`;
    }
  } else if (state.phase === 'passing') {
    status.textContent = `${seatIcon(state.currentPlayer)} ${getPlayerName(state.currentPlayer)} cannot play - must pass`;
  }

  gameArea.appendChild(status);

  // Winner / draw banner — terminal phase is independent of a non-null winner
  if (state.winner) {
    const banner = document.createElement('div');
    banner.className = 'sd-winner-banner game-winner-banner';
    banner.textContent = `${seatIcon(state.winner)} ${getPlayerName(state.winner)} Wins! 🎉`;
    gameArea.appendChild(banner);
  } else if (state.phase === 'gameOver') {
    const banner = document.createElement('div');
    banner.className = 'sd-winner-banner game-winner-banner';
    banner.textContent = "It's a Draw!";
    gameArea.appendChild(banner);
  }

  // Dice area — hide human Roll while the computer seat is pending
  if (computerTurn && state.phase === 'rolling' && !state.currentDice) {
    const wait = document.createElement('div');
    wait.className = 'sd-computer-thinking';
    wait.textContent = 'Computer is thinking…';
    gameArea.appendChild(wait);
  } else {
    gameArea.appendChild(
      renderDice(
        state.currentDice,
        () => {
          handleRoll(controller);
        },
        state.phase === 'rolling' && !state.winner && !computerTurn
      )
    );
  }

  // Main layout
  const mainLayout = document.createElement('div');
  mainLayout.className = 'sd-main-layout';

  // Player 1 hand
  const p1Container = document.createElement('div');
  const p1Label = document.createElement('div');
  p1Label.className = 'sd-hand-label player1';
  p1Label.textContent = `${seatIcon('player1')} Blue (${state.hands.player1.length} left)`;
  p1Container.appendChild(p1Label);
  p1Container.appendChild(
    renderHand(
      state,
      'player1',
      (id) => {
        handleDominoClick(controller, id);
      },
      {
        allowInput: !computerTurn,
      }
    )
  );

  // Board
  const board = renderBoard(
    state,
    (pos, orientation) => {
      handleCellClick(controller, pos, orientation);
    },
    { allowInput: !computerTurn }
  );

  // Player 2 hand
  const p2Container = document.createElement('div');
  const p2Label = document.createElement('div');
  p2Label.className = 'sd-hand-label player2';
  p2Label.textContent = `${seatIcon('player2')} Red (${state.hands.player2.length} left)`;
  p2Container.appendChild(p2Label);
  p2Container.appendChild(
    renderHand(
      state,
      'player2',
      (id) => {
        handleDominoClick(controller, id);
      },
      {
        allowInput: !computerTurn,
      }
    )
  );

  mainLayout.appendChild(p1Container);
  mainLayout.appendChild(board);
  mainLayout.appendChild(p2Container);

  gameArea.appendChild(mainLayout);

  // Controls
  const controls = document.createElement('div');
  controls.className = 'sd-controls';

  if (state.phase === 'passing' && !computerTurn) {
    const passBtn = document.createElement('button');
    passBtn.className = 'sd-pass-btn';
    passBtn.textContent = 'Pass Turn';
    passBtn.addEventListener('click', () => {
      handlePass(controller);
    });
    controls.appendChild(passBtn);
  }

  // New Game lives only in shared header chrome (#new-game-btn + modal)
  if (controls.childElementCount > 0) {
    gameArea.appendChild(controls);
  }
  container.appendChild(gameArea);
  restoreGridFocus(container, previousFocus);

  // AI turn
  if (computerTurn) {
    scheduleAI(() => {
      makeAIMove(controller);
    }, 800);
  }
}

/**
 * Handle dice roll
 */
function handleRoll(controller: SDGameController): void {
  if (isComputerTurnPending(controller)) {
    return;
  }

  if (tutorialManager.getIsActive()) {
    tutorialManager.handleAction('click', { selector: '.sd-roll-btn' });
  }

  controller.state = doRollDice(controller.state);
  controller.update();

  if (tutorialManager.getIsActive()) {
    tutorialManager.refreshHighlight();
  }
}

/**
 * Handle domino selection
 */
function handleDominoClick(
  controller: SDGameController,
  dominoId: string
): void {
  if (isComputerTurnPending(controller)) {
    return;
  }
  controller.state = selectDomino(controller.state, dominoId);
  controller.update();
}

/**
 * Handle cell click for placement
 */
function handleCellClick(
  controller: SDGameController,
  position: BoardPosition,
  orientation: 'horizontal' | 'vertical'
): void {
  if (isComputerTurnPending(controller)) {
    return;
  }
  controller.state = placeDomino(controller.state, position, orientation);
  controller.update();
}

/**
 * Handle pass
 */
function handlePass(controller: SDGameController): void {
  if (isComputerTurnPending(controller)) {
    return;
  }
  controller.state = passTurn(controller.state);
  controller.update();
}

// =============================================================================
// AI Logic
// =============================================================================

/**
 * Make an AI move using the AI module
 */
function makeAIMove(controller: SDGameController): void {
  const { state, aiPlayer, aiDifficulty } = controller;

  if (state.phase === 'gameOver' || state.winner || !aiPlayer) {
    return;
  }

  // Roll dice if needed
  if (state.phase === 'rolling') {
    controller.state = doRollDice(state);
    controller.update();
    scheduleAI(() => {
      makeAIMove(controller);
    }, 600);
    return;
  }

  // Pass if needed
  if (state.phase === 'passing') {
    controller.state = passTurn(state);
    controller.update();
    return;
  }

  // Get AI move from the module
  if (state.phase === 'placing' && state.currentDice) {
    const move = getAIMove(state, aiPlayer, aiDifficulty);

    if (move) {
      let newState = selectDomino(state, move.dominoId);
      newState = placeDomino(newState, move.position, move.orientation);
      controller.state = newState;
      controller.update();
    }
  }
}

// =============================================================================
// Public API
// =============================================================================

/**
 * Create a new game vs human
 */
export function newGameVsHuman(container: HTMLElement): SDGameController {
  return initGame(container, false);
}

/**
 * Create a new game vs AI
 */
export function newGameVsAI(
  container: HTMLElement,
  difficulty: AIDifficulty = 'medium'
): SDGameController {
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

  tutorialManager.start(sumDominoesTutorial);
}

// Check if tutorial is active
export function isTutorialActive(): boolean {
  return tutorialManager.getIsActive();
}

/** Tip-held destroy hook — cancel AI timers and drop mount DOM/listeners. */
export function destroyGame(): void {
  aiGeneration += 1;
  clearAiTimer();
  if (activeContainer) {
    clearElement(activeContainer);
  }
  activeContainer = null;
}
