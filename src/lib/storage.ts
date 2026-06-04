export interface Reservation {
  id: string;
  refNumber: string;
  guestName: string;
  phone: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  totalPrice: number;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
  createdAt: string;
}

export interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  roomNumber: string;
  items: OrderItem[];
  totalPrice: number;
  status: 'Pending' | 'Preparing' | 'Delivered';
  createdAt: string;
}

// FIX C2: In-memory store replaced with Upstash Redis.
// Install: npm install @upstash/redis
// Set env vars: UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN
// For local dev without Redis, falls back to in-memory automatically.

let redis: import('@upstash/redis').Redis | null = null;

async function getRedis() {
  if (redis) return redis;
  try {
    const { Redis } = await import('@upstash/redis');
    redis = Redis.fromEnv();
    return redis;
  } catch {
    return null;
  }
}

// In-memory fallback for local dev
const localStore: {
  reservations: Reservation[];
  orders: Order[];
} = { reservations: [], orders: [] };

// ── Reservations ──────────────────────────────────────────

export async function getReservations(): Promise<Reservation[]> {
  const r = await getRedis();
  if (r) {
    const data = await r.lrange<Reservation>('reservations', 0, -1);
    return data ?? [];
  }
  return localStore.reservations;
}

export async function addReservation(
  res: Omit<Reservation, 'id' | 'createdAt'>
): Promise<Reservation> {
  const reservation: Reservation = {
    ...res,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  const r = await getRedis();
  if (r) {
    await r.lpush('reservations', reservation);
  } else {
    localStore.reservations.unshift(reservation);
  }
  return reservation;
}

export async function updateReservationStatus(
  id: string,
  status: Reservation['status']
): Promise<Reservation | null> {
  const r = await getRedis();
  if (r) {
    const all = await r.lrange<Reservation>('reservations', 0, -1);
    const idx = all.findIndex((x) => x.id === id);
    if (idx === -1) return null;
    const updated = { ...all[idx], status };
    // Redis list update: delete + re-insert at same position is complex;
    // for production use a Redis Hash keyed by id instead.
    await r.lset('reservations', idx, updated);
    return updated;
  }
  const item = localStore.reservations.find((x) => x.id === id);
  if (item) item.status = status;
  return item ?? null;
}

// ── Orders ───────────────────────────────────────────────

export async function getOrders(): Promise<Order[]> {
  const r = await getRedis();
  if (r) {
    const data = await r.lrange<Order>('orders', 0, -1);
    return data ?? [];
  }
  return localStore.orders;
}

export async function addOrder(
  order: Omit<Order, 'id' | 'createdAt'>
): Promise<Order> {
  const o: Order = {
    ...order,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  const r = await getRedis();
  if (r) {
    await r.lpush('orders', o);
  } else {
    localStore.orders.unshift(o);
  }
  return o;
}

export async function updateOrderStatus(
  id: string,
  status: Order['status']
): Promise<Order | null> {
  const r = await getRedis();
  if (r) {
    const all = await r.lrange<Order>('orders', 0, -1);
    const idx = all.findIndex((x) => x.id === id);
    if (idx === -1) return null;
    const updated = { ...all[idx], status };
    await r.lset('orders', idx, updated);
    return updated;
  }
  const item = localStore.orders.find((x) => x.id === id);
  if (item) item.status = status;
  return item ?? null;
}

// ── Stats ────────────────────────────────────────────────

export async function getTodayStats() {
  const today = new Date().toISOString().split('T')[0];
  const [allReservations, allOrders] = await Promise.all([
    getReservations(),
    getOrders(),
  ]);
  const todayReservations = allReservations.filter((r) =>
    r.createdAt.startsWith(today)
  );
  const todayOrders = allOrders.filter((o) => o.createdAt.startsWith(today));

  const reservationRevenue = todayReservations
    .filter((r) => r.status !== 'Cancelled')
    .reduce((sum, r) => sum + r.totalPrice, 0);

  // FIX M4: Only count Delivered orders as revenue (not Preparing)
  const orderRevenue = todayOrders
    .filter((o) => o.status === 'Delivered')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  return {
    reservationsToday: todayReservations.length,
    ordersToday: todayOrders.length,
    revenueToday: reservationRevenue + orderRevenue,
  };
}
