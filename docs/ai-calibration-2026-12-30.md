# AI Calibration — 2026-12-30

Headless AI-vs-AI and AI-vs-random matrices across every game with an AI opponent.

## Method

- Engines: existing per-game AI modules under `src/games/*/ai.ts`
- Games per matchup: **12**
- Fixed base seed: `20261007` (match *i* uses seed `base + i * 1009`)
- RNG: mulberry32 via `createSeededRng` installed as `Math.random` for each game
- Search games (hex, queens-guards, fiar, fab-a-diffy): `deadlineMs=300` per decision (uncapped retry on null)
- Random opponent: uniform legal move where enumerated; else Easy policy as legal baseline
- Seat: policy under test is **player1**; opponent is **player2**
- Rules / scoring / end conditions: **unchanged**

## kings-quadraphages

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 0.0% | 0.0% | 100.0% | 60.0 | 12 |
| medium-vs-random | 50.0% | 8.3% | 41.7% | 51.3 | 12 |
| hard-vs-random | 100.0% | 0.0% | 0.0% | 20.5 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 0.0% | 58.3% | 41.7% | 44.4 | 12 |
| easy-vs-hard | 0.0% | 100.0% | 0.0% | 26.6 | 12 |
| medium-vs-easy | 83.3% | 0.0% | 16.7% | 43.0 | 12 |
| medium-vs-hard | 0.0% | 100.0% | 0.0% | 32.7 | 12 |
| hard-vs-easy | 100.0% | 0.0% | 0.0% | 22.5 | 12 |
| hard-vs-medium | 91.7% | 8.3% | 0.0% | 29.4 | 12 |

### Flags

- None (Hard ≥ Easy vs random; difficulty bands separable at 5pp).

## hex

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 100.0% | 0.0% | 0.0% | 36.3 | 12 |
| medium-vs-random | 100.0% | 0.0% | 0.0% | 35.5 | 12 |
| hard-vs-random | 100.0% | 0.0% | 0.0% | 42.0 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 83.3% | 16.7% | 0.0% | 44.5 | 12 |
| easy-vs-hard | 75.0% | 25.0% | 0.0% | 35.3 | 12 |
| medium-vs-easy | 75.0% | 25.0% | 0.0% | 28.9 | 12 |
| medium-vs-hard | 58.3% | 41.7% | 0.0% | 31.6 | 12 |
| hard-vs-easy | 66.7% | 33.3% | 0.0% | 28.8 | 12 |
| hard-vs-medium | 50.0% | 50.0% | 0.0% | 31.8 | 12 |

### Flags

- **indistinguishable**: hex: easy vs medium win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: hex: medium vs hard win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: hex: easy vs hard win rates indistinguishable (100.0% vs 100.0%) vs random

## star-track

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 58.3% | 41.7% | 0.0% | 5.6 | 12 |
| medium-vs-random | 100.0% | 0.0% | 0.0% | 5.0 | 12 |
| hard-vs-random | 100.0% | 0.0% | 0.0% | 5.0 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 25.0% | 75.0% | 0.0% | 6.4 | 12 |
| easy-vs-hard | 16.7% | 83.3% | 0.0% | 5.8 | 12 |
| medium-vs-easy | 100.0% | 0.0% | 0.0% | 5.7 | 12 |
| medium-vs-hard | 33.3% | 66.7% | 0.0% | 5.8 | 12 |
| hard-vs-easy | 100.0% | 0.0% | 0.0% | 5.0 | 12 |
| hard-vs-medium | 91.7% | 8.3% | 0.0% | 5.4 | 12 |

### Flags

- **indistinguishable**: star-track: medium vs hard win rates indistinguishable (100.0% vs 100.0%) vs random

## hex-a-gone

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 41.7% | 58.3% | 0.0% | 13.9 | 12 |
| medium-vs-random | 58.3% | 41.7% | 0.0% | 12.8 | 12 |
| hard-vs-random | 66.7% | 33.3% | 0.0% | 12.7 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 50.0% | 50.0% | 0.0% | 13.5 | 12 |
| easy-vs-hard | 41.7% | 58.3% | 0.0% | 13.4 | 12 |
| medium-vs-easy | 66.7% | 33.3% | 0.0% | 13.2 | 12 |
| medium-vs-hard | 16.7% | 83.3% | 0.0% | 12.2 | 12 |
| hard-vs-easy | 50.0% | 50.0% | 0.0% | 12.8 | 12 |
| hard-vs-medium | 16.7% | 83.3% | 0.0% | 12.2 | 12 |

