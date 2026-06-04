import { NextRequest, NextResponse } from 'next/server';
import { getReservations, addReservation, updateReservationStatus, Reservation } from '@/lib/storage';
import { sendReservationEmail } from '@/lib/email';
import { requireAdminAuth } from '@/lib/auth';

export const runtime = 'nodejs';

const VALID_STATUSES: Reservation['status'][] = ['Pending', 'Confirmed', 'Cancelled'];

// SECURITY: validate date strings are real ISO dates
function isValidDate(s: unknown): s is string {
  if (typeof s !== 'string') return false;
  const d = new Date(s);
  return !isNaN(d.getTime());
}

// GET — admin only
export async function GET(req: NextRequest) {
  const authError = requireAdminAuth(req);
  if (authError) return authError;
  const reservations = await getReservations();
  return NextResponse.json({ reservations });
}

// POST — public (guests making reservations)
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { guestName, phone, roomType, checkIn, checkOut, guests, nights, totalPrice } = body;

  // Required field presence
  if (!guestName || !phone || !roomType || !checkIn || !checkOut) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  // SECURITY: validate dates are real dates
  if (!isValidDate(checkIn) || !isValidDate(checkOut)) {
    return NextResponse.json({ error: 'Invalid date format' }, { status: 400 });
  }

  // SECURITY: check-out must be after check-in
  if (new Date(checkOut as string) <= new Date(checkIn as string)) {
    return NextResponse.json({ error: 'Check-out must be after check-in' }, { status: 400 });
  }

  // SECURITY: totalPrice from client is advisory only — never trust it blindly
  // (in production, recalculate server-side from room type)
  const safeTotalPrice = Math.max(0, Math.min(Number(totalPrice) || 0, 10_000_000));

  try {
    const refNumber = crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();

    const reservation = await addReservation({
      refNumber,
      guestName:  String(guestName).trim().slice(0, 200),
      phone:      String(phone).trim().slice(0, 30),
      roomType:   String(roomType).trim().slice(0, 100),
      checkIn:    String(checkIn),
      checkOut:   String(checkOut),
      guests:     Math.max(1, Math.min(Number(guests)  || 1, 20)),
      nights:     Math.max(1, Math.min(Number(nights)  || 1, 365)),
      totalPrice: safeTotalPrice,
      status:     'Pending',
    });

    sendReservationEmail(reservation).catch((e) =>
      console.error('[reservations] Email failed:', e)
    );

    return NextResponse.json({ reservation });
  } catch (error) {
    console.error('[reservations/POST]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PATCH — admin only
export async function PATCH(req: NextRequest) {
  const authError = requireAdminAuth(req);
  if (authError) return authError;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { id, status } = body;

  if (typeof id !== 'string' || !id.trim()) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 });
  }
  if (!VALID_STATUSES.includes(status as Reservation['status'])) {
    return NextResponse.json(
      { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` },
      { status: 400 }
    );
  }

  try {
    const updated = await updateReservationStatus(id as string, status as Reservation['status']);
    if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ reservation: updated });
  } catch (error) {
    console.error('[reservations/PATCH]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
