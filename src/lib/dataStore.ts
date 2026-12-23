import {
  DEFAULT_CATEGORIES,
  DEFAULT_MENU_ITEMS,
  DEFAULT_TABLES,
  SHOP_CONFIG,
} from '../config/shop';
import type {
  CustomerTableState,
  FloorTable,
  MenuCategory,
  MenuItem,
  Order,
  OrderItem,
  OrderStatus,
  PlaceOrderPayload,
  ReportWindow,
  TableSession,
} from '../types';
import { getReportWindowBounds } from './time';
import { isSupabaseConfigured, supabase } from './supabase';

const LS_KEYS = {
  orders: 'egco_orders_v1',
  sessions: 'egco_sessions_v1',
  layout: 'egco_layout_v1',
  menuOverrides: 'egco_menu_overrides_v1',
  pendingLayoutSave: 'egco_pending_layout_save_v1',
};

const broadcast =
  typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('egco-pos-sync') : null;

let pendingLayoutSave = false;

export function hasPendingLayoutSave(): boolean {
  if (pendingLayoutSave) return true;
  try {
    return localStorage.getItem(LS_KEYS.pendingLayoutSave) === '1';
  } catch {
    return false;
  }
}

export function markPendingLayoutSave(pending: boolean): void {
  pendingLayoutSave = pending;
  try {
    if (pending) localStorage.setItem(LS_KEYS.pendingLayoutSave, '1');
    else localStorage.removeItem(LS_KEYS.pendingLayoutSave);
  } catch {
    // ignore storage errors
  }
}

function notifySync(topic: string): void {
  try {
    broadcast?.postMessage({ topic, at: Date.now() });
  } catch {
    // ignore
  }
}

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

