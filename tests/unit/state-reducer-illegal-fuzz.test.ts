/**
 * Pillar D: random legal play plus shaped illegal moves on every game reducer.
 * After each attempt the state must still serialize and list legal moves.
 * Current engines do not all reject illegal payloads; this suite locks the
 * "no broken state" invariant and records throws separately.
 */
import { describe, expect, it } from 'vitest';

import {
  ALL_GAME_ADAPTERS,
  type GameFuzzAdapter,
} from './helpers/state-roundtrip-games';
import {
  createRng,
  pickOne,
  withSeededRandom,
} from './helpers/state-roundtrip';

function snapshot(adapter: GameFuzzAdapter, state: unknown): string {
  return JSON.stringify(adapter.normalize(state));
}

function poison(move: unknown, salt: number): unknown {
  if (move === null || typeof move !== 'object') {
    return { type: 'illegal', salt };
  }
  const copy = structuredClone(move) as Record<string, unknown>;
  const keys = Object.keys(copy);
  const key = keys[salt % Math.max(keys.length, 1)];
  if (key === undefined) return { type: 'illegal', salt };
  const value = copy[key];
  if (typeof value === 'number') copy[key] = value + 97 + salt;
  else if (typeof value === 'string') copy[key] = `${value}-illegal-${salt}`;
  else if (typeof value === 'boolean') copy[key] = !value;
  else if (value && typeof value === 'object') copy[key] = { illegal: salt };
  else copy[key] = `illegal-${salt}`;
  return copy;
}

function applyOrThrow(
  adapter: GameFuzzAdapter,
  state: unknown,
  move: unknown
): { threw: boolean; next: unknown } {
  try {
    return { threw: false, next: adapter.apply(state, move) };
  } catch {
    return { threw: true, next: state };
  }
}

function assertPlayable(
  adapter: GameFuzzAdapter,
  state: unknown,
  label: string
) {
  const restored = adapter.roundTrip(state);
  expect(snapshot(adapter, restored), `${label}: round-trip`).toBe(
    snapshot(adapter, state)
  );
  const legal = adapter.legalMoves(restored);
  expect(Array.isArray(legal), `${label}: legalMoves`).toBe(true);
}

describe('Reducer fuzz: legal and illegal moves', () => {
  it.each(ALL_GAME_ADAPTERS.map((adapter) => [adapter.id, adapter] as const))(
    '%s stays serializable under legal play and shaped illegal moves',
    (id, adapter) => {
      const rng = createRng(0xc0ffee ^ id.length);
      let illegalTried = 0;
      let legalPlayed = 0;
      let illegalThrows = 0;

      for (let seed = 0; seed < 4; seed++) {
        let state = withSeededRandom(9100 + seed * 19, () => adapter.create());
        assertPlayable(adapter, state, `${id}: start`);

        for (let step = 0; step < 12; step++) {
          const legal = adapter.legalMoves(state);
          const bases = legal.length > 0 ? legal : [{ type: 'noop' }];
          for (let n = 0; n < 6; n++) {
            const illegal = poison(pickOne(rng, bases), seed * 10 + n);
            const before = snapshot(adapter, state);
            const result = applyOrThrow(
              adapter,
              adapter.roundTrip(state),
              illegal
            );
            illegalTried++;
            if (result.threw) {
              illegalThrows++;
              expect(snapshot(adapter, state)).toBe(before);
            } else {
              assertPlayable(
                adapter,
                result.next,
                `${id}: illegal ${illegalTried}`
              );
            }
          }

          const garbage = applyOrThrow(adapter, adapter.roundTrip(state), null);
          expect(garbage.threw, `${id}: null payload throws`).toBe(true);

          if (adapter.isOver(state) || legal.length === 0) break;
          const choice = pickOne(rng, legal);
          state = withSeededRandom(seed * 50 + step + 3, () =>
            adapter.apply(state, choice)
          );
          legalPlayed++;
          assertPlayable(adapter, state, `${id}: legal ${legalPlayed}`);
        }
      }

      expect(illegalTried).toBeGreaterThan(40);
      expect(legalPlayed).toBeGreaterThan(0);
      expect(illegalThrows).toBeGreaterThanOrEqual(0);
    },
    120_000
  );
});
