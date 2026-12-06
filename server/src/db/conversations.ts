import {
  CONVERSATION_TOKEN_CAP,
  CONVERSATION_TOPICS,
  CONVERSATION_WRAP_UP,
  buildTutorPrompt,
  parseTutorReply,
  trimHistory,
  type ChatRole,
  type Conversation,
  type Profile,
} from '@glt/shared';
import { recordUsage } from '../ai/cache';
import type { AiClient } from '../ai/types';
import type { Db } from './database';

/** Visible reply budget per turn; the AI client adds thinking headroom on top. */
const REPLY_MAX_TOKENS = 300;
const TOPIC_MAX_LENGTH = 60;

interface ConversationRow {
  id: number;
  profile_id: number;
  topic: string;
  tokens_used: number;
  ended_at: string | null;
}

interface MessageRow {
  role: ChatRole;
  content: string;
  correction: string | null;
  hidden: number;
}

function loadRow(db: Db, profileId: number, conversationId: number): ConversationRow | null {
  return (
    (db.prepare('SELECT * FROM conversations WHERE id = ? AND profile_id = ?').get(conversationId, profileId) as
      | ConversationRow
      | undefined) ?? null
  );
}

function allMessages(db: Db, conversationId: number): MessageRow[] {
  return db
    .prepare('SELECT role, content, correction, hidden FROM conversation_messages WHERE conversation_id = ? ORDER BY id')
    .all(conversationId) as unknown as MessageRow[];
}

function addMessage(db: Db, conversationId: number, role: ChatRole, content: string, extra: { correction?: string | null; hidden?: boolean } = {}): number {
  const result = db
    .prepare('INSERT INTO conversation_messages (conversation_id, role, content, correction, hidden) VALUES (?, ?, ?, ?, ?)')
    .run(conversationId, role, content, extra.correction ?? null, extra.hidden ? 1 : 0);
  return Number(result.lastInsertRowid);
}

export function getConversation(db: Db, profileId: number, conversationId: number): Conversation | null {
  const row = loadRow(db, profileId, conversationId);
  if (!row) return null;
  return {
    conversationId: row.id,
    topic: row.topic,
    messages: allMessages(db, row.id)
      .filter((m) => !m.hidden)
      .map((m) => ({ role: m.role, content: m.content, correction: m.correction })),
    tokensUsed: row.tokens_used,
    tokenCap: CONVERSATION_TOKEN_CAP,
    done: row.ended_at !== null,
  };
}

function endConversation(db: Db, conversationId: number): void {
  addMessage(db, conversationId, 'assistant', CONVERSATION_WRAP_UP);
  db.prepare("UPDATE conversations SET ended_at = datetime('now') WHERE id = ?").run(conversationId);
}

/** Calls the tutor with the trimmed history, stores the reply, and enforces the token cap. */
async function tutorTurn(db: Db, ai: AiClient, profile: Profile, row: ConversationRow): Promise<void> {
  const history = trimHistory(allMessages(db, row.id)).map((m) => ({ role: m.role, content: m.content }));
  const res = await ai.complete({
    tier: 'strong',
    feature: 'conversation',
    profileId: profile.id,
    maxTokens: REPLY_MAX_TOKENS,
    system: buildTutorPrompt(profile.level, row.topic, profile.name),
    messages: history,
  });
  recordUsage(db, {
    profileId: profile.id,
    feature: 'conversation',
    model: res.model,
    inputTokens: res.inputTokens,
    outputTokens: res.outputTokens,
  });

  const { reply, correction } = parseTutorReply(res.text);
  addMessage(db, row.id, 'assistant', reply || '¡Muy bien! ¿Puedes decirme un poco más?', { correction });

  const used = row.tokens_used + res.inputTokens + res.outputTokens;
  db.prepare('UPDATE conversations SET tokens_used = ? WHERE id = ?').run(used, row.id);
  if (used >= CONVERSATION_TOKEN_CAP) endConversation(db, row.id);
}

export function pickTopic(profile: Profile, requested: unknown, random: () => number = Math.random): string {
  if (typeof requested === 'string' && requested.trim()) return requested.trim().slice(0, TOPIC_MAX_LENGTH);
  const topics = CONVERSATION_TOPICS[profile.level ?? 'A1'];
  return topics[Math.floor(random() * topics.length)];
}

export async function startConversation(db: Db, ai: AiClient, profile: Profile, topic: string): Promise<Conversation> {
  const id = Number(
    db.prepare('INSERT INTO conversations (profile_id, topic) VALUES (?, ?)').run(profile.id, topic).lastInsertRowid,
  );
  // The API needs a user turn first; this kickoff is stored but never shown.
  addMessage(db, id, 'user', `Hola. Vamos a hablar sobre ${topic}.`, { hidden: true });
  await tutorTurn(db, ai, profile, loadRow(db, profile.id, id)!);
  return getConversation(db, profile.id, id)!;
}

export async function sendMessage(
  db: Db,
  ai: AiClient,
  profile: Profile,
  conversationId: number,
  text: string,
): Promise<Conversation | null> {
  const row = loadRow(db, profile.id, conversationId);
  if (!row) return null;
  if (row.ended_at !== null) return getConversation(db, profile.id, conversationId);

  const messageId = addMessage(db, conversationId, 'user', text);
  if (row.tokens_used >= CONVERSATION_TOKEN_CAP) {
    endConversation(db, conversationId);
    return getConversation(db, profile.id, conversationId);
  }

  try {
    await tutorTurn(db, ai, profile, row);
  } catch (err) {
    // Let the learner retry the same message.
    db.prepare('DELETE FROM conversation_messages WHERE id = ?').run(messageId);
    throw err;
  }
  return getConversation(db, profile.id, conversationId);
}
