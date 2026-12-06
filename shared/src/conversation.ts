import type { CefrLevel } from './profile';

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  role: ChatRole;
  content: string;
  /** Gentle fix for the learner's previous message, shown above the tutor's reply. */
  correction?: string | null;
}

export interface Conversation {
  conversationId: number;
  topic: string;
  messages: ChatMessage[];
  tokensUsed: number;
  tokenCap: number;
  done: boolean;
}

export interface StartConversationRequest {
  topic?: string;
}

export interface SendMessageRequest {
  text: string;
}

/** Per-conversation budget (input + output tokens). Keeps each chat cheap and bounded. */
export const CONVERSATION_TOKEN_CAP = 20_000;
/** Messages of history sent to the model each turn (oldest trimmed first). */
export const HISTORY_WINDOW = 12;
export const MESSAGE_MAX_LENGTH = 500;

export const CONVERSATION_TOPICS: Record<CefrLevel, string[]> = {
  A1: ['la familia', 'la comida', 'los animales', 'los colores y la ropa', 'mi casa'],
  A2: ['el fin de semana pasado', 'las vacaciones', 'la escuela', 'los deportes', 'ir de compras'],
  B1: ['los planes para el futuro', 'la tecnología', 'la música y el cine', 'la salud', 'el medio ambiente'],
  B2: ['las redes sociales', 'el trabajo ideal', 'las tradiciones', 'un libro o película favorita', 'viajar solo'],
};

const LEVEL_GUIDE: Record<CefrLevel, string> = {
  A1: 'Use only very short, simple sentences in the present tense and the most common words. After any new word, add its English meaning in parentheses.',
  A2: 'Use short sentences. Present, preterite, and imperfect are fine. Add an English gloss in parentheses for uncommon words.',
  B1: 'Speak naturally at an intermediate level, including future, conditional, and present perfect. Avoid rare idioms.',
  B2: 'Speak naturally at an upper-intermediate level, including the subjunctive and some common idioms.',
};

export function buildTutorPrompt(level: CefrLevel | null, topic: string, learnerName: string): string {
  const lvl = level ?? 'A1';
  return [
    `You are a warm, patient, encouraging Spanish conversation partner for ${learnerName}, a learner at CEFR level ${lvl}.`,
    `Topic: ${topic}. Keep the conversation on this topic, friendly and appropriate for all ages.`,
    LEVEL_GUIDE[lvl],
    'Reply in Spanish with 1–3 short sentences and always end with one simple question so the learner keeps talking.',
    'If the learner’s last message has a mistake, start your reply with exactly one line in this format:',
    'CORRECTION: <the corrected Spanish sentence> — <a very short, kind explanation in English>',
    'then a blank line, then your normal reply. If there is no mistake, do not include a CORRECTION line. Never correct accents only.',
    'If the learner writes in English, gently help them say it in Spanish.',
    'Plain text only — no markdown, lists, or emojis.',
  ].join('\n');
}

/** Splits an optional leading "CORRECTION: …" line from the tutor's reply. */
export function parseTutorReply(raw: string): { reply: string; correction: string | null } {
  const text = raw.trim();
  const match = /^CORRECTION:\s*(.+?)\s*(?:\r?\n|$)/i.exec(text);
  if (!match) return { reply: text, correction: null };
  const reply = text.slice(match[0].length).trim();
  return { reply, correction: match[1].trim() };
}

/** Keeps the most recent messages, starting on a user turn as the API requires. */
export function trimHistory<T extends { role: ChatRole }>(messages: T[], window = HISTORY_WINDOW): T[] {
  let recent = messages.slice(-window);
  while (recent.length > 0 && recent[0].role !== 'user') recent = recent.slice(1);
  return recent;
}

export const CONVERSATION_WRAP_UP =
  '¡Qué buena conversación! Hemos practicado mucho hoy. (Great conversation — that’s today’s chat time.) ¡Hasta la próxima!';
