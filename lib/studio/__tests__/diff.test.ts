import { describe, expect, it } from 'vitest';
import { diffBlocks, type DiffOp } from '@/lib/studio/diff';

const side = (ops: DiffOp[], skip: DiffOp['type']) => ops.filter((op) => op.type !== skip).map((op) => op.text);

describe('diffBlocks', () => {
  it('marks unchanged blocks as the same', () => {
    expect(diffBlocks(['a', 'b'], ['a', 'b'])).toEqual([
      { type: 'same', text: 'a' },
      { type: 'same', text: 'b' },
    ]);
  });

  it('handles empty sides', () => {
    expect(diffBlocks([], [])).toEqual([]);
    expect(diffBlocks([], ['a'])).toEqual([{ type: 'added', text: 'a' }]);
    expect(diffBlocks(['a'], [])).toEqual([{ type: 'removed', text: 'a' }]);
  });

  it('reports insertions, deletions and replacements in place, removals first', () => {
    expect(diffBlocks(['a', 'b', 'c'], ['a', 'x', 'c', 'd'])).toEqual([
      { type: 'same', text: 'a' },
      { type: 'removed', text: 'b' },
      { type: 'added', text: 'x' },
      { type: 'same', text: 'c' },
      { type: 'added', text: 'd' },
    ]);
  });

  it('keeps the longest common run when a block moves', () => {
    expect(diffBlocks(['intro', 'one', 'two', 'three'], ['one', 'two', 'three', 'intro'])).toEqual([
      { type: 'removed', text: 'intro' },
      { type: 'same', text: 'one' },
      { type: 'same', text: 'two' },
      { type: 'same', text: 'three' },
      { type: 'added', text: 'intro' },
    ]);
  });

  it('always reconstructs both sides from the operations', () => {
    // Deterministic lists over a small alphabet, so repeated blocks are common.
    let seed = 7;
    const next = (n: number) => (seed = (seed * 16807) % 2147483647) % n;
    const list = () => Array.from({ length: next(8) }, () => 'abcd'[next(4)]);
    for (let run = 0; run < 300; run++) {
      const before = list();
      const after = list();
      const ops = diffBlocks(before, after);
      expect(side(ops, 'added')).toEqual(before);
      expect(side(ops, 'removed')).toEqual(after);
    }
  });
});