function normalizeNumber(v: unknown, fallback = 0): number {
  const n = typeof v === 'string' ? parseFloat(v) : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeTable(row: Record<string, unknown>, idx: number): FloorTable {
  const fallbackCode = String(idx + 1);
  return {
    id: typeof row.id === 'string' ? row.id : undefined,
    code: String(row.code || fallbackCode),
    label: String(row.label || row.code || fallbackCode),
    capacity: Math.max(1, Math.round(normalizeNumber(row.capacity, 4))),
    zone: row.zone === 'courtyard' ? 'courtyard' : 'indoor',
    x: normalizeNumber(row.x, 3),
    y: normalizeNumber(row.y, 3),
    width: normalizeNumber(row.width, 0.9),
    depth: normalizeNumber(row.depth, 0.9),
    rotation: normalizeNumber(row.rotation, 0),
    shape: row.shape === 'round' ? 'round' : 'rect',
    aligned_wall: typeof row.aligned_wall === 'string' && row.aligned_wall ? row.aligned_wall : null,
    is_locked: Boolean(row.is_locked),
    sort_order: Math.round(normalizeNumber(row.sort_order, idx + 1)),
  };
}

function normalizeOrder(row: Record<string, unknown>): Order {
  const rawItems = Array.isArray(row.items)
    ? row.items
    : Array.isArray(row.order_items)
      ? row.order_items
      : [];

  const items: OrderItem[] = rawItems.map((it) => {
    const r = it as Record<string, unknown>;
    return {
      id: typeof r.id === 'string' ? r.id : undefined,
      order_id: typeof r.order_id === 'string' ? r.order_id : undefined,
      menu_item_id: typeof r.menu_item_id === 'string' ? r.menu_item_id : null,
      item_name: String(r.item_name || 'EGCO Item'),
      source_brand: r.source_brand === 'Coffee Bar' ? 'Coffee Bar' : 'Egg & Kitchen',
      category_name: String(r.category_name || 'Specialty'),
      dietary: r.dietary === 'veg' || r.dietary === 'non-veg' ? r.dietary : 'egg',
      unit_price: normalizeNumber(r.unit_price, 0),
      quantity: Math.max(1, Math.round(normalizeNumber(r.quantity, 1))),
      addons: Array.isArray(r.addons) ? (r.addons as OrderItem['addons']) : [],
      line_total: normalizeNumber(r.line_total, 0),
      notes: typeof r.notes === 'string' ? r.notes : null,
    };
  });

  const statusRaw = String(row.status || 'received');
  const status: OrderStatus =
    statusRaw === 'in_kitchen' || statusRaw === 'delivered' ? statusRaw : 'received';

  return {
    id: String(row.id),
    order_number: String(row.order_number || 'EG-0000'),
    session_id: typeof row.session_id === 'string' ? row.session_id : null,
    table_code: String(row.table_code || '1').toUpperCase(),
    guest_count: Math.max(1, Math.round(normalizeNumber(row.guest_count, 2))),
    guest_name: typeof row.guest_name === 'string' ? row.guest_name : null,
    guest_phone: typeof row.guest_phone === 'string' ? row.guest_phone : null,
    notes: typeof row.notes === 'string' ? row.notes : null,
    status,
    subtotal: normalizeNumber(row.subtotal, 0),
    total: normalizeNumber(row.total, 0),
    loyalty_unlocked: Boolean(row.loyalty_unlocked),
    created_at: String(row.created_at || new Date().toISOString()),
    updated_at: String(row.updated_at || row.created_at || new Date().toISOString()),
    delivered_at: typeof row.delivered_at === 'string' ? row.delivered_at : null,
    deleted_at: typeof row.deleted_at === 'string' ? row.deleted_at : null,
    items,
  };
}

async function tryDevApi<T>(url: string, init?: RequestInit): Promise<T | null> {
  if (!import.meta.env.DEV) return null;
  try {
    const res = await fetch(url, init);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchShopSettings(): Promise<{ openTime: string; closeTime: string; timezone: string }> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('restaurant_settings')
        .select('open_time, close_time, timezone')
        .limit(1)
        .maybeSingle();
      if (!error && data) {
        return {
          openTime: String(data.open_time || SHOP_CONFIG.openTime),
          closeTime: String(data.close_time || SHOP_CONFIG.closeTime),
          timezone: String(data.timezone || SHOP_CONFIG.timezone),
        };
      }
    } catch {
      // fall back to static config
    }
  }
  return {
    openTime: SHOP_CONFIG.openTime,
    closeTime: SHOP_CONFIG.closeTime,
    timezone: SHOP_CONFIG.timezone,
  };
}

export async function fetchMenu(): Promise<{ categories: MenuCategory[]; items: MenuItem[] }> {
  if (isSupabaseConfigured && supabase) {
    try {
      const [catRes, itemRes] = await Promise.all([
        supabase.from('menu_categories').select('*').order('sort_order', { ascending: true }),
        supabase.from('menu_items').select('*').order('sort_order', { ascending: true }),
      ]);
      if (!catRes.error && !itemRes.error && catRes.data?.length && itemRes.data?.length) {
        const categories = catRes.data as MenuCategory[];
        const items = itemRes.data.map((r) => ({
          ...r,
          price: normalizeNumber(r.price, 0),
          addons: Array.isArray(r.addons) ? r.addons : [],
        })) as MenuItem[];
        return { categories, items };
      }
    } catch {
      // fall through to Tier 2/3
    }
  }

  const dev = await tryDevApi<{ menuOverrides: Record<string, { price?: number; in_stock?: boolean }> }>('/api/menu');
  const overrides = dev?.menuOverrides || readLS<Record<string, { price?: number; in_stock?: boolean }>>(LS_KEYS.menuOverrides, {});

  return {
    categories: DEFAULT_CATEGORIES,
    items: DEFAULT_MENU_ITEMS.map((item) => {
      const ov = overrides[item.id];
      return ov
        ? {
            ...item,
            ...(typeof ov.price === 'number' ? { price: ov.price } : {}),
            ...(typeof ov.in_stock === 'boolean' ? { in_stock: ov.in_stock } : {}),
          }
        : item;
    }),
  };
}

