# Reducer fuzz notes, 2026-12-30

Headless probe of every game adapter in `tests/unit/helpers/state-roundtrip-games.ts`.
Each game played 8 seeds, up to 20 legal steps, and 8 shaped illegal payloads per step.
A payload was built by copying a legal move and corrupting one field.

The committed suite is `tests/unit/state-reducer-illegal-fuzz.test.ts`. It checks that
legal play and shaped illegal attempts leave a serializable state whose `legalMoves`
still returns an array. It does not change rules, scoring, or bot heuristics.

## Findings

- Every adapter throws when `apply` receives `null`. The throw happens while reading
  a field such as `type` or `row`. The prior state is left unchanged because the
  adapter never returns.
- Hex rejected every shaped illegal payload in this sample: 1224 rejected, 0 accepted,
  0 throws.
- Star Track threw on 192 of 832 shaped payloads. Stars and Bars threw on 376 of 816.
  Those throws are adapter or rules exceptions, not a returned unchanged state.
- Several adapters ignore an unknown `type` and still apply the remaining fields.
  Calla is one example: changing `type` while leaving `pit` intact can still play
  that pit. Those cases are counted as accepted below, so the accepted column is
  an upper bound on true illegal accepts, not a confirmed rules bug.
- Frac Fact changed phase when a legal answer choice was replaced with
  `{ "illegal": 1 }`. That path needs a rules review before any guard is added.
- No sample left a state that failed JSON round-trip.

## Sample counts

| Game | Illegal tried | Rejected | Accepted or ignored field | Threw | Legal moves |
|---|---:|---:|---:|---:|---:|
| calla | 1280 | 640 | 640 | 0 | 160 |
| contig-60 | 1280 | 853 | 427 | 0 | 160 |
| fab-a-diffy | 1272 | 390 | 882 | 0 | 154 |
| fiar | 1264 | 763 | 501 | 0 | 157 |
| frac-fact | 1280 | 640 | 640 | 0 | 160 |
| fraction-pinball | 1280 | 640 | 640 | 0 | 160 |
| hex | 1224 | 1224 | 0 | 0 | 151 |
| hex-a-gone | 1280 | 870 | 410 | 0 | 160 |
| juggle | 1280 | 817 | 463 | 0 | 160 |
| kings-quadraphages | 1280 | 640 | 640 | 0 | 160 |
| kwatro-sinko | 1280 | 440 | 840 | 0 | 160 |
| par-55 | 704 | 284 | 420 | 0 | 80 |
| pent-em-in | 1032 | 481 | 551 | 0 | 121 |
| prime-gold | 1280 | 860 | 420 | 0 | 160 |
| queens-guards | 1280 | 860 | 420 | 0 | 160 |
| ramrod | 1200 | 354 | 846 | 0 | 143 |
| remainder-islands | 1280 | 960 | 320 | 0 | 160 |
| star-track | 832 | 448 | 192 | 192 | 96 |
| stars-bars | 816 | 252 | 188 | 376 | 94 |
| sum-dominoes | 1160 | 752 | 408 | 0 | 144 |

## Proposed follow-up

Do not change scoring or bot play from this sample. A later rules pass can make
`apply` return the prior state for unknown shapes, including `null`, and can
reject Frac Fact answers that are not one of the offered choices.
