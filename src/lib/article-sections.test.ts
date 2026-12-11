import { describe, expect, it } from 'vitest';
import { articleSections } from './articles';

describe('articleSections', () => {
  it('uses ## headings as table-of-contents entries', () => {
    const s = articleSections('## Satu\n\nIsi a\n\n## Dua\n\nIsi b');
    expect(s.map((x) => x.title)).toEqual(['Satu', 'Dua']);
    expect(s[1]?.paragraphs).toEqual(['Isi b']);
  });
  it('falls back to one entry per paragraph', () => {
    expect(articleSections('Kalimat pertama. Lanjut.\n\nParagraf dua.').map((x) => x.title)).toEqual(['Kalimat pertama.', 'Paragraf dua.']);
  });
});
