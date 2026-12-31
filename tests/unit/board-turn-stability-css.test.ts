/**
 * Turn copy must reserve height so wrap cannot shove the board.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('board turn layout stability CSS', () => {
  const css = readFileSync(
    resolve(process.cwd(), 'src/ui/styles/game-play.css'),
    'utf8'
  );

  it('reserves three lines on shared and per-game turn status blocks', () => {
    expect(css).toMatch(
      /\.status-turn[\s\S]*min-height:\s*calc\(3lh \+ 2\.5rem\)/
    );
    expect(css).toMatch(/\.qg-status/);
    expect(css).toMatch(/\.juggle-status/);
    expect(css).toMatch(/min-height:\s*calc\(3lh \+ 2\.5rem\)/);
    expect(css).toMatch(
      /\.pent-status[\s\S]*min-height:\s*calc\(2lh \+ 16px\)/
    );
    expect(css).toMatch(/\.stars-status/);
    expect(css).toMatch(/\.pent-place-instructions[\s\S]*min-height:\s*2lh/);
  });
});