export async function updateMenuItem(
  itemId: string,
  patch: { price?: number; in_stock?: boolean }
): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('update_menu_item', {
      p_item_id: itemId,
      p_price: typeof patch.price === 'number' ? patch.price : null,
      p_in_stock: typeof patch.in_stock === 'boolean' ? patch.in_stock : null,
    });
    if (!error) {
      notifySync('menu');
      return true;
    }
    console.warn('[dataStore] update_menu_item RPC fallback:', error.message);
  }

  const overrides = readLS<Record<string, { price?: number; in_stock?: boolean }>>(LS_KEYS.menuOverrides, {});
  overrides[itemId] = { ...(overrides[itemId] || {}), ...patch };
  writeLS(LS_KEYS.menuOverrides, overrides);
  await tryDevApi('/api/menu', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: itemId, ...patch }),
  });
  notifySync('menu');
  return true;
}

export async function fetchFloorLayout(): Promise<FloorTable[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('restaurant_tables')
        .select('*')
        .order('sort_order', { ascending: true });
      if (!error && data && data.length > 0) {
        return data.map((row, i) => normalizeTable(row as Record<string, unknown>, i));
      }
    } catch {
      // fall through
    }
  }

  const dev = await tryDevApi<{ layout: FloorTable[] }>('/api/layout');
  if (dev?.layout?.length) return dev.layout;

  const local = readLS<FloorTable[]>(LS_KEYS.layout, []);
  return local.length > 0 ? local : DEFAULT_TABLES;
}

export async function saveFloorLayout(tables: FloorTable[]): Promise<FloorTable[]> {
  const payload = tables.map((t, i) => ({
    code: t.code,
    label: t.label,
    capacity: t.capacity,
    zone: t.zone,
    x: Number(t.x.toFixed(2)),
    y: Number(t.y.toFixed(2)),
    width: Number(t.width.toFixed(2)),
    depth: Number(t.depth.toFixed(2)),
    rotation: Number(t.rotation.toFixed(2)),
    shape: t.shape,
    aligned_wall: t.aligned_wall || null,
    is_locked: Boolean(t.is_locked),
    sort_order: i + 1,
  }));

  markPendingLayoutSave(true);
  try {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.rpc('save_floor_layout', { p_tables: payload });
      if (error) throw error;
      const saved = Array.isArray(data)
        ? data.map((r, i) => normalizeTable(r as Record<string, unknown>, i))
        : payload;
      writeLS(LS_KEYS.layout, saved);
      notifySync('layout');
      return saved;
    }

    writeLS(LS_KEYS.layout, payload);
    await tryDevApi('/api/layout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ layout: payload }),
    });
    notifySync('layout');
    return payload;
  } finally {
    markPendingLayoutSave(false);
  }
}

export async function fetchTableSessions(): Promise<TableSession[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('table_sessions')
        .select('*')
        .order('seated_at', { ascending: false });
      if (!error && data) return data as TableSession[];
    } catch {
      // fall through
    }
  }

  const dev = await tryDevApi<{ sessions: TableSession[] }>('/api/sessions');
  return dev?.sessions || readLS<TableSession[]>(LS_KEYS.sessions, []);
}

