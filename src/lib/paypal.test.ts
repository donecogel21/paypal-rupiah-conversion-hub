import { describe, it, expect } from 'vitest';
import { TOPUP_RATE, topupTotal, TELEGRAM_URL, whatsappUrl, convertRate, convertTotal } from './paypal';

describe('Convert payout', () => {
  it('pays Rp 14.000 per USD below $100', () => { expect(convertRate(99)).toBe(14000); expect(convertTotal(50)).toBe(700000); });
  it('has no fixed rate from $100: the admin confirms it', () => { expect(convertRate(100)).toBeNull(); expect(convertTotal(100)).toBeNull(); });
});

describe('Top up price', () => {
  it('charges Rp 18.500 per USD', () => expect(TOPUP_RATE).toBe(18500));
  it('uses the same rate for small and large amounts', () => { expect(topupTotal(1)).toBe(18500); expect(topupTotal(100)).toBe(1850000); });
  it('does not produce a negative order value', () => expect(topupTotal(-1)).toBe(0));
  it('uses the requested Telegram testimonial destination', () => expect(TELEGRAM_URL).toBe('https://t.me/paypaldonecogel'));
  it('preserves the original WhatsApp contact', () => expect(whatsappUrl('Halo')).toBe('https://wa.me/6288274325328?text=Halo'));
});
