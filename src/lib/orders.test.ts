import { describe, it, expect } from 'vitest';
import { completedSteps, isFinalStatus } from './orders';

describe('Order progress', () => {
  it('a new order has only the first step done', () => expect(completedSteps('Menunggu Pembayaran')).toBe(1));
  it('an order under validation has two steps done', () => expect(completedSteps('Memvalidasi Pembayaran')).toBe(2));
  it('a finished order has every step done', () => expect(completedSteps('Selesai')).toBe(4));
  it('a cancelled order shows no progress', () => expect(completedSteps('Dibatalkan')).toBe(0));
  it('stops refreshing once finished or cancelled', () => {
    expect(isFinalStatus('Selesai')).toBe(true);
    expect(isFinalStatus('Dibatalkan')).toBe(true);
    expect(isFinalStatus('Menunggu Pembayaran')).toBe(false);
  });
});
