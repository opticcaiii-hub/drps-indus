// Top-level imports (not per-request dynamic imports)
import { GoogleGenerativeAI } from '@google/generative-ai';
import Groq from 'groq-sdk';
import { SYSTEM_PROMPT } from './systemPrompt';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  text: string;
  model: 'gemini' | 'groq';
}

const GEMINI_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 12000;
// SECURITY: cap response length to prevent runaway outputs
const MAX_RESPONSE_CHARS = 3_000;

function sanitiseResponse(text: string): string {
  return text.trim().slice(0, MAX_RESPONSE_CHARS);
}

async function callGemini(messages: Message[], signal: AbortSignal): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured');

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: SYSTEM_PROMPT,
  });

  const history = messages.slice(0, -1).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const chat        = model.startChat({ history });
  const lastMessage = messages[messages.length - 1];
  const resultPromise = chat.sendMessage(lastMessage.content);

  return new Promise<string>((resolve, reject) => {
    signal.addEventListener('abort', () => reject(new Error('Gemini aborted')));
    resultPromise
      .then((r) => resolve(sanitiseResponse(r.response.text())))
      .catch(reject);
  });
}

async function callGroq(messages: Message[]): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY is not configured');

  const groq       = new Groq({ apiKey });
  const groqModel  = process.env.GROQ_MODEL ?? 'llama3-70b-8192';

  const completion = await groq.chat.completions.create({
    model:      groqModel,
    messages:   [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
    max_tokens:  512,
    temperature: 0.7,
  });

  return sanitiseResponse(
    completion.choices[0]?.message?.content ??
    'I apologize, I could not process that request.'
  );
}

export async function routeAI(messages: Message[]): Promise<AIResponse> {
  const controller = new AbortController();
  const timeoutId  = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const text = await callGemini(messages, controller.signal);
    clearTimeout(timeoutId);
    return { text, model: 'gemini' };
  } catch (geminiError) {
    clearTimeout(timeoutId);
    console.warn('[aiRouter] Gemini failed, falling back to Groq:', geminiError);
    try {
      const text = await callGroq(messages);
      return { text, model: 'groq' };
    } catch (groqError) {
      console.error('[aiRouter] Both providers failed:', groqError);
      throw new Error('Both AI providers failed');
      // SECURITY: don't expose groqError details upstream
    }
  }
}
