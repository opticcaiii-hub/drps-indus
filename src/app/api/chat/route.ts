import { NextRequest, NextResponse } from 'next/server';
import { routeAI, Message } from '@/lib/aiRouter';

export const runtime    = 'nodejs';
export const maxDuration = 30;

// ── Rate limiter (in-memory; use Upstash for multi-instance production) ──
const ipHits  = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 20;
const WINDOW_MS  = 60_000;

function checkRateLimit(ip: string): boolean {
  const now   = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT) return false;
  entry.count++;
  return true;
}

// ── Input sanitisation ──
const MAX_MSG_LEN  = 2_000;  // chars per message
const MAX_MESSAGES = 10;

function sanitiseMessages(raw: unknown): Message[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const valid: Message[] = [];
  for (const m of raw) {
    if (!m || typeof m !== 'object') return null;
    const { role, content } = m as Record<string, unknown>;
    // SECURITY: only allow known roles — blocks prompt-injection via forged system role
    if (role !== 'user' && role !== 'assistant') return null;
    if (typeof content !== 'string' || content.trim().length === 0) return null;
    valid.push({ role, content: content.slice(0, MAX_MSG_LEN) });
  }
  return valid.slice(-MAX_MESSAGES);
}

export async function POST(req: NextRequest) {
  // Rate limit by IP
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '127.0.0.1';
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: 'Too many requests. Please wait a moment.' }, { status: 429 });
  }

  // Parse body
  let body: { messages?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  // Validate + sanitise messages
  const messages = sanitiseMessages(body.messages);
  if (!messages) {
    return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 });
  }

  try {
    const result = await routeAI(messages);
    // SECURITY: only return the text — never echo back internal model info
    return NextResponse.json({ text: result.text });
  } catch (error) {
    // SECURITY: never expose internal error details to the client
    console.error('[chat/route] Error:', error);
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
