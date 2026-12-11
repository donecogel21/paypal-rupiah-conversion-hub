// Basic "not a robot" check for public forms: a tick box, a small sum, a hidden trap field and a
// minimum fill time. It stops simple scripts; it is not a replacement for a CAPTCHA service.
export const MIN_FILL_MS = 3000;

export type Challenge = { a: number; b: number };

export function makeChallenge(random: () => number = Math.random): Challenge {
  return { a: 1 + Math.floor(random() * 9), b: 1 + Math.floor(random() * 9) };
}

export type HumanCheckInput = { challenge: Challenge | null; answer: string; ticked: boolean; trap: string; elapsedMs: number };
export type HumanCheckResult = 'ok' | 'untick' | 'wrong' | 'robot';

export function checkHuman({ challenge, answer, ticked, trap, elapsedMs }: HumanCheckInput): HumanCheckResult {
  if (trap.trim() !== '' || elapsedMs < MIN_FILL_MS) return 'robot';
  if (!ticked || !challenge) return 'untick';
  return /^\d+$/.test(answer.trim()) && Number(answer.trim()) === challenge.a + challenge.b ? 'ok' : 'wrong';
}