export async function manageTableSession(
  tableCode: string,
  action: 'seat' | 'vacate',
  guestCount = 2,
  guestName?: string
): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('manage_table_session', {
      p_table_code: tableCode,
      p_action: action,
      p_guest_count: guestCount,
      p_guest_name: guestName || null,
    });
    if (!error) {
      notifySync('orders');
      notifySync('sessions');
      return true;
    }
    console.warn('[dataStore] manage_table_session fallback:', error.message);
  }

  const sessions = readLS<TableSession[]>(LS_KEYS.sessions, []);
  const orders = readLS<Order[]>(LS_KEYS.orders, []);
  const code = tableCode.toUpperCase();

  if (action === 'seat') {
    const existing = sessions.find((s) => s.table_code === code && s.status === 'active');
    if (existing) {
      existing.guest_count = guestCount;
      if (guestName) existing.guest_name = guestName;
    } else {
      sessions.unshift({
        id: crypto.randomUUID(),
        table_code: code,
        guest_count: guestCount,
        guest_name: guestName || null,
        status: 'active',
        seated_at: new Date().toISOString(),
      });
    }
  } else {
    sessions.forEach((s) => {
      if (s.table_code === code && s.status === 'active') {
        s.status = 'vacated';
        s.vacated_at = new Date().toISOString();
      }
    });
    orders.forEach((o) => {
      if (o.table_code === code && !o.deleted_at && o.status !== 'delivered') {
        o.status = 'delivered';
        o.delivered_at = new Date().toISOString();
        o.updated_at = new Date().toISOString();
      }
    });
    writeLS(LS_KEYS.orders, orders);
    await tryDevApi('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orders }),
    });
  }

  writeLS(LS_KEYS.sessions, sessions);
  await tryDevApi('/api/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessions }),
  });
  notifySync('orders');
  notifySync('sessions');
  return true;
}

export async function fetchActiveOrders(): Promise<Order[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .is('deleted_at', null)
        .order('created_at', { ascending: false });
      if (!error && data) {
        return data.map((r) => normalizeOrder(r as Record<string, unknown>));
      }
    } catch {
      // fall through
    }
  }

  const dev = await tryDevApi<{ orders: Order[] }>('/api/orders');
  const all = dev?.orders || readLS<Order[]>(LS_KEYS.orders, []);
  return all.filter((o) => !o.deleted_at);
}

export async function fetchTrashedOrders(): Promise<Order[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .not('deleted_at', 'is', null)
        .order('deleted_at', { ascending: false });
      if (!error && data) {
        return data.map((r) => normalizeOrder(r as Record<string, unknown>));
      }
    } catch {
      // fall through
    }
  }

  const dev = await tryDevApi<{ orders: Order[] }>('/api/orders');
  const all = dev?.orders || readLS<Order[]>(LS_KEYS.orders, []);
  return all.filter((o) => Boolean(o.deleted_at));
}

export async function fetchAllOrdersInWindow(window: ReportWindow): Promise<{
  orders: Order[];
  sessions: TableSession[];
}> {
  const bounds = getReportWindowBounds(window);
  if (isSupabaseConfigured && supabase) {
    try {
      const [ordRes, sesRes] = await Promise.all([
        supabase
          .from('orders')
          .select('*, order_items(*)')
          .is('deleted_at', null)
          .gte('created_at', bounds.startIso)
          .lt('created_at', bounds.endIso)
          .order('created_at', { ascending: false }),
        supabase
          .from('table_sessions')
          .select('*')
          .gte('seated_at', bounds.startIso)
          .lt('seated_at', bounds.endIso)
          .order('seated_at', { ascending: false }),
      ]);
      if (!ordRes.error && !sesRes.error) {
        return {
          orders: (ordRes.data || []).map((r) => normalizeOrder(r as Record<string, unknown>)),
          sessions: (sesRes.data || []) as TableSession[],
        };
      }
    } catch {
      // fall through
    }
  }

  const startMs = new Date(bounds.startIso).getTime();
  const endMs = new Date(bounds.endIso).getTime();
  const devOrders = await tryDevApi<{ orders: Order[] }>('/api/orders');
  const devSessions = await tryDevApi<{ sessions: TableSession[] }>('/api/sessions');
  const orders = (devOrders?.orders || readLS<Order[]>(LS_KEYS.orders, [])).filter((o) => {
    const t = new Date(o.created_at).getTime();
    return !o.deleted_at && t >= startMs && t < endMs;
  });
  const sessions = (devSessions?.sessions || readLS<TableSession[]>(LS_KEYS.sessions, [])).filter((s) => {
    const t = new Date(s.seated_at).getTime();
    return t >= startMs && t < endMs;
  });
  return { orders, sessions };
}