### Flags

- None (Hard ≥ Easy vs random; difficulty bands separable at 5pp).

## calla

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 75.0% | 25.0% | 0.0% | 23.6 | 12 |
| medium-vs-random | 91.7% | 8.3% | 0.0% | 19.1 | 12 |
| hard-vs-random | 83.3% | 16.7% | 0.0% | 22.0 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 16.7% | 75.0% | 8.3% | 18.8 | 12 |
| easy-vs-hard | 0.0% | 100.0% | 0.0% | 17.0 | 12 |
| medium-vs-easy | 91.7% | 8.3% | 0.0% | 17.5 | 12 |
| medium-vs-hard | 16.7% | 83.3% | 0.0% | 22.9 | 12 |
| hard-vs-easy | 91.7% | 8.3% | 0.0% | 15.3 | 12 |
| hard-vs-medium | 50.0% | 50.0% | 0.0% | 20.6 | 12 |

### Flags

- None (Hard ≥ Easy vs random; difficulty bands separable at 5pp).

## fiar

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 100.0% | 0.0% | 0.0% | 17.0 | 12 |
| medium-vs-random | 91.7% | 8.3% | 0.0% | 44.3 | 12 |
| hard-vs-random | 100.0% | 0.0% | 0.0% | 37.2 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 66.7% | 33.3% | 0.0% | 20.2 | 12 |
| easy-vs-hard | 41.7% | 58.3% | 0.0% | 20.8 | 12 |
| medium-vs-easy | 41.7% | 58.3% | 0.0% | 18.4 | 12 |
| medium-vs-hard | 50.0% | 33.3% | 16.7% | 222.2 | 12 |
| hard-vs-easy | 33.3% | 66.7% | 0.0% | 20.3 | 12 |
| hard-vs-medium | 33.3% | 25.0% | 41.7% | 222.5 | 12 |

### Flags

- **indistinguishable**: fiar: easy vs hard win rates indistinguishable (100.0% vs 100.0%) vs random

## queens-guards

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 100.0% | 0.0% | 0.0% | 105.3 | 12 |
| medium-vs-random | 83.3% | 0.0% | 16.7% | 146.8 | 12 |
| hard-vs-random | 91.7% | 0.0% | 8.3% | 113.4 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 16.7% | 66.7% | 16.7% | 129.8 | 12 |
| easy-vs-hard | 33.3% | 50.0% | 16.7% | 191.3 | 12 |
| medium-vs-easy | 83.3% | 8.3% | 8.3% | 147.1 | 12 |
| medium-vs-hard | 25.0% | 50.0% | 25.0% | 207.2 | 12 |
| hard-vs-easy | 33.3% | 41.7% | 25.0% | 206.3 | 12 |
| hard-vs-medium | 33.3% | 33.3% | 33.3% | 206.3 | 12 |

### Flags

- **easy-beats-hard**: queens-guards: Easy win rate (100.0%) exceeds Hard (91.7%) vs random

## contig-60

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 33.3% | 58.3% | 8.3% | 29.4 | 12 |
| medium-vs-random | 58.3% | 41.7% | 0.0% | 30.3 | 12 |
| hard-vs-random | 75.0% | 25.0% | 0.0% | 29.4 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 16.7% | 75.0% | 8.3% | 30.5 | 12 |
| easy-vs-hard | 8.3% | 91.7% | 0.0% | 30.3 | 12 |
| medium-vs-easy | 66.7% | 33.3% | 0.0% | 28.1 | 12 |
| medium-vs-hard | 58.3% | 41.7% | 0.0% | 28.8 | 12 |
| hard-vs-easy | 66.7% | 33.3% | 0.0% | 28.1 | 12 |
| hard-vs-medium | 58.3% | 41.7% | 0.0% | 25.7 | 12 |

### Flags

