import { describe, expect, it } from 'vitest';
import { buildTutorPrompt, parseTutorReply, trimHistory } from './conversation';

describe('parseTutorReply', () => {
  it('returns plain replies unchanged', () => {
    expect(parseTutorReply('¡Hola! ¿Cómo estás?')).toEqual({ reply: '¡Hola! ¿Cómo estás?', correction: null });
  });

  it('splits a leading correction line', () => {
    const raw = 'CORRECTION: Yo tengo un perro. — Use "tengo" for "I have".\n\n¡Qué bien! ¿Cómo se llama?';
    expect(parseTutorReply(raw)).toEqual({
      reply: '¡Qué bien! ¿Cómo se llama?',
      correction: 'Yo tengo un perro. — Use "tengo" for "I have".',
    });
  });

  it('handles a correction with no reply text', () => {
    expect(parseTutorReply('CORRECTION: Soy alto. — "ser" for traits.')).toEqual({
      reply: '',
      correction: 'Soy alto. — "ser" for traits.',
    });
  });
});

describe('trimHistory', () => {
  const msgs = (roles: ('user' | 'assistant')[]) => roles.map((role, i) => ({ role, content: String(i) }));

  it('keeps everything when short', () => {
    expect(trimHistory(msgs(['user', 'assistant', 'user']))).toHaveLength(3);
  });

  it('keeps the latest window and starts on a user turn', () => {
    const trimmed = trimHistory(msgs(['user', 'assistant', 'user', 'assistant', 'user']), 4);
    expect(trimmed.map((m) => m.content)).toEqual(['2', '3', '4']);
    expect(trimmed[0].role).toBe('user');
  });
});

describe('buildTutorPrompt', () => {
  it('includes level guidance, topic, and the correction format', () => {
    const prompt = buildTutorPrompt('A1', 'la comida', 'Ana');
    expect(prompt).toContain('A1');
    expect(prompt).toContain('la comida');
    expect(prompt).toContain('CORRECTION:');
    expect(prompt).toContain('present tense');
  });

  it('defaults unplaced learners to A1', () => {
    expect(buildTutorPrompt(null, 'x', 'Ana')).toContain('level A1');
  });
});
