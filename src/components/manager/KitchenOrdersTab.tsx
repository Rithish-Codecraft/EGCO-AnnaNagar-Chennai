import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Bell,
  BellOff,
  CheckCircle2,
  ChefHat,
  ClipboardCheck,
  Clock,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { isEditableEventTarget } from '../../lib/keyboard';
import { formatElapsed, formatINR, getElapsedMinutes } from '../../lib/time';
import type { ColumnSortMode, Order, OrderStatus } from '../../types';

interface KitchenOrdersTabProps {
  orders: Order[];
  trashedOrders: Order[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onAdvanceStatus: (orderId: string, next: OrderStatus) => void;
  onTrashOrder: (orderId: string) => void;
  onRestoreOrder: (orderId: string) => void;
  onDeleteForever: (orderId: string) => void;
  onEmptyTrash: () => void;
}

const SORT_LABELS: Record<ColumnSortMode, string> = {
  last_order: 'Last Order',
  first_order: 'First Order',
  big_order: 'Big Order',
  small_order: 'Small Order',
  most_items: 'Most Items',
  table_no: 'Table No.',
};

const COLUMNS: Array<{
  id: OrderStatus;
  title: string;
  accent: string;
  badgeBg: string;
  next?: OrderStatus;
  nextLabel?: string;
  icon: typeof ClipboardCheck;
}> = [
  {
    id: 'received',
    title: 'Order Received',
    accent: 'text-amber-700',
    badgeBg: 'bg-amber-100 text-amber-800',
    next: 'in_kitchen',
    nextLabel: 'Send to Kitchen',
    icon: ClipboardCheck,
  },
  {
    id: 'in_kitchen',
    title: 'In Kitchen',
    accent: 'text-[#6B3E26]',
    badgeBg: 'bg-[#F2DFC4] text-[#6B3E26]',
    next: 'delivered',
    nextLabel: 'Mark Delivered',
    icon: ChefHat,
  },
  {
    id: 'delivered',
    title: 'Order Delivered',
    accent: 'text-sky-700',
    badgeBg: 'bg-sky-100 text-sky-800',
    icon: CheckCircle2,
  },
];

function loadSortPrefs(): Record<OrderStatus, ColumnSortMode> {
  try {
    const raw = localStorage.getItem('egco_kds_column_sorts');
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Record<OrderStatus, ColumnSortMode>>;
      return {
        received: parsed.received || 'first_order',
        in_kitchen: parsed.in_kitchen || 'first_order',
        delivered: parsed.delivered || 'last_order',
      };
    }
  } catch {
    // ignore
  }
  return { received: 'first_order', in_kitchen: 'first_order', delivered: 'last_order' };
}

function sortOrders(list: Order[], mode: ColumnSortMode): Order[] {
  const arr = [...list];
  switch (mode) {
    case 'last_order':
      return arr.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    case 'first_order':
      return arr.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    case 'big_order':
      return arr.sort((a, b) => b.total - a.total);
    case 'small_order':
      return arr.sort((a, b) => a.total - b.total);
    case 'most_items':
      return arr.sort(
        (a, b) =>
          b.items.reduce((s, i) => s + i.quantity, 0) -
          a.items.reduce((s, i) => s + i.quantity, 0)
      );
    case 'table_no':
      return arr.sort((a, b) => a.table_code.localeCompare(b.table_code, undefined, { numeric: true }));
    default:
      return arr;
  }
}

