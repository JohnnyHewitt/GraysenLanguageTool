import AnthropicFoundry from '@anthropic-ai/foundry-sdk';
import type { AiClient, AiRequest, AiResponse, ModelTier } from './types';

export interface FoundryConfig {
  resource: string;
  apiKey: string;
  models: Record<ModelTier, string>;
}

export type FoundryConfigResult = { ok: true; config: FoundryConfig } | { ok: false; missing: string[]; error?: string };

/**
 * Accepts a Foundry endpoint URL (e.g. https://my-res.services.ai.azure.com/ or …/anthropic/)
 * or a bare resource name, and returns the resource name the SDK expects.
 */
export function resourceFromEndpoint(endpoint: string): string | null {
  const trimmed = endpoint.trim();
  if (/^[a-z0-9-]+$/i.test(trimmed)) return trimmed;
  try {
    const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    const label = url.hostname.split('.')[0];
    return /^[a-z0-9-]+$/i.test(label) ? label : null;
  } catch {
    return null;
  }
}

/** Reads FOUNDRY_* settings. Never logs or returns the key itself. */
export function loadFoundryConfig(env: NodeJS.ProcessEnv): FoundryConfigResult {
  const required = ['FOUNDRY_ENDPOINT', 'FOUNDRY_API_KEY', 'FOUNDRY_MODEL_CHEAP', 'FOUNDRY_MODEL_STRONG'] as const;
  const missing = required.filter((name) => !env[name]?.trim());
  if (missing.length > 0) return { ok: false, missing };

  const resource = resourceFromEndpoint(env.FOUNDRY_ENDPOINT!);
  if (!resource) return { ok: false, missing: [], error: 'FOUNDRY_ENDPOINT is not a valid URL or resource name' };

  return {
    ok: true,
    config: {
      resource,
      apiKey: env.FOUNDRY_API_KEY!.trim(),
      models: { cheap: env.FOUNDRY_MODEL_CHEAP!.trim(), strong: env.FOUNDRY_MODEL_STRONG!.trim() },
    },
  };
}

/** The slice of the SDK client this module uses — lets tests pass a fake. */
export interface MessagesApi {
  messages: { create: AnthropicFoundry['messages']['create'] };
}

/** Extra room for the model's thinking, on top of the visible-answer budget a feature asks for. */
export const THINKING_HEADROOM = 2048;

export function createFoundryAi(config: FoundryConfig, client?: MessagesApi): AiClient {
  const sdk: MessagesApi = client ?? new AnthropicFoundry({ resource: config.resource, apiKey: config.apiKey });

  return {
    async complete(request: AiRequest): Promise<AiResponse> {
      const response = await sdk.messages.create({
        model: config.models[request.tier],
        max_tokens: request.maxTokens + THINKING_HEADROOM,
        // Short tutoring replies don't need deep reasoning; low effort keeps them fast and cheap.
        output_config: { effort: 'low' },
        system: request.system,
        messages: request.messages,
      });

      // A safety decline returns no usable text; callers already treat empty text as "no AI content".
      const text =
        response.stop_reason === 'refusal'
          ? ''
          : response.content
              .filter((block) => block.type === 'text')
              .map((block) => block.text)
              .join('')
              .trim();

      return {
        text,
        model: response.model,
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      };
    },
  };
}
