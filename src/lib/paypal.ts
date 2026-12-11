export const TELEGRAM_URL = 'https://t.me/paypaldonecogel';
export const WHATSAPP_NUMBER = '6288274325328';
export const TOPUP_SERVICE = 'Top Up Saldo PayPal';
// Rupiah charged for every 1 USD of PayPal balance topped up.
export const TOPUP_RATE = 18500;
export function topupTotal(amountUsd: number) {
  return Math.max(0, amountUsd) * TOPUP_RATE;
}
export const CONVERT_SERVICE = 'Convert PayPal ke Rupiah';
// Rupiah paid out for every 1 USD of PayPal balance converted. From the threshold up there is no
// fixed rate: the admin confirms it, so the rate is null.
export const CONVERT_THRESHOLD_USD = 100;
export const CONVERT_RATE_SMALL = 14000;
export const CONVERT_RATE_LARGE: number | null = null;
export function convertRate(amountUsd: number): number | null {
  return amountUsd >= CONVERT_THRESHOLD_USD ? CONVERT_RATE_LARGE : CONVERT_RATE_SMALL;
}
export function convertTotal(amountUsd: number): number | null {
  const rate = convertRate(amountUsd);
  return rate === null ? null : Math.max(0, amountUsd) * rate;
}
export const rupiah = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
export function whatsappUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
