import type { Db } from '../db/database';
import type { AiClient, AiRequest } from './types';

export function getCached(db: Db, key: string): string | null {
  const row = db.prepare('SELECT value FROM ai_cache WHERE key = ?').get(key) as { value: string } | undefined;
  return row?.value ?? null;
}

export function recordUsage(
  db: Db,
  entry: { profileId?: number; feature: string; model: string; inputTokens: number; outputTokens: number },
): void {
  db.prepare(
    'INSERT INTO usage (profile_id, feature, model, input_tokens, output_tokens) VALUES (?, ?, ?, ?, ?)',
  ).run(entry.profileId ?? null, entry.feature, entry.model, entry.inputTokens, entry.outputTokens);
}

/**
 * Returns a cached completion for `key`, or calls the AI once, records usage, and caches the text.
 * Returns null when no AI client is configured or the call fails — callers must work without it.
 */
export async function cachedCompletion(
  db: Db,
  ai: AiClient | null,
  key: string,
  request: AiRequest,
): Promise<string | null> {
  const cached = getCached(db, key);
  if (cached !== null) return cached;
  if (!ai) return null;

  try {
    const res = await ai.complete(request);
    recordUsage(db, {
      profileId: request.profileId,
      feature: request.feature,
      model: res.model,
      inputTokens: res.inputTokens,
      outputTokens: res.outputTokens,
    });
    const text = res.text.trim();
    if (text) {
      db.prepare('INSERT OR REPLACE INTO ai_cache (key, value, model) VALUES (?, ?, ?)').run(key, text, res.model);
    }
    return text || null;
  } catch (err) {
    console.warn(`AI call failed for ${request.feature}:`, err instanceof Error ? err.message : err);
    return null;
  }
}
