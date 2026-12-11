import { describe, it, expect } from 'vitest';
import { articles, findArticle, slugify } from './articles';

describe('Article addresses', () => {
  it('turns a title into a readable address', () => expect(slugify('Mengenal Perbedaan Saldo G&S dan F&F')).toBe('mengenal-perbedaan-saldo-g-dan-s-dan-f-dan-f'));
  it('gives every article its own address', () => expect(new Set(articles.map((a) => a.slug)).size).toBe(articles.length));
  it('finds an article by its address', () => expect(findArticle('panduan-top-up-paypal-untuk-pemula')?.title).toBe('Panduan Top Up PayPal untuk Pemula'));
});
