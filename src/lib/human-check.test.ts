import { describe, expect, it } from 'vitest';
import { checkHuman, makeChallenge, MIN_FILL_MS } from './human-check';

const base = { challenge: { a: 3, b: 4 }, answer: '7', ticked: true, trap: '', elapsedMs: MIN_FILL_MS + 1 };

describe('checkHuman', () => {
  it('passes a ticked box with the right sum', () => expect(checkHuman(base)).toBe('ok'));
  it('needs the box ticked', () => expect(checkHuman({ ...base, ticked: false })).toBe('untick'));
  it('rejects a wrong or non-numeric answer', () => {
    expect(checkHuman({ ...base, answer: '8' })).toBe('wrong');
    expect(checkHuman({ ...base, answer: '' })).toBe('wrong');
    expect(checkHuman({ ...base, answer: '7x' })).toBe('wrong');
  });
  it('treats a filled trap field as a robot', () => expect(checkHuman({ ...base, trap: 'http://spam' })).toBe('robot'));
  it('treats a form sent too fast as a robot', () => expect(checkHuman({ ...base, elapsedMs: 500 })).toBe('robot'));
  it('makes sums from 1 to 9', () => {
    expect(makeChallenge(() => 0)).toEqual({ a: 1, b: 1 });
    expect(makeChallenge(() => 0.999)).toEqual({ a: 9, b: 9 });
  });
});
