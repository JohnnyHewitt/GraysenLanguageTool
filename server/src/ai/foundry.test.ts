import { describe, expect, it, vi } from 'vitest';
import { createFoundryAi, loadFoundryConfig, resourceFromEndpoint, THINKING_HEADROOM, type MessagesApi } from './foundry';

describe('resourceFromEndpoint', () => {
  it('extracts the resource from common endpoint shapes', () => {
    expect(resourceFromEndpoint('https://my-res.services.ai.azure.com/')).toBe('my-res');
    expect(resourceFromEndpoint('https://my-res.services.ai.azure.com/anthropic/')).toBe('my-res');
    expect(resourceFromEndpoint('https://my-res.openai.azure.com')).toBe('my-res');
    expect(resourceFromEndpoint('my-res.services.ai.azure.com')).toBe('my-res');
    expect(resourceFromEndpoint('my-res')).toBe('my-res');
  });

  it('rejects junk', () => {
    expect(resourceFromEndpoint('https://')).toBeNull();
    expect(resourceFromEndpoint('not a url at all')).toBeNull();
  });
});

describe('loadFoundryConfig', () => {
  const full = {
    FOUNDRY_ENDPOINT: 'https://my-res.services.ai.azure.com/',
    FOUNDRY_API_KEY: 'secret',
    FOUNDRY_MODEL_CHEAP: 'claude-haiku-5-5',
    FOUNDRY_MODEL_STRONG: 'claude-sonnet-5-5',
  };

  it('builds a config from the environment', () => {
    expect(loadFoundryConfig(full)).toEqual({
      ok: true,
      config: {
        resource: 'my-res',
        apiKey: 'secret',
        models: { cheap: 'claude-haiku-5-5', strong: 'claude-sonnet-5-5' },
      },
    });
  });

  it('lists missing variables without exposing values', () => {
    const result = loadFoundryConfig({ ...full, FOUNDRY_API_KEY: '', FOUNDRY_MODEL_STRONG: undefined });
    expect(result).toEqual({ ok: false, missing: ['FOUNDRY_API_KEY', 'FOUNDRY_MODEL_STRONG'] });
  });

  it('reports an unusable endpoint', () => {
    const result = loadFoundryConfig({ ...full, FOUNDRY_ENDPOINT: 'not a url at all' });
    expect(result.ok).toBe(false);
  });
});

describe('createFoundryAi', () => {
  const config = { resource: 'r', apiKey: 'k', models: { cheap: 'cheap-dep', strong: 'strong-dep' } };

  function fakeClient(response: object) {
    const create = vi.fn(async () => response);
    return { client: { messages: { create } } as unknown as MessagesApi, create };
  }

  it('routes the tier to its deployment and returns text and usage', async () => {
    const { client, create } = fakeClient({
      content: [
        { type: 'thinking', thinking: '' },
        { type: 'text', text: '¡Hola! ' },
        { type: 'text', text: 'Muy bien.' },
      ],
      model: 'cheap-dep',
      stop_reason: 'end_turn',
      usage: { input_tokens: 12, output_tokens: 7 },
    });
    const ai = createFoundryAi(config, client);
    const res = await ai.complete({
      tier: 'cheap',
      feature: 'test',
      system: 'sys',
      maxTokens: 100,
      messages: [{ role: 'user', content: 'hi' }],
    });

    expect(res).toEqual({ text: '¡Hola! Muy bien.', model: 'cheap-dep', inputTokens: 12, outputTokens: 7 });
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ model: 'cheap-dep', max_tokens: 100 + THINKING_HEADROOM, system: 'sys' }),
    );
  });

  it('returns empty text on a refusal', async () => {
    const { client } = fakeClient({
      content: [{ type: 'text', text: 'partial' }],
      model: 'strong-dep',
      stop_reason: 'refusal',
      usage: { input_tokens: 5, output_tokens: 1 },
    });
    const res = await createFoundryAi(config, client).complete({
      tier: 'strong',
      feature: 'test',
      system: 's',
      maxTokens: 50,
      messages: [{ role: 'user', content: 'x' }],
    });
    expect(res.text).toBe('');
  });
});
