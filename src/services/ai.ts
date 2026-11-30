import Constants from 'expo-constants';

export const BACKEND_URL: string =
  (Constants.expoConfig?.extra as Record<string, string | undefined> | undefined)?.backendUrl ??
  process.env.EXPO_PUBLIC_BACKEND_URL ??
  '';

export const AI_CONFIGURED = BACKEND_URL.length > 0;

export type AiTask = 'explain' | 'translate' | 'summarize' | 'dates' | 'next_steps' | 'write';

export interface AssistantRequest {
  task: AiTask;
  targetLanguage: string;
  instruction?: string;
  images?: string[];
  text?: string;
}

export async function askAssistant(req: AssistantRequest): Promise<string> {
  if (!AI_CONFIGURED) {
    throw new Error('AI_NOT_CONFIGURED');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90_000);
  try {
    const res = await fetch(`${BACKEND_URL}/api/assistant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`AI_REQUEST_FAILED_${res.status}`);
    }
    const data = (await res.json()) as { reply?: string };
    if (!data.reply) {
      throw new Error('AI_EMPTY_REPLY');
    }
    return data.reply;
  } finally {
    clearTimeout(timer);
  }
}
