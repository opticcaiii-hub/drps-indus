import { NextRequest, NextResponse } from 'next/server';
import { requireAdminAuth } from '@/lib/auth';
import { sendReservationEmail, sendOrderEmail } from '@/lib/email';
import { Reservation, Order } from '@/lib/storage';

export const runtime = 'nodejs';

// FIX C1: Email endpoint is admin-only (prevents open spam relay)
export async function POST(req: NextRequest) {
  const authError = requireAdminAuth(req);
  if (authError) return authError;

  try {
    const body = await req.json();
    const { type, data } = body;

    if (type === 'reservation') {
      await sendReservationEmail(data as Reservation);
    } else if (type === 'order') {
      await sendOrderEmail(data as Order);
    } else {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[email/route]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
