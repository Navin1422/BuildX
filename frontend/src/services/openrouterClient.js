export const DEFAULT_OPENROUTER_KEYS = [
  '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',
  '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',
];

export const OPENROUTER_KEYS_STORAGE_KEY = 'buildx-openrouter-keys';
export const OPENROUTER_BASE_URL_KEY = 'buildx-openrouter-base-url';
export const DEFAULT_MODEL_KEY = 'buildx-default-model';
export const PREMIUM_MODEL_KEY = 'buildx-premium-model';

export const getOpenRouterConfig = () => {
  let storedKeys = [];
  try {
    const raw = localStorage.getItem(OPENROUTER_KEYS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        storedKeys = parsed.map((k) => (k || '').trim()).filter(Boolean);
      }
    }
  } catch {
    // Ignore storage read errors
  }

  const keys = storedKeys.length > 0 ? storedKeys : DEFAULT_OPENROUTER_KEYS;
  const baseUrl = (
    localStorage.getItem(OPENROUTER_BASE_URL_KEY) ||
    import.meta.env.VITE_OPENROUTER_BASE_URL ||
    'https://openrouter.ai/api/v1'
  )
    .trim()
    .replace(/\/+$/, '');

  const defaultModel =
    localStorage.getItem(DEFAULT_MODEL_KEY) ||
    import.meta.env.VITE_LLM_DEFAULT_MODEL ||
    'openai/gpt-4o-mini';

  const premiumModel =
    localStorage.getItem(PREMIUM_MODEL_KEY) ||
    import.meta.env.VITE_LLM_PREMIUM_MODEL ||
    'deepseek/deepseek-v3.1-terminus';

  return { keys, baseUrl, defaultModel, premiumModel };
};

export const saveOpenRouterKeys = ({ primaryKey, fallbackKey, baseUrl, defaultModel, premiumModel }) => {
  try {
    const keys = [primaryKey, fallbackKey].map((k) => (k || '').trim()).filter(Boolean);
    if (keys.length > 0) {
      localStorage.setItem(OPENROUTER_KEYS_STORAGE_KEY, JSON.stringify(keys));
    }
    if (baseUrl) localStorage.setItem(OPENROUTER_BASE_URL_KEY, baseUrl.trim().replace(/\/+$/, ''));
    if (defaultModel) localStorage.setItem(DEFAULT_MODEL_KEY, defaultModel.trim());
    if (premiumModel) localStorage.setItem(PREMIUM_MODEL_KEY, premiumModel.trim());
  } catch {
    // Ignore storage write errors
  }
};

export async function callOpenRouter({ messages, model, temperature = 0.3, maxTokens = 2400 }) {
  const { keys, baseUrl, defaultModel } = getOpenRouterConfig();
  const targetModel = model || defaultModel;

  let lastError = null;

  for (let i = 0; i < keys.length; i += 1) {
    const apiKey = keys[i];
    try {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'https://buildx.local',
          'X-Title': 'BuildX Studio',
        },
        body: JSON.stringify({
          model: targetModel,
          messages,
          temperature,
          max_tokens: maxTokens,
        }),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        lastError = new Error(`OpenRouter HTTP ${res.status}: ${errBody.slice(0, 180)}`);
        continue;
      }

      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content || '';
      const tokensUsed = data?.usage?.total_tokens || Math.ceil(content.length / 4);

      if (!content) {
        lastError = new Error('OpenRouter returned an empty response');
        continue;
      }

      return {
        content,
        modelUsed: data?.model || targetModel,
        tokensUsed,
        keyIndex: i + 1,
      };
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('All configured OpenRouter API keys failed');
}
