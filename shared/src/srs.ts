/** SM-2 spaced-repetition scheduling. Quality is 0–5; 3 or more counts as recalled. */

export interface SrsState {
  ease: number;
  intervalDays: number;
  repetitions: number;
}

export const NEW_CARD: SrsState = { ease: 2.5, intervalDays: 0, repetitions: 0 };
export const MIN_EASE = 1.3;

export function schedule(state: SrsState, quality: number): SrsState {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  const ease = Math.max(MIN_EASE, state.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));

  if (q < 3) return { ease, intervalDays: 1, repetitions: 0 };

  const repetitions = state.repetitions + 1;
  const intervalDays =
    repetitions === 1 ? 1 : repetitions === 2 ? 6 : Math.max(1, Math.round(state.intervalDays * state.ease));
  return { ease, intervalDays, repetitions };
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}
