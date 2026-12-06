/**
 * Provider-neutral AI interface. Features depend on this, never on a vendor SDK.
 * The Foundry implementation arrives in intent 02; until then `ai` is null and features fall back gracefully.
 */

export type ModelTier = 'cheap' | 'strong';

export interface AiMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiRequest {
  tier: ModelTier;
  system: string;
  messages: AiMessage[];
  maxTokens: number;
  /** For usage tracking. */
  feature: string;
  profileId?: number;
}

export interface AiResponse {
  text: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
}

export interface AiClient {
  complete(request: AiRequest): Promise<AiResponse>;
}
