import { describe, expect, it, vi } from 'vitest';
import { CONVERSATION_TOKEN_CAP, CONVERSATION_TOPICS, CONVERSATION_WRAP_UP } from '@glt/shared';
import type { AiClient, AiRequest } from '../ai/types';
import { pickTopic, sendMessage, startConversation } from './conversations';
import { openDatabase } from './database';
import { createProfile, setProfileLevel } from './profiles';

function setup() {
  const db = openDatabase(':memory:');
  const profile = setProfileLevel(db, createProfile(db, 'Ana').id, 'A2')!;
  return { db, profile };
}

function mockAi(replies: string[], tokensPerCall = 100) {
  const requests: AiRequest[] = [];
  const ai: AiClient = {
    complete: vi.fn(async (req: AiRequest) => {
      requests.push(req);
      return { text: replies.shift() ?? '¿Y tú?', model: 'mock', inputTokens: tokensPerCall, outputTokens: 0 };
    }),
  };
  return { ai, requests };
}

describe('startConversation', () => {
  it('opens with a tutor message and hides the kickoff', async () => {
    const { db, profile } = setup();
    const { ai, requests } = mockAi(['¡Hola Ana! ¿Qué hiciste el fin de semana?']);
    const convo = await startConversation(db, ai, profile, 'el fin de semana pasado');

    expect(convo.messages).toEqual([
      { role: 'assistant', content: '¡Hola Ana! ¿Qué hiciste el fin de semana?', correction: null },
    ]);
    expect(requests[0]).toMatchObject({ tier: 'strong', feature: 'conversation', profileId: profile.id });
    expect(requests[0].system).toContain('A2');
    expect(requests[0].messages[0].role).toBe('user');
    expect(convo.tokensUsed).toBe(100);
  });
});

describe('sendMessage', () => {
  it('stores the learner turn and a reply with its correction', async () => {
    const { db, profile } = setup();
    const { ai, requests } = mockAi([
      '¿Qué hiciste?',
      'CORRECTION: Fui a la playa. — Use "fui" for "I went".\n\n¡Qué divertido! ¿Con quién fuiste?',
    ]);
    const { conversationId } = await startConversation(db, ai, profile, 'las vacaciones');
    const convo = (await sendMessage(db, ai, profile, conversationId, 'Yo va a la playa'))!;

    expect(convo.messages.slice(-2)).toEqual([
      { role: 'user', content: 'Yo va a la playa', correction: null },
      {
        role: 'assistant',
        content: '¡Qué divertido! ¿Con quién fuiste?',
        correction: 'Fui a la playa. — Use "fui" for "I went".',
      },
    ]);
    // Full history (including hidden kickoff) goes to the model, ending with the learner's message.
    expect(requests[1].messages.at(-1)).toEqual({ role: 'user', content: 'Yo va a la playa' });
    expect(db.prepare("SELECT COUNT(*) AS n FROM usage WHERE feature = 'conversation'").get()).toEqual({ n: 2 });
  });

  it('wraps up once the token cap is reached and makes no further AI calls', async () => {
    const { db, profile } = setup();
    const { ai } = mockAi([], CONVERSATION_TOKEN_CAP);
    const { conversationId, done } = await startConversation(db, ai, profile, 'la escuela');
    expect(done).toBe(true);

    const after = (await sendMessage(db, ai, profile, conversationId, 'Hola'))!;
    expect(after.done).toBe(true);
    expect(after.messages.at(-1)!.content).toBe(CONVERSATION_WRAP_UP);
    expect(ai.complete).toHaveBeenCalledTimes(1);
  });

  it('removes the learner message if the AI call fails so it can be retried', async () => {
    const { db, profile } = setup();
    const { ai } = mockAi(['¡Hola!']);
    const { conversationId } = await startConversation(db, ai, profile, 'la escuela');
    const failing: AiClient = { complete: async () => Promise.reject(new Error('down')) };

    await expect(sendMessage(db, failing, profile, conversationId, 'Hola')).rejects.toThrow('down');
    const n = db.prepare("SELECT COUNT(*) AS n FROM conversation_messages WHERE role = 'user' AND hidden = 0").get();
    expect(n).toEqual({ n: 0 });
  });

  it('returns null for another learner’s conversation', async () => {
    const { db, profile } = setup();
    const other = createProfile(db, 'Luis');
    const { ai } = mockAi(['¡Hola!']);
    const { conversationId } = await startConversation(db, ai, profile, 'la escuela');
    expect(await sendMessage(db, ai, other, conversationId, 'Hola')).toBeNull();
  });
});

describe('pickTopic', () => {
  it('uses the requested topic or a level-appropriate one', () => {
    const { profile } = setup();
    expect(pickTopic(profile, '  mi perro  ')).toBe('mi perro');
    expect(CONVERSATION_TOPICS.A2).toContain(pickTopic(profile, undefined, () => 0));
  });
});