- None (Hard ≥ Easy vs random; difficulty bands separable at 5pp).

## juggle

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 58.3% | 41.7% | 0.0% | 59.6 | 12 |
| medium-vs-random | 83.3% | 16.7% | 0.0% | 50.2 | 12 |
| hard-vs-random | 83.3% | 16.7% | 0.0% | 47.7 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 41.7% | 58.3% | 0.0% | 46.8 | 12 |
| easy-vs-hard | 33.3% | 66.7% | 0.0% | 45.5 | 12 |
| medium-vs-easy | 66.7% | 33.3% | 0.0% | 46.7 | 12 |
| medium-vs-hard | 50.0% | 50.0% | 0.0% | 41.7 | 12 |
| hard-vs-easy | 75.0% | 25.0% | 0.0% | 45.1 | 12 |
| hard-vs-medium | 50.0% | 50.0% | 0.0% | 41.8 | 12 |

### Flags

- **indistinguishable**: juggle: medium vs hard win rates indistinguishable (83.3% vs 83.3%) vs random

## fab-a-diffy

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 33.3% | 0.0% | 66.7% | 20.5 | 12 |
| medium-vs-random | 25.0% | 0.0% | 75.0% | 20.7 | 12 |
| hard-vs-random | 41.7% | 0.0% | 58.3% | 20.4 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 33.3% | 0.0% | 66.7% | 20.2 | 12 |
| easy-vs-hard | 58.3% | 0.0% | 41.7% | 20.4 | 12 |
| medium-vs-easy | 66.7% | 0.0% | 33.3% | 20.4 | 12 |
| medium-vs-hard | 25.0% | 0.0% | 75.0% | 20.4 | 12 |
| hard-vs-easy | 58.3% | 0.0% | 41.7% | 19.9 | 12 |
| hard-vs-medium | 66.7% | 0.0% | 33.3% | 20.2 | 12 |

### Flags

- None (Hard ≥ Easy vs random; difficulty bands separable at 5pp).

## sum-dominoes

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 50.0% | 50.0% | 0.0% | 14.3 | 12 |
| medium-vs-random | 50.0% | 50.0% | 0.0% | 14.3 | 12 |
| hard-vs-random | 50.0% | 50.0% | 0.0% | 14.3 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 66.7% | 33.3% | 0.0% | 14.3 | 12 |
| easy-vs-hard | 66.7% | 33.3% | 0.0% | 14.3 | 12 |
| medium-vs-easy | 58.3% | 41.7% | 0.0% | 14.2 | 12 |
| medium-vs-hard | 66.7% | 33.3% | 0.0% | 14.0 | 12 |
| hard-vs-easy | 58.3% | 41.7% | 0.0% | 14.2 | 12 |
| hard-vs-medium | 66.7% | 33.3% | 0.0% | 14.0 | 12 |

### Flags

- **indistinguishable**: sum-dominoes: easy vs medium win rates indistinguishable (50.0% vs 50.0%) vs random
- **indistinguishable**: sum-dominoes: medium vs hard win rates indistinguishable (50.0% vs 50.0%) vs random
- **indistinguishable**: sum-dominoes: easy vs hard win rates indistinguishable (50.0% vs 50.0%) vs random

## par-55

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 33.3% | 66.7% | 0.0% | 10.0 | 12 |
| medium-vs-random | 50.0% | 41.7% | 8.3% | 10.0 | 12 |
| hard-vs-random | 50.0% | 41.7% | 8.3% | 10.0 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 0.0% | 100.0% | 0.0% | 10.0 | 12 |
| easy-vs-hard | 0.0% | 100.0% | 0.0% | 10.0 | 12 |
| medium-vs-easy | 75.0% | 25.0% | 0.0% | 10.0 | 12 |
| medium-vs-hard | 25.0% | 66.7% | 8.3% | 10.0 | 12 |
| hard-vs-easy | 75.0% | 16.7% | 8.3% | 10.0 | 12 |
| hard-vs-medium | 33.3% | 66.7% | 0.0% | 10.0 | 12 |

### Flags

- **indistinguishable**: par-55: medium vs hard win rates indistinguishable (50.0% vs 50.0%) vs random

