import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

// Recommendation: Health check endpoint for uptime monitors
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    ts: Date.now(),
    version: process.env.npm_package_version ?? '0.1.0',
  });
}
