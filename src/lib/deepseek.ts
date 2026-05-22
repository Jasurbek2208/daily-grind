/**
 * DeepSeek API client (OpenAI-compatible chat completions endpoint).
 * Supports streaming via SSE.
 */

export interface DeepSeekMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface DeepSeekConfig {
  apiKey: string;
  model?: 'deepseek-chat' | 'deepseek-reasoner';
  temperature?: number;
  maxTokens?: number;
}

const DEEPSEEK_URL = 'https://api.deepseek.com/v1/chat/completions';

export class DeepSeekError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = 'DeepSeekError';
  }
}

/**
 * Stream chat completion tokens as an async generator.
 * Each yielded value is a token/chunk of text.
 */
export async function* streamChat(
  messages: DeepSeekMessage[],
  config: DeepSeekConfig,
  signal?: AbortSignal
): AsyncGenerator<string, void, unknown> {
  if (!config.apiKey || config.apiKey.length < 10) {
    throw new DeepSeekError('Invalid API key');
  }

  let response: Response;
  try {
    response = await fetch(DEEPSEEK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: config.model ?? 'deepseek-chat',
        messages,
        stream: true,
        temperature: config.temperature ?? 0.7,
        max_tokens: config.maxTokens ?? 1024
      }),
      signal
    });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new DeepSeekError(`Network error: ${(err as Error).message}`);
  }

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    if (response.status === 401) {
      throw new DeepSeekError("API kalit noto'g'ri", 401);
    }
    if (response.status === 402) {
      throw new DeepSeekError("Hisobda mablag' yetarli emas", 402);
    }
    if (response.status === 429) {
      throw new DeepSeekError("So'rovlar limiti oshib ketdi. Biroz keyin urinib ko'ring.", 429);
    }
    throw new DeepSeekError(`API xato (${response.status}): ${text.slice(0, 200)}`, response.status);
  }

  if (!response.body) {
    throw new DeepSeekError('Empty response body');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data: ')) continue;

        const data = trimmed.slice(6);
        if (data === '[DONE]') return;

        try {
          const json = JSON.parse(data);
          const content = json.choices?.[0]?.delta?.content;
          if (typeof content === 'string' && content.length > 0) {
            yield content;
          }
        } catch {
          // Skip malformed JSON lines
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/** Non-streaming version (returns full content) */
export async function chat(
  messages: DeepSeekMessage[],
  config: DeepSeekConfig,
  signal?: AbortSignal
): Promise<string> {
  let result = '';
  for await (const chunk of streamChat(messages, config, signal)) {
    result += chunk;
  }
  return result;
}

/**
 * Quick validation: make a tiny request to verify the API key works.
 * Returns true if valid, false otherwise.
 */
export async function validateApiKey(apiKey: string): Promise<boolean> {
  try {
    const result = await chat(
      [{ role: 'user', content: 'Test. Reply only with "OK".' }],
      { apiKey, maxTokens: 5, temperature: 0 }
    );
    return result.length > 0;
  } catch {
    return false;
  }
}