## ramrod

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 50.0% | 50.0% | 0.0% | 13.2 | 12 |
| medium-vs-random | 83.3% | 16.7% | 0.0% | 11.7 | 12 |
| hard-vs-random | 75.0% | 25.0% | 0.0% | 11.1 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 8.3% | 91.7% | 0.0% | 9.9 | 12 |
| easy-vs-hard | 8.3% | 91.7% | 0.0% | 9.1 | 12 |
| medium-vs-easy | 91.7% | 8.3% | 0.0% | 11.8 | 12 |
| medium-vs-hard | 16.7% | 83.3% | 0.0% | 10.7 | 12 |
| hard-vs-easy | 100.0% | 0.0% | 0.0% | 11.0 | 12 |
| hard-vs-medium | 50.0% | 50.0% | 0.0% | 12.5 | 12 |

### Flags

- None (Hard ≥ Easy vs random; difficulty bands separable at 5pp).

## kwatro-sinko

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 66.7% | 33.3% | 0.0% | 12.7 | 12 |
| medium-vs-random | 83.3% | 16.7% | 0.0% | 11.0 | 12 |
| hard-vs-random | 100.0% | 0.0% | 0.0% | 11.0 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 0.0% | 100.0% | 0.0% | 12.7 | 12 |
| easy-vs-hard | 8.3% | 91.7% | 0.0% | 12.4 | 12 |
| medium-vs-easy | 100.0% | 0.0% | 0.0% | 11.7 | 12 |
| medium-vs-hard | 58.3% | 41.7% | 0.0% | 10.8 | 12 |
| hard-vs-easy | 100.0% | 0.0% | 0.0% | 11.0 | 12 |
| hard-vs-medium | 100.0% | 0.0% | 0.0% | 10.7 | 12 |

### Flags

- None (Hard ≥ Easy vs random; difficulty bands separable at 5pp).

## prime-gold

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 0.0% | 0.0% | 100.0% | 400.0 | 12 |
| medium-vs-random | 0.0% | 0.0% | 100.0% | 370.7 | 12 |
| hard-vs-random | 0.0% | 0.0% | 100.0% | 400.0 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 0.0% | 0.0% | 100.0% | 192.0 | 12 |
| easy-vs-hard | 0.0% | 0.0% | 100.0% | 221.6 | 12 |
| medium-vs-easy | 0.0% | 0.0% | 100.0% | 280.9 | 12 |
| medium-vs-hard | 0.0% | 0.0% | 100.0% | 251.3 | 12 |
| hard-vs-easy | 0.0% | 0.0% | 100.0% | 221.0 | 12 |
| hard-vs-medium | 0.0% | 0.0% | 100.0% | 221.1 | 12 |

### Flags

- **indistinguishable**: prime-gold: easy vs medium win rates indistinguishable (0.0% vs 0.0%) vs random
- **indistinguishable**: prime-gold: medium vs hard win rates indistinguishable (0.0% vs 0.0%) vs random
- **indistinguishable**: prime-gold: easy vs hard win rates indistinguishable (0.0% vs 0.0%) vs random

## pent-em-in

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 50.0% | 50.0% | 0.0% | 15.2 | 12 |
| medium-vs-random | 50.0% | 50.0% | 0.0% | 15.0 | 12 |
| hard-vs-random | 33.3% | 66.7% | 0.0% | 15.0 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 41.7% | 58.3% | 0.0% | 15.1 | 12 |
| easy-vs-hard | 41.7% | 58.3% | 0.0% | 14.6 | 12 |
| medium-vs-easy | 50.0% | 50.0% | 0.0% | 14.8 | 12 |
| medium-vs-hard | 58.3% | 41.7% | 0.0% | 14.9 | 12 |
| hard-vs-easy | 50.0% | 50.0% | 0.0% | 15.2 | 12 |
| hard-vs-medium | 66.7% | 33.3% | 0.0% | 15.5 | 12 |

### Flags

- **easy-beats-hard**: pent-em-in: Easy win rate (50.0%) exceeds Hard (33.3%) vs random
- **indistinguishable**: pent-em-in: easy vs medium win rates indistinguishable (50.0% vs 50.0%) vs random