export async function fetchCustomerTableState(tableCode: string): Promise<CustomerTableState> {
  const cleanCode = tableCode.toUpperCase();
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.rpc('customer_get_table_state', {
        p_table_code: cleanCode,
      });
      if (!error && data) {
        const obj = data as Record<string, unknown>;
        return {
          table_code: cleanCode,
          session: (obj.session as TableSession | null) || null,
          orders: Array.isArray(obj.orders)
            ? obj.orders.map((o) => normalizeOrder(o as Record<string, unknown>))
            : [],
          running_bill: normalizeNumber(obj.running_bill, 0),
        };
      }
    } catch {
      // fall through
    }
  }

  const sessions = readLS<TableSession[]>(LS_KEYS.sessions, []);
  const orders = readLS<Order[]>(LS_KEYS.orders, []);
  const activeSession = sessions.find((s) => s.table_code === cleanCode && s.status === 'active') || null;
  const activeOrders = activeSession
    ? orders.filter((o) => o.session_id === activeSession.id && !o.deleted_at)
    : [];
  const running_bill = activeOrders.reduce((sum, o) => sum + o.total, 0);
  return { table_code: cleanCode, session: activeSession, orders: activeOrders, running_bill };
}

export async function placeTableOrder(payload: PlaceOrderPayload): Promise<Order> {
  const serializedItems = payload.cartItems.map((ci) => {
    const addonSum = ci.selectedAddons.reduce((s, a) => s + a.price, 0);
    return {
      menu_item_id: ci.item.id,
      item_name: ci.item.name,
      source_brand: ci.item.source_brand,
      category_name: ci.categoryName,
      dietary: ci.item.dietary,
      unit_price: ci.item.price,
      quantity: ci.quantity,
      addons: ci.selectedAddons,
      line_total: (ci.item.price + addonSum) * ci.quantity,
      notes: ci.notes || null,
    };
  });

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('place_table_order', {
      p_table_code: payload.tableCode.toUpperCase(),
      p_guest_count: payload.guestCount,
      p_items: serializedItems,
      p_notes: payload.notes || null,
      p_guest_name: payload.guestName || null,
      p_guest_phone: payload.guestPhone || null,
    });
    if (error) throw new Error(error.message);
    notifySync('orders');
    notifySync('sessions');
    return normalizeOrder(data as Record<string, unknown>);
  }

  // Tier 2/3 fallback
  const sessions = readLS<TableSession[]>(LS_KEYS.sessions, []);
  const orders = readLS<Order[]>(LS_KEYS.orders, []);
  const cleanCode = payload.tableCode.toUpperCase();
  let session = sessions.find((s) => s.table_code === cleanCode && s.status === 'active');
  if (!session) {
    session = {
      id: crypto.randomUUID(),
      table_code: cleanCode,
      guest_count: payload.guestCount,
      guest_name: payload.guestName || null,
      guest_phone: payload.guestPhone || null,
      status: 'active',
      seated_at: new Date().toISOString(),
    };
    sessions.unshift(session);
  } else {
    session.guest_count = Math.max(session.guest_count, payload.guestCount);
  }

  const subtotal = serializedItems.reduce((s, i) => s + i.line_total, 0);
  const existingBill = orders
    .filter((o) => o.session_id === session!.id && !o.deleted_at)
    .reduce((s, o) => s + o.total, 0);

  const now = new Date().toISOString();
  const order: Order = {
    id: crypto.randomUUID(),
    order_number: `EG-${1001 + orders.length}`,
    session_id: session.id,
    table_code: cleanCode,
    guest_count: payload.guestCount,
    guest_name: payload.guestName || null,
    guest_phone: payload.guestPhone || null,
    notes: payload.notes || null,
    status: 'received',
    subtotal,
    total: subtotal,
    loyalty_unlocked: existingBill + subtotal >= SHOP_CONFIG.loyaltyThreshold,
    created_at: now,
    updated_at: now,
    items: serializedItems,
  };

  orders.unshift(order);
  writeLS(LS_KEYS.sessions, sessions);
  writeLS(LS_KEYS.orders, orders);
  await Promise.all([
    tryDevApi('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessions }),
    }),
    tryDevApi('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orders }),
    }),
  ]);
  notifySync('orders');
  notifySync('sessions');
  return order;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('update_order_status', {
      p_order_id: orderId,
      p_status: status,
    });
    if (!error) {
      notifySync('orders');
      return;
    }
    throw new Error(error.message);
  }

  const orders = readLS<Order[]>(LS_KEYS.orders, []);
  const target = orders.find((o) => o.id === orderId);
  if (target) {
    target.status = status;
    target.updated_at = new Date().toISOString();
    target.delivered_at = status === 'delivered' ? new Date().toISOString() : null;
    writeLS(LS_KEYS.orders, orders);
    await tryDevApi('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orders }),
    });
    notifySync('orders');
  }
}

