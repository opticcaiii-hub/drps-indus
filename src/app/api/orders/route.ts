import { NextRequest, NextResponse } from 'next/server';
import { getOrders, addOrder, updateOrderStatus, Order, OrderItem } from '@/lib/storage';
import { sendOrderEmail } from '@/lib/email';
import { requireAdminAuth } from '@/lib/auth';

export const runtime = 'nodejs';

const VALID_STATUSES: Order['status'][] = ['Pending', 'Preparing', 'Delivered'];

// SECURITY: sanitise and validate each order item
function sanitiseItems(raw: unknown[]): OrderItem[] | null {
  if (raw.length > 20) return null; // max 20 line items
  const result: OrderItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const { name, quantity, price } = item as Record<string, unknown>;
    if (typeof name !== 'string' || name.trim().length === 0) return null;
    const qty   = Math.max(1, Math.min(Number(quantity) || 1, 99));
    const price_ = Math.max(0, Math.min(Number(price)   || 0, 100_000));
    result.push({ name: name.trim().slice(0, 100), quantity: qty, price: price_ });
  }
  return result;
}

// GET — admin only
export async function GET(req: NextRequest) {
  const authError = requireAdminAuth(req);
  if (authError) return authError;
  const orders = await getOrders();
  return NextResponse.json({ orders });
}

// POST — public (guests ordering room service)
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { roomNumber, items } = body;

  if (!roomNumber || typeof roomNumber !== 'string') {
    return NextResponse.json({ error: 'roomNumber is required' }, { status: 400 });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: 'items must be a non-empty array' }, { status: 400 });
  }

  const safeItems = sanitiseItems(items);
  if (!safeItems) {
    return NextResponse.json({ error: 'Invalid items format' }, { status: 400 });
  }

  // SECURITY: always recalculate total server-side — never trust client total
  const totalPrice = safeItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  try {
    const orderNumber = crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();

    const order = await addOrder({
      orderNumber,
      roomNumber: String(roomNumber).trim().slice(0, 20),
      items:      safeItems,
      totalPrice,
      status:     'Pending',
    });

    sendOrderEmail(order).catch((e) => console.error('[orders] Email failed:', e));

    return NextResponse.json({ order });
  } catch (error) {
    console.error('[orders/POST]', error);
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
  if (!VALID_STATUSES.includes(status as Order['status'])) {
    return NextResponse.json(
      { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` },
      { status: 400 }
    );
  }

  try {
    const updated = await updateOrderStatus(id as string, status as Order['status']);
    if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error('[orders/PATCH]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