## frac-fact

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 58.3% | 16.7% | 25.0% | 10.0 | 12 |
| medium-vs-random | 91.7% | 0.0% | 8.3% | 10.0 | 12 |
| hard-vs-random | 100.0% | 0.0% | 0.0% | 10.0 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 16.7% | 83.3% | 0.0% | 10.0 | 12 |
| easy-vs-hard | 0.0% | 100.0% | 0.0% | 10.0 | 12 |
| medium-vs-easy | 83.3% | 8.3% | 8.3% | 10.0 | 12 |
| medium-vs-hard | 25.0% | 41.7% | 33.3% | 10.0 | 12 |
| hard-vs-easy | 100.0% | 0.0% | 0.0% | 10.0 | 12 |
| hard-vs-medium | 41.7% | 8.3% | 50.0% | 10.0 | 12 |

### Flags

- None (Hard ≥ Easy vs random; difficulty bands separable at 5pp).

## remainder-islands

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 100.0% | 0.0% | 0.0% | 24.0 | 12 |
| medium-vs-random | 100.0% | 0.0% | 0.0% | 24.0 | 12 |
| hard-vs-random | 100.0% | 0.0% | 0.0% | 24.0 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 50.0% | 50.0% | 0.0% | 24.0 | 12 |
| easy-vs-hard | 50.0% | 50.0% | 0.0% | 24.0 | 12 |
| medium-vs-easy | 50.0% | 50.0% | 0.0% | 24.0 | 12 |
| medium-vs-hard | 50.0% | 50.0% | 0.0% | 24.0 | 12 |
| hard-vs-easy | 50.0% | 50.0% | 0.0% | 24.0 | 12 |
| hard-vs-medium | 50.0% | 50.0% | 0.0% | 24.0 | 12 |

### Flags

- **indistinguishable**: remainder-islands: easy vs medium win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: remainder-islands: medium vs hard win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: remainder-islands: easy vs hard win rates indistinguishable (100.0% vs 100.0%) vs random

## fraction-pinball

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 66.7% | 0.0% | 33.3% | 20.0 | 12 |
| medium-vs-random | 100.0% | 0.0% | 0.0% | 20.0 | 12 |
| hard-vs-random | 100.0% | 0.0% | 0.0% | 20.0 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 8.3% | 83.3% | 8.3% | 20.0 | 12 |
| easy-vs-hard | 0.0% | 100.0% | 0.0% | 20.0 | 12 |
| medium-vs-easy | 91.7% | 0.0% | 8.3% | 20.0 | 12 |
| medium-vs-hard | 50.0% | 50.0% | 0.0% | 20.0 | 12 |
| hard-vs-easy | 100.0% | 0.0% | 0.0% | 20.0 | 12 |
| hard-vs-medium | 66.7% | 25.0% | 8.3% | 20.0 | 12 |

### Flags

- **indistinguishable**: fraction-pinball: medium vs hard win rates indistinguishable (100.0% vs 100.0%) vs random

## stars-bars

### AI vs random

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-random | 100.0% | 0.0% | 0.0% | 9.0 | 12 |
| medium-vs-random | 100.0% | 0.0% | 0.0% | 8.8 | 12 |
| hard-vs-random | 100.0% | 0.0% | 0.0% | 8.8 | 12 |

### AI vs AI

| Matchup | P1 win% | P2 win% | Draw% | Avg length | n |
|---|---:|---:|---:|---:|---:|
| easy-vs-medium | 33.3% | 66.7% | 0.0% | 8.5 | 12 |
| easy-vs-hard | 25.0% | 75.0% | 0.0% | 8.4 | 12 |
| medium-vs-easy | 91.7% | 8.3% | 0.0% | 8.9 | 12 |
| medium-vs-hard | 33.3% | 66.7% | 0.0% | 8.3 | 12 |
| hard-vs-easy | 83.3% | 16.7% | 0.0% | 8.7 | 12 |
| hard-vs-medium | 66.7% | 33.3% | 0.0% | 8.7 | 12 |

### Flags

- **indistinguishable**: stars-bars: easy vs medium win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: stars-bars: medium vs hard win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: stars-bars: easy vs hard win rates indistinguishable (100.0% vs 100.0%) vs random

