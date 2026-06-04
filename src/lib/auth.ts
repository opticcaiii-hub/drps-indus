import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';

export function requireAdminAuth(req: NextRequest): NextResponse | null {
  const secret     = req.headers.get('x-admin-secret') ?? '';
  const configured = process.env.ADMIN_SECRET ?? '';

  if (!configured) {
    console.error('[auth] ADMIN_SECRET env var is not set!');
    return NextResponse.json({ error: 'Server misconfiguration' }, { status: 500 });
  }

  // SECURITY: timing-safe comparison prevents timing-attack brute-force
  let match = false;
  try {
    const a = Buffer.from(secret,     'utf8');
    const b = Buffer.from(configured, 'utf8');
    // timingSafeEqual requires same length — compare only when lengths match
    match = a.length === b.length && timingSafeEqual(a, b);
  } catch {
    match = false;
  }

  if (!match) {
    // Generic message — don't reveal whether secret exists or not
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return null; // null = auth passed
}
