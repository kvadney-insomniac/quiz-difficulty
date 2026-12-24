import { describe, expect, it } from 'vitest';
import { buildOptions, optionsFor, pickAcrossRings } from '../src/index.js';

const MEANING: Record<string, string> = {
  todo: 'all', todas: 'all', luz: 'light', vida: 'life', pan: 'bread', hoy: 'today', cielo: 'heaven', cielos: 'heaven',
};
const WORDS = Object.keys(MEANING);
const meaning = (w: string) => MEANING[w] as string;

describe('distinctBy', () => {
  it('never offers a candidate that counts as the answer', () => {
    for (let i = 0; i < 200; i++) {
      expect(pickAcrossRings([() => WORDS], 'todo', 7, `q${i}`, undefined, meaning)).not.toContain('todas');
    }
  });

  it('never offers two candidates that count as the same', () => {
    for (let i = 0; i < 200; i++) {
      const got = pickAcrossRings([() => WORDS], 'luz', 7, `q${i}`, undefined, meaning).map(meaning);
      expect(new Set(got).size).toBe(got.length);
      expect(got).toHaveLength(5);
    }
  });

  it('takes several keys, any one of which is enough', () => {
    const keys = (w: string) => [meaning(w), w[0] as string];
    const got = pickAcrossRings([() => WORDS], 'luz', 7, 'q', undefined, keys);
    expect(got.filter((w) => w[0] === 'h' || w[0] === 'p' || w[0] === 'v')).toHaveLength(3);
    expect(got).toHaveLength(5);
  });

  it('keeps the tiers in order when a few options block many', () => {
    // "x" shares a key with a, b and c: a tier that draws it alone comes up short.
    const K: Record<string, string[]> = { ans: ['ans'], a: ['1'], b: ['2'], c: ['3'], x: ['1', '2', '3'] };
    for (let i = 0; i < 100; i++) {
      const sets = buildOptions({
        answer: 'ans', seed: `s${i}`, distinctBy: (c) => K[c] as string[],
        tiers: [
          { name: 'easy', wrongOptions: 3, rings: [() => ['a', 'b', 'c']] },
          { name: 'hard', wrongOptions: 3, rings: [() => ['x'], () => ['a', 'b', 'c']] },
        ],
      });
      expect(sets.distractors.easy).toHaveLength(3);
      expect((sets.distractors.hard as string[]).length).toBeGreaterThanOrEqual(3);
    }
  });

  it('changes nothing when it is not given', () => {
    const q = { answer: 'luz', seed: 's', tiers: [{ name: 't', wrongOptions: 4, rings: [() => WORDS] }] };
    expect(buildOptions(q)).toEqual(buildOptions({ ...q, distinctBy: (c) => c }));
    expect(optionsFor(buildOptions(q), 't', 'luz', 's')).toHaveLength(5);
  });
});
