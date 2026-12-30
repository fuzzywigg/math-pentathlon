import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(
  resolve(process.cwd(), 'src/games/par-55/par-55.css'),
  'utf8'
);

describe('Par 55 phone fold CSS', () => {
  it('puts the board above the hands and reserves status height on short screens', () => {
    expect(css).toContain('@media (max-width: 700px), (max-height: 820px)');
    expect(css).toMatch(/\.par55-board\s*\{[^}]*order:\s*-1/s);
    expect(css).toMatch(
      /\.par55-status\s*\{[^}]*min-height:\s*calc\(2lh \+ 0\.7rem\)/s
    );
    expect(css).toMatch(/\.par55-scores\s*\{[^}]*min-height:\s*2\.75rem/s);
  });
});
