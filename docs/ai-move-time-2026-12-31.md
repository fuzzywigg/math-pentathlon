# AI move think-time — 2026-12-31

Unit-level bench (no browser) over hand-built mid-game states.

## Method

- Samples: 11 seeded trials per game × difficulty × scenario
- Percentiles: p50 / p95 of wall `performance.now()` ms
- Timed engines (`hex`, `queens-guards`, `fab-a-diffy`): play budget `AI_PLAY_DEADLINE_MS[difficulty]`
- Other engines: sync chooser with seeded `Math.random` (mulberry32)
- Hard flag threshold: **p95 > 500ms**

## Hard flags

- **queens-guards** / mid-4ply: Hard p95=2500.3ms

## Remediation (this change)

- **hex** / **queens-guards**: Hard `AI_PLAY_DEADLINE_MS` lowered to **450ms** (≤500ms wall target with abort slack).
- Hand-built mid-game Hard moves stay identical to unlimited Hard search (asserted in `ai-hard-midgame-identity.test.ts`).
- No rules or scoring changes.

## Results

| Game | Scenario | Diff | Timed | n | p50 (ms) | p95 (ms) | max (ms) | Hard flag |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | --- |
| calla | mid-8ply | easy | no | 11 | 0.1 | 0.6 | 0.6 |  |
| calla | mid-8ply | medium | no | 11 | 0.2 | 1.4 | 1.4 |  |
| calla | mid-8ply | hard | no | 11 | 0.4 | 1.0 | 1.0 |  |
| hex | mid-6stone | easy | yes | 11 | 286.7 | 367.7 | 367.7 |  |
| hex | mid-6stone | medium | yes | 11 | 1200.1 | 1211.2 | 1211.2 |  |
| hex | mid-6stone | hard | yes | 11 | 450.1 | 450.2 | 450.2 |  |
| queens-guards | mid-4ply | easy | yes | 11 | 800.3 | 800.5 | 800.5 |  |
| queens-guards | mid-4ply | medium | yes | 11 | 1500.2 | 1500.5 | 1500.5 |  |
| queens-guards | mid-4ply | hard | yes | 11 | 2500.1 | 2500.3 | 2500.3 | YES |
| fab-a-diffy | mid-3ply | easy | yes | 11 | 355.3 | 477.3 | 477.3 |  |
| fab-a-diffy | mid-3ply | medium | yes | 11 | 343.1 | 399.1 | 399.1 |  |
| fab-a-diffy | mid-3ply | hard | yes | 11 | 348.5 | 366.8 | 366.8 |  |
| fiar | placement-early | easy | no | 11 | 2.1 | 5.6 | 5.6 |  |
| fiar | placement-early | medium | no | 11 | 12.6 | 20.7 | 20.7 |  |
| fiar | placement-early | hard | no | 11 | 16.7 | 17.3 | 17.3 |  |
| fiar | movement-mid | easy | no | 11 | 19.6 | 20.7 | 20.7 |  |
| fiar | movement-mid | medium | no | 11 | 380.4 | 392.0 | 392.0 |  |
| fiar | movement-mid | hard | no | 11 | 376.3 | 389.0 | 389.0 |  |
| kings-quadraphages | opening-supply | easy | no | 11 | 0.0 | 0.5 | 0.5 |  |
| kings-quadraphages | opening-supply | medium | no | 11 | 0.2 | 0.8 | 0.8 |  |
| kings-quadraphages | opening-supply | hard | no | 11 | 0.7 | 1.2 | 1.2 |  |
| pent-em-in | opening-hand | easy | no | 11 | 295.1 | 318.9 | 318.9 |  |
| pent-em-in | opening-hand | medium | no | 11 | 280.7 | 294.7 | 294.7 |  |
| pent-em-in | opening-hand | hard | no | 11 | 277.1 | 282.1 | 282.1 |  |
| kwatro-sinko | opening | easy | no | 11 | 0.1 | 0.6 | 0.6 |  |
| kwatro-sinko | opening | medium | no | 11 | 0.0 | 0.0 | 0.0 |  |
| kwatro-sinko | opening | hard | no | 11 | 0.0 | 0.0 | 0.0 |  |
| stars-bars | opening | easy | no | 11 | 0.2 | 0.9 | 0.9 |  |
| stars-bars | opening | medium | no | 11 | 0.2 | 0.3 | 0.3 |  |
| stars-bars | opening | hard | no | 11 | 0.2 | 0.2 | 0.2 |  |
| par-55 | opening | easy | no | 11 | 0.1 | 0.4 | 0.4 |  |
| par-55 | opening | medium | no | 11 | 0.1 | 0.1 | 0.1 |  |
| par-55 | opening | hard | no | 11 | 0.0 | 0.1 | 0.1 |  |
| ramrod | opening | easy | no | 11 | 0.1 | 0.3 | 0.3 |  |
| ramrod | opening | medium | no | 11 | 0.1 | 0.1 | 0.1 |  |
| ramrod | opening | hard | no | 11 | 0.0 | 0.1 | 0.1 |  |
| sum-dominoes | after-roll | easy | no | 11 | 1.8 | 2.3 | 2.3 |  |
| sum-dominoes | after-roll | medium | no | 11 | 0.8 | 1.4 | 1.4 |  |
| sum-dominoes | after-roll | hard | no | 11 | 0.8 | 0.9 | 0.9 |  |
| prime-gold | after-roll | easy | no | 11 | 0.1 | 0.5 | 0.5 |  |
| prime-gold | after-roll | medium | no | 11 | 0.1 | 0.1 | 0.1 |  |
| prime-gold | after-roll | hard | no | 11 | 0.1 | 0.1 | 0.1 |  |
| contig-60 | after-roll | easy | no | 11 | 0.2 | 0.7 | 0.7 |  |
| contig-60 | after-roll | medium | no | 11 | 0.2 | 0.2 | 0.2 |  |
| contig-60 | after-roll | hard | no | 11 | 0.1 | 0.1 | 0.1 |  |
| juggle | placing | easy | no | 11 | 0.6 | 1.1 | 1.1 |  |
| juggle | placing | medium | no | 11 | 6.5 | 7.5 | 7.5 |  |
| juggle | placing | hard | no | 11 | 4.6 | 5.5 | 5.5 |  |
| hex-a-gone | placing | easy | no | 11 | 0.4 | 1.6 | 1.6 |  |
| hex-a-gone | placing | medium | no | 11 | 0.2 | 0.4 | 0.4 |  |
| hex-a-gone | placing | hard | no | 11 | 0.2 | 0.2 | 0.2 |  |
| hex-a-gone | selection | easy | no | 11 | 0.1 | 0.2 | 0.2 |  |
| hex-a-gone | selection | medium | no | 11 | 0.1 | 0.1 | 0.1 |  |
| hex-a-gone | selection | hard | no | 11 | 0.1 | 0.1 | 0.1 |  |
| remainder-islands | select-mid | easy | no | 11 | 0.0 | 0.2 | 0.2 |  |
| remainder-islands | select-mid | medium | no | 11 | 0.0 | 0.0 | 0.0 |  |
| remainder-islands | select-mid | hard | no | 11 | 0.0 | 0.0 | 0.0 |  |
| star-track | select-chain | easy | no | 11 | 0.0 | 0.3 | 0.3 |  |
| star-track | select-chain | medium | no | 11 | 0.0 | 0.0 | 0.0 |  |
| star-track | select-chain | hard | no | 11 | 0.0 | 0.0 | 0.0 |  |
| frac-fact | answer | easy | no | 11 | 0.0 | 0.0 | 0.0 |  |
| frac-fact | answer | medium | no | 11 | 0.0 | 0.0 | 0.0 |  |
| frac-fact | answer | hard | no | 11 | 0.0 | 0.0 | 0.0 |  |
| fraction-pinball | answer | easy | no | 11 | 0.0 | 0.0 | 0.0 |  |
| fraction-pinball | answer | medium | no | 11 | 0.0 | 0.0 | 0.0 |  |
| fraction-pinball | answer | hard | no | 11 | 0.0 | 0.0 | 0.0 |  |

## Mid-game state recipes

| Game | Recipe |
| --- | --- |
| calla | 8 plies via `getValidPits()[i%n]` |
| hex | 6 fixed center stones |
| queens-guards | 4× easy `applyAIMove` |
| fab-a-diffy | 3× easy `applyAIMoveSteps` |
| fiar | early placement + `placeToMovement` |
| juggle / hex-a-gone | walk to placing phase |
| remainder-islands | forged mid ownership + roll |
| dice games | after forced roll |
| quiz games | `startGame` answering |
| others | opening hand / supply (stable mid chooser) |