export function KitchenOrdersTab({
  orders,
  trashedOrders,
  soundEnabled,
  onToggleSound,
  onAdvanceStatus,
  onTrashOrder,
  onRestoreOrder,
  onDeleteForever,
  onEmptyTrash,
}: KitchenOrdersTabProps) {
  const [tableFilter, setTableFilter] = useState('ALL');
  const [showTrash, setShowTrash] = useState(false);
  const [sorts, setSorts] = useState<Record<OrderStatus, ColumnSortMode>>(loadSortPrefs);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedTrashedId, setSelectedTrashedId] = useState<string | null>(null);
  const [shortcutFeedback, setShortcutFeedback] = useState<string | null>(null);
  const sortOrderRef = useRef(0);

  const showFeedback = useCallback((msg: string) => {
    setShortcutFeedback(msg);
    setTimeout(() => setShortcutFeedback((prev) => (prev === msg ? null : prev)), 2400);
  }, []);

  useEffect(() => {
    if (selectedOrderId && !orders.some((o) => o.id === selectedOrderId)) {
      setSelectedOrderId(null);
    }
  }, [orders, selectedOrderId]);

  useEffect(() => {
    if (selectedTrashedId && !trashedOrders.some((o) => o.id === selectedTrashedId)) {
      setSelectedTrashedId(null);
    }
  }, [trashedOrders, selectedTrashedId]);

  const keydownHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keydownHandlerRef.current = (e: KeyboardEvent) => {
    if (isEditableEventTarget(e.target)) return;

    if (e.key === 'Escape') {
      if (selectedOrderId !== null || selectedTrashedId !== null) {
        setSelectedOrderId(null);
        setSelectedTrashedId(null);
      }
      return;
    }

    if (e.key === 'Delete' || e.key === 'Backspace') {
      const activeOrd = selectedOrderId ? orders.find((o) => o.id === selectedOrderId) : undefined;
      if (activeOrd) {
        e.preventDefault();
        onTrashOrder(activeOrd.id);
        setSelectedOrderId(null);
        showFeedback(`Moved ${activeOrd.order_number} (Table ${activeOrd.table_code}) to Order Trash`);
        return;
      }
      const trashOrd =
        showTrash && selectedTrashedId
          ? trashedOrders.find((o) => o.id === selectedTrashedId)
          : undefined;
      if (trashOrd) {
        e.preventDefault();
        onDeleteForever(trashOrd.id);
        setSelectedTrashedId(null);
        showFeedback(`Permanently deleted ${trashOrd.order_number}`);
      }
      return;
    }

    if (e.key === 'Enter' && selectedOrderId) {
      const activeOrd = orders.find((o) => o.id === selectedOrderId);
      if (activeOrd && activeOrd.status !== 'delivered') {
        e.preventDefault();
        const nextStatus: OrderStatus = activeOrd.status === 'received' ? 'in_kitchen' : 'delivered';
        onAdvanceStatus(activeOrd.id, nextStatus);
        showFeedback(
          `${activeOrd.order_number} → ${nextStatus === 'in_kitchen' ? 'In Kitchen' : 'Order Delivered'}`
        );
      }
      return;
    }

    const mod = e.ctrlKey || e.metaKey;
    const isRestoreKey =
      (e.key.toLowerCase() === 'r' && !mod && !e.altKey) ||
      (mod && !e.shiftKey && e.key.toLowerCase() === 'z');
    if (isRestoreKey && showTrash && selectedTrashedId) {
      const trashOrd = trashedOrders.find((o) => o.id === selectedTrashedId);
      if (trashOrd) {
        e.preventDefault();
        onRestoreOrder(trashOrd.id);
        setSelectedTrashedId(null);
        showFeedback(`Restored ${trashOrd.order_number} to Kitchen Orders`);
      }
    }
  };

  useEffect(() => {
    const listener = (e: KeyboardEvent) => keydownHandlerRef.current(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  const uniqueTables = useMemo(
    () =>
      Array.from(new Set(orders.map((o) => o.table_code))).sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true })
      ),
    [orders]
  );

  const visibleOrders = useMemo(
    () => (tableFilter === 'ALL' ? orders : orders.filter((o) => o.table_code === tableFilter)),
    [orders, tableFilter]
  );

  const kpis = useMemo(() => {
    const active = orders.filter((o) => o.status !== 'delivered').length;
    const inKitchen = orders.filter((o) => o.status === 'in_kitchen').length;
    const delivered = orders.filter((o) => o.status === 'delivered').length;
    const revenue = orders.reduce((s, o) => s + o.total, 0);
    return { active, inKitchen, delivered, revenue };
  }, [orders]);

  function setColumnSort(col: OrderStatus, mode: ColumnSortMode) {
    const next = { ...sorts, [col]: mode };
    setSorts(next);
    sortOrderRef.current += 1;
    try {
      localStorage.setItem('egco_kds_column_sorts', JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-5">
      {/* 4-Metric Live Shift Telemetry KPI Strip */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          { label: 'Active Orders', value: String(kpis.active), accent: 'border-l-amber-500' },
          { label: 'In Kitchen', value: String(kpis.inKitchen), accent: 'border-l-[#9A5B32]' },
          { label: 'Delivered Today', value: String(kpis.delivered), accent: 'border-l-sky-600' },
          { label: 'Shift Revenue', value: formatINR(kpis.revenue), accent: 'border-l-[#6B3E26]' },
        ].map((metric) => (
          <div
            key={metric.label}
            className={`surface-card rounded-2xl border-l-4 ${metric.accent} px-4 py-3.5`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6C5D50]">
              {metric.label}
            </p>
            <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#1C1510]">
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={tableFilter}
            onChange={(e) => setTableFilter(e.target.value)}
            className="rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] px-3 py-1.5 text-xs font-bold text-[#1C1510] outline-none focus:border-[#9A5B32]"
          >
            <option value="ALL">All Tables</option>
            {uniqueTables.map((t) => (
              <option key={t} value={t}>
                Table {t}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              soundEnabled
                ? 'border-[#D49A45] bg-[#FBF5EC] text-[#6B3E26]'
                : 'border-[#E7DFD1] bg-white text-[#6C5D50]'
            }`}
          >
            {soundEnabled ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
            {soundEnabled ? 'Chime On' : 'Muted'}
          </button>

          <span className="hidden text-[11px] font-medium text-[#9A8B7C] xl:inline">
            Click a ticket · Del to Trash · Enter to advance
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowTrash((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
            showTrash
              ? 'border-rose-300 bg-rose-50 text-rose-700'
              : 'border-[#E7DFD1] bg-white text-[#6C5D50] hover:border-rose-300 hover:text-rose-700'
          }`}
        >
          <Trash2 className="h-3.5 w-3.5" />
          Order Trash ({trashedOrders.length})
        </button>
      </div>

      {shortcutFeedback && (
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1510] px-4 py-1.5 text-xs font-semibold text-[#F2DFC4]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#D49A45]" />
          {shortcutFeedback}
        </div>
      )}

      {/* Collapsible Order Trash Panel */}
      {showTrash && (
        <div className="surface-card rounded-2xl border-rose-200 bg-rose-50/40 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-[#1C1510]">
              Trashed Tickets ({trashedOrders.length})
            </h3>
            {trashedOrders.length > 0 && (
              <button
                type="button"
                onClick={onEmptyTrash}
                className="rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-rose-700"
              >
                Empty Trash
              </button>
            )}
          </div>
          {trashedOrders.length === 0 ? (
            <p className="text-xs text-[#6C5D50]">Trash is clean — no discarded tickets.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {trashedOrders.map((order) => {
                const isTrashSelected = selectedTrashedId === order.id;
                return (
                  <div
                    key={order.id}
                    onClick={() => {
                      setSelectedTrashedId(order.id);
                      setSelectedOrderId(null);
                    }}
                    className={`cursor-pointer rounded-xl border bg-white p-3.5 transition ${
                      isTrashSelected
                        ? 'border-rose-400 shadow-sm ring-2 ring-rose-500'
                        : 'border-rose-200 hover:border-rose-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="tabular-nums text-sm font-extrabold text-[#1C1510]">
                        {order.order_number} · {order.table_code}
                      </span>
                      <span className="tabular-nums text-xs font-bold text-[#6B3E26]">
                        {formatINR(order.total)}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#6C5D50]">
                      {order.items.map((i) => `${i.quantity}× ${i.item_name}`).join(', ')}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRestoreOrder(order.id);
                        }}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#FBF5EC] py-1.5 text-xs font-bold text-[#6B3E26] ring-1 ring-[#D49A45]/40 hover:bg-[#F2DFC4]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Restore
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteForever(order.id);
                        }}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-rose-600 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete Forever
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3-Column Live Kanban Board */}
      <div className="grid gap-4 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const list = sortOrders(
            visibleOrders.filter((o) => o.status === col.id),
            sorts[col.id]
          );

          return (
            <div key={col.id} className="flex min-h-[420px] flex-col rounded-2xl border border-[#E7DFD1] bg-[#F5EFE6]/70 p-3">
              {/* Column Header with Independent Sort */}
              <div className="mb-3 flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2">
                  <col.icon className={`h-4 w-4 ${col.accent}`} />
                  <h3 className="text-sm font-extrabold text-[#1C1510]">{col.title}</h3>
                  <span className={`tabular-nums rounded-full px-2 py-0.5 text-[11px] font-bold ${col.badgeBg}`}>
                    {list.length}
                  </span>
                </div>

                <label className="inline-flex items-center gap-1 rounded-lg border border-[#E7DFD1] bg-white px-2 py-1 text-[10px] font-semibold text-[#6C5D50]">
                  <ArrowUpDown className="h-3 w-3 text-[#9A5B32]" />
                  <select
                    value={sorts[col.id]}
                    onChange={(e) => setColumnSort(col.id, e.target.value as ColumnSortMode)}
                    className="bg-transparent text-[10px] font-bold text-[#1C1510] outline-none"
                  >
                    {(Object.keys(SORT_LABELS) as ColumnSortMode[]).map((mode) => (
                      <option key={mode} value={mode}>
                        {SORT_LABELS[mode]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Ticket List */}
              {list.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#D8CBB9] bg-white/50 p-6 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBF5EC] text-[#B5883B] ring-1 ring-[#E7DFD1]">
                    <col.icon className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-xs font-bold text-[#6C5D50]">All clear</p>
                  <p className="mt-0.5 text-[11px] text-[#9A8B7C]">
                    No tickets in {col.title.toLowerCase()}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {list.map((order) => {
                    const mins = getElapsedMinutes(order.created_at);
                    const isUrgent = order.status !== 'delivered' && mins >= 20;
                    const isWarn = order.status !== 'delivered' && mins >= 10 && mins < 20;

                    const isSelected = selectedOrderId === order.id;

                    return (
                      <div
                        key={order.id}
                        onClick={() => {
                          setSelectedOrderId(order.id);
                          setSelectedTrashedId(null);
                        }}
                        className={`surface-card cursor-pointer rounded-2xl p-3.5 transition ${
                          isSelected
                            ? 'border-[#6B3E26] shadow-md ring-2 ring-[#6B3E26]'
                            : isUrgent
                              ? 'border-rose-400 ring-1 ring-rose-300'
                              : isWarn
                                ? 'border-amber-400 ring-1 ring-amber-200'
                                : ''
                        }`}
                      >
                        {isSelected && (
                          <div className="mb-2 flex items-center justify-between">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF5EC] px-2.5 py-0.5 text-[10px] font-bold text-[#6B3E26] ring-1 ring-[#D49A45]/50">
                              Selected · Press Del
                            </span>
                          </div>
                        )}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="rounded-lg bg-[#1C1510] px-2 py-0.5 tabular-nums text-xs font-extrabold text-[#F2DFC4]">
                                {order.table_code}
                              </span>
                              <span className="tabular-nums text-xs font-bold text-[#6C5D50]">
                                {order.order_number}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-[11px] text-[#6C5D50]">
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Users className="h-3 w-3" /> {order.guest_count}G
                              </span>
                              {order.guest_name && (
                                <span className="inline-flex items-center gap-1 font-semibold text-[#6B3E26]">
                                  <Sparkles className="h-3 w-3 text-[#D49A45]" />
                                  {order.guest_name}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="text-right">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 tabular-nums text-[10px] font-bold ${
                                isUrgent
                                  ? 'bg-rose-100 text-rose-700'
                                  : isWarn
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-[#FAF7F2] text-[#6C5D50]'
                              }`}
                            >
                              <Clock className="h-3 w-3" />
                              {formatElapsed(order.created_at)}
                            </span>
                            <p className="mt-1 tabular-nums text-sm font-extrabold text-[#1C1510]">
                              {formatINR(order.total)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 space-y-1.5 border-t border-[#E7DFD1] pt-2.5">
                          {order.items.map((it, idx) => (
                            <div key={idx} className="text-xs">
                              <div className="flex items-start gap-1.5">
                                <span className="mt-0.5 inline-flex h-4 min-w-[22px] shrink-0 items-center justify-center rounded bg-[#F2DFC4] px-1 tabular-nums text-[10px] font-extrabold text-[#1C1510]">
                                  {it.quantity}×
                                </span>
                                <span className="font-semibold text-[#1C1510]">{it.item_name}</span>
                              </div>
                              {it.addons?.length > 0 && (
                                <p className="pl-7 text-[10px] text-[#6C5D50]">
                                  + {it.addons.map((a) => a.name).join(', ')}
                                </p>
                              )}
                              {it.notes && (
                                <p className="pl-7 text-[10px] italic text-[#9A5B32]">
                                  Note: {it.notes}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>

                        {order.notes && (
                          <div className="mt-2.5 rounded-lg bg-[#FBF5EC] px-2.5 py-1.5 text-[11px] font-medium text-[#6B3E26]">
                            “{order.notes}”
                          </div>
                        )}

                        <div className="mt-3 flex items-center gap-2 border-t border-[#E7DFD1] pt-2.5">
                          {col.next && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onAdvanceStatus(order.id, col.next!);
                              }}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#6B3E26] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#56301C]"
                            >
                              {col.nextLabel}
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTrashOrder(order.id);
                            }}
                            className={`inline-flex items-center justify-center gap-1 rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] px-3 py-2 text-xs font-semibold text-[#6C5D50] transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 ${
                              !col.next ? 'flex-1' : ''
                            }`}
                            title="Move to Trash (Delete)"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {!col.next && 'Move to Trash'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