## Summary flags

- **indistinguishable**: hex: easy vs medium win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: hex: medium vs hard win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: hex: easy vs hard win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: star-track: medium vs hard win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: fiar: easy vs hard win rates indistinguishable (100.0% vs 100.0%) vs random
- **easy-beats-hard**: queens-guards: Easy win rate (100.0%) exceeds Hard (91.7%) vs random
- **indistinguishable**: juggle: medium vs hard win rates indistinguishable (83.3% vs 83.3%) vs random
- **indistinguishable**: sum-dominoes: easy vs medium win rates indistinguishable (50.0% vs 50.0%) vs random
- **indistinguishable**: sum-dominoes: medium vs hard win rates indistinguishable (50.0% vs 50.0%) vs random
- **indistinguishable**: sum-dominoes: easy vs hard win rates indistinguishable (50.0% vs 50.0%) vs random
- **indistinguishable**: par-55: medium vs hard win rates indistinguishable (50.0% vs 50.0%) vs random
- **indistinguishable**: prime-gold: easy vs medium win rates indistinguishable (0.0% vs 0.0%) vs random
- **indistinguishable**: prime-gold: medium vs hard win rates indistinguishable (0.0% vs 0.0%) vs random
- **indistinguishable**: prime-gold: easy vs hard win rates indistinguishable (0.0% vs 0.0%) vs random
- **easy-beats-hard**: pent-em-in: Easy win rate (50.0%) exceeds Hard (33.3%) vs random
- **indistinguishable**: pent-em-in: easy vs medium win rates indistinguishable (50.0% vs 50.0%) vs random
- **indistinguishable**: remainder-islands: easy vs medium win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: remainder-islands: medium vs hard win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: remainder-islands: easy vs hard win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: fraction-pinball: medium vs hard win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: stars-bars: easy vs medium win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: stars-bars: medium vs hard win rates indistinguishable (100.0% vs 100.0%) vs random
- **indistinguishable**: stars-bars: easy vs hard win rates indistinguishable (100.0% vs 100.0%) vs random

## Notes

- Heuristic tuning is only warranted when a level is clearly broken (Easy ≫ Hard or collapsed bands).
- Unit guard: `tests/unit/ai-calibration-difficulty-order.test.ts` asserts Hard ≥ Easy on a small seeded sample per game.
- Generated in 3959.2s via `npx vite-node scripts/run-ai-calibration.ts`.

## Bounded sample and proposed tuning

This run used 12 games per matchup and a 150ms search deadline so the suite could finish.
No bot heuristics, mechanics, or scoring were changed. n=12 is too small to retune from.

Skill gap that already looks real:

- Kings and Quadraphages: Easy drew every game vs random. Hard won every game vs random and every head-to-head vs Easy.
- Star Track, Calla, Ramrod, Kwatro-Sinko, Frac Fact, and Fraction Pinball: Hard beat Easy in head-to-head play.
- Hex: every level beat random 100%. Easy beat Hard 75% when Easy sat first. The 150ms deadline may be cutting Hard search short.

Flags that need a larger sample before any change:

- Queens and Guards: Easy 100% vs Hard 91.7% vs random is one game out of 12. Head-to-head Hard did not dominate.
- Pent'em In: Hard won 33.3% vs random and Easy won 50%. Head-to-head was close.
- Sum Dominoes: every level won 50% vs random.
- Prime Gold: every matchup drew, and vs random the games hit the 400-ply cap.
- Fab-a-Diffy: player 2 never won an AI vs AI game in this sample. Draws were common.

First-player notes:

- FIAR Hard beat Easy 58.3% when Hard sat second, but Easy beat Hard 66.7% when Easy sat second. Seat and deadline both matter.
- Remainder Islands Easy vs Hard split 50/50 in both seat orders.

Proposed next step, still without changing bots:

1. Re-run Hex, FIAR, Queens and Guards, and Pent'em In at 80 games with the usual 300ms deadline.
2. Inspect Prime Gold for a 400-ply stall and Fab-a-Diffy for the missing player-2 wins.
3. Leave Easy, Medium, and Hard weights unchanged until that larger sample agrees.