export async function trashOrder(orderId: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('trash_order', { p_order_id: orderId });
    if (!error) {
      notifySync('orders');
      return;
    }
    throw new Error(error.message);
  }
  const orders = readLS<Order[]>(LS_KEYS.orders, []);
  const target = orders.find((o) => o.id === orderId);
  if (target) {
    target.deleted_at = new Date().toISOString();
    writeLS(LS_KEYS.orders, orders);
    notifySync('orders');
  }
}

export async function restoreOrder(orderId: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('restore_order', { p_order_id: orderId });
    if (!error) {
      notifySync('orders');
      return;
    }
    throw new Error(error.message);
  }
  const orders = readLS<Order[]>(LS_KEYS.orders, []);
  const target = orders.find((o) => o.id === orderId);
  if (target) {
    target.deleted_at = null;
    writeLS(LS_KEYS.orders, orders);
    notifySync('orders');
  }
}

export async function permanentlyDeleteOrder(orderId: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('permanently_delete_order', { p_order_id: orderId });
    if (!error) {
      notifySync('orders');
      return;
    }
    throw new Error(error.message);
  }
  const orders = readLS<Order[]>(LS_KEYS.orders, []).filter((o) => o.id !== orderId);
  writeLS(LS_KEYS.orders, orders);
  notifySync('orders');
}

export async function emptyTrashedOrders(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('empty_trashed_orders');
    if (!error) {
      notifySync('orders');
      return;
    }
    throw new Error(error.message);
  }
  const orders = readLS<Order[]>(LS_KEYS.orders, []).filter((o) => !o.deleted_at);
  writeLS(LS_KEYS.orders, orders);
  notifySync('orders');
}

export function subscribeRealtime(
  tables: Array<'orders' | 'order_items' | 'table_sessions' | 'restaurant_tables' | 'menu_items'>,
  onChange: (table: string) => void
): () => void {
  const cleanups: Array<() => void> = [];

  if (isSupabaseConfigured && supabase) {
    const client = supabase;
    const channelName = `egco-rt-${Math.random().toString(36).slice(2, 9)}`;
    let ch = client.channel(channelName);
    for (const tbl of tables) {
      ch = ch.on(
        'postgres_changes',
        { event: '*', schema: 'public', table: tbl },
        () => onChange(tbl)
      );
    }
    ch.subscribe();
    cleanups.push(() => {
      void client.removeChannel(ch);
    });
  }

  if (broadcast) {
    const handler = (event: MessageEvent<{ topic?: string }>) => {
      if (event.data?.topic) onChange(event.data.topic);
    };
    broadcast.addEventListener('message', handler);
    cleanups.push(() => broadcast.removeEventListener('message', handler));
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
