import type { AnswerResult } from './answers';

/** Short, encouraging reactions. Spanish first so learners absorb the phrases too. */
export const FEEDBACK: Record<AnswerResult, string[]> = {
  correct: ['¡Muy bien!', '¡Perfecto!', '¡Excelente!', '¡Eso es!', '¡Genial!', '¡Fantástico!'],
  accent: [
    '¡Casi perfecto! Just watch the accent.',
    '¡Muy bien! Small accent fix below.',
    '¡Bien hecho! Remember the accent mark.',
  ],
  typo: [
    '¡Casi! Just a small spelling slip.',
    'So close — check the spelling below.',
    '¡Muy cerca! One letter off.',
  ],
  wrong: [
    'Not quite — you’ll get it next time.',
    '¡Ánimo! Here’s the answer to remember.',
    'Good try! This one will come back soon.',
    'Mistakes are how we learn. ¡Sigue adelante!',
  ],
};

export function pickFeedback(result: AnswerResult, random: () => number = Math.random): string {
  const options = FEEDBACK[result];
  return options[Math.floor(random() * options.length) % options.length];
}

/** End-of-session message based on accuracy (0–1). */
export function sessionMessage(accuracy: number): string {
  if (accuracy >= 0.9) return '¡Increíble! You’re on fire today.';
  if (accuracy >= 0.7) return '¡Muy bien! Solid progress.';
  if (accuracy >= 0.4) return '¡Buen trabajo! Every review makes it stick.';
  return '¡Ánimo! Tough words today — they’ll come back until they’re easy.';
}
