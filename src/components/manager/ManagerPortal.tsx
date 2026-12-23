import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  ChefHat,
  ExternalLink,
  LayoutGrid,
  Menu,
  QrCode,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { STAFF_AUTH_PAUSED } from '../../config/shop';
import {
  emptyTrashedOrders,
  fetchActiveOrders,
  fetchFloorLayout,
  fetchMenu,
  fetchTableSessions,
  fetchTrashedOrders,
  manageTableSession,
  permanentlyDeleteOrder,
  restoreOrder,
  saveFloorLayout,
  subscribeRealtime,
  trashOrder,
  updateMenuItem,
  updateOrderStatus,
} from '../../lib/dataStore';
import { getISTClockString } from '../../lib/time';
import type { FloorTable, MenuCategory, MenuItem, Order, OrderStatus, TableSession } from '../../types';
import { BrandMark } from '../BrandMark';
import { StaffAuthGate } from '../StaffAuthGate';
import { FloorMapTab } from './FloorMapTab';
import { KitchenOrdersTab } from './KitchenOrdersTab';
import { MenuStockTab } from './MenuStockTab';
import { TableQRsTab } from './TableQRsTab';

type ManagerTab = 'kds' | 'floor' | 'menu' | 'qrs';

interface ManagerPortalProps {
  onNavigate: (path: string) => void;
}

function playOrderChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.48);
  } catch {
    // ignore autoplay restriction
  }
}

export function ManagerPortal({ onNavigate }: ManagerPortalProps) {
  const [tab, setTab] = useState<ManagerTab>('kds');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clock, setClock] = useState(() => getISTClockString());
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [orders, setOrders] = useState<Order[]>([]);
  const [trashedOrders, setTrashedOrders] = useState<Order[]>([]);
  const [sessions, setSessions] = useState<TableSession[]>([]);
  const [tables, setTables] = useState<FloorTable[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);

  const knownReceivedIdsRef = useRef<Set<string> | null>(null);

  const loadAll = useCallback(async () => {
    const [ord, trash, ses, lay, menu] = await Promise.all([
      fetchActiveOrders(),
      fetchTrashedOrders(),
      fetchTableSessions(),
      fetchFloorLayout(),
      fetchMenu(),
    ]);

    const currentReceived = ord.filter((o) => o.status === 'received').map((o) => o.id);
    if (knownReceivedIdsRef.current !== null && soundEnabled) {
      const hasBrandNew = currentReceived.some((id) => !knownReceivedIdsRef.current!.has(id));
      if (hasBrandNew) playOrderChime();
    }
    knownReceivedIdsRef.current = new Set(currentReceived);

    setOrders(ord);
    setTrashedOrders(trash);
    setSessions(ses);
    setTables(lay);
    setCategories(menu.categories);
    setItems(menu.items);
  }, [soundEnabled]);

  useEffect(() => {
    void loadAll();
    const timer = setInterval(() => setClock(getISTClockString()), 1000);
    return () => clearInterval(timer);
  }, [loadAll]);

  useEffect(() => {
    const unsub = subscribeRealtime(
      ['orders', 'order_items', 'table_sessions', 'restaurant_tables', 'menu_items'],
      () => {
        void loadAll();
      }
    );
    return unsub;
  }, [loadAll]);

  const activeCount = orders.filter((o) => o.status !== 'delivered').length;

  const navGroups: Array<{
    title: string;
    links: Array<{ id: ManagerTab; label: string; icon: typeof ChefHat; badge?: number }>;
  }> = [
    {
      title: 'Operations',
      links: [
        { id: 'kds', label: 'Kitchen Orders', icon: ChefHat, badge: activeCount },
        { id: 'floor', label: 'Floor Map', icon: LayoutGrid },
      ],
    },
    {
      title: 'Catalog & Print',
      links: [
        { id: 'menu', label: 'Menu & Stock', icon: UtensilsCrossed },
        { id: 'qrs', label: 'Table QRs', icon: QrCode },
      ],
    },
  ];

  const handleAdvanceStatus = async (orderId: string, status: OrderStatus) => {
    await updateOrderStatus(orderId, status);
    await loadAll();
  };

  const handleTrash = async (orderId: string) => {
    await trashOrder(orderId);
    await loadAll();
  };

  const handleRestore = async (orderId: string) => {
    await restoreOrder(orderId);
    await loadAll();
  };

  const handleDeleteForever = async (orderId: string) => {
    await permanentlyDeleteOrder(orderId);
    await loadAll();
  };

  const handleEmptyTrash = async () => {
    await emptyTrashedOrders();
    await loadAll();
  };

  const handleUpdateItem = async (itemId: string, patch: { price?: number; in_stock?: boolean }) => {
    await updateMenuItem(itemId, patch);
    await loadAll();
  };

  const handleSaveLayout = async (next: FloorTable[]) => {
    const saved = await saveFloorLayout(next);
    setTables(saved);
    return saved;
  };

  const handleSeatTable = async (tableCode: string, guestCount: number, guestName?: string) => {
    await manageTableSession(tableCode, 'seat', guestCount, guestName);
    await loadAll();
  };

  const handleVacateTable = async (tableCode: string) => {
    await manageTableSession(tableCode, 'vacate');
    await loadAll();
  };

  const tabTitles: Record<ManagerTab, string> = {
    kds: 'Kitchen Orders (KDS)',
    floor: '2D Surface Map & Booking Layout',
    menu: 'Menu & Live Stock Control',
    qrs: 'A6 Table QR Print Sheet',
  };

  return (
    <StaffAuthGate requiredRole="manager">
      <div className="print-reset-shell flex min-h-screen bg-[#FAF7F2]">
        {/* Fixed 256px Dark Espresso Sidebar (Desktop) */}
        <aside className="no-print brand-luxury-surface fixed inset-y-0 left-0 z-40 hidden w-[256px] flex-col border-r border-[#B5883B]/20 text-[#FAF7F2] lg:flex">
          <div className="border-b border-white/10 px-5 py-5">
            <BrandMark variant="light" />
            <div className="mt-4 flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-[#E7DFD1]">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Live Shift
              </span>
              <span className="tabular-nums font-bold text-[#D49A45]">{activeCount} Active</span>
            </div>
          </div>

          <nav className="flex-1 space-y-6 px-3.5 py-5">
            {navGroups.map((group) => (
              <div key={group.title}>
                <p className="mb-2 px-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D49A45]/80">
                  {group.title}
                </p>
                <div className="space-y-1">
                  {group.links.map((link) => {
                    const active = tab === link.id;
                    return (
                      <button
                        key={link.id}
                        type="button"
                        onClick={() => setTab(link.id)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                          active
                            ? 'bg-[#D49A45] text-[#1C1510] shadow-sm'
                            : 'text-[#E7DFD1]/85 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <link.icon className="h-4 w-4" />
                          {link.label}
                        </span>
                        {typeof link.badge === 'number' && link.badge > 0 && (
                          <span
                            className={`tabular-nums rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              active ? 'bg-[#1C1510] text-[#F2DFC4]' : 'bg-[#D49A45] text-[#1C1510]'
                            }`}
                          >
                            {link.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="space-y-2 border-t border-white/10 p-4 text-xs">
            <button
              type="button"
              onClick={() => onNavigate('/owner')}
              className="flex w-full items-center justify-between rounded-xl bg-white/10 px-3 py-2 font-semibold text-[#F2DFC4] transition hover:bg-white/15"
            >
              <span className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#D49A45]" />
                Owner Analytics
              </span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex w-full items-center justify-center rounded-xl border border-white/15 py-2 text-[11px] font-semibold text-[#E7DFD1]/80 hover:bg-white/5"
            >
              Open Customer Menu →
            </button>
            {STAFF_AUTH_PAUSED && (
              <p className="pt-1 text-center text-[10px] font-medium text-[#D49A45]/75">
                Quick Rollout Mode · Auth Paused
              </p>
            )}
          </div>
        </aside>

        {/* Mobile/Tablet Header Drawer */}
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 z-50 flex lg:hidden">
            <div className="brand-luxury-surface flex w-64 flex-col p-5 text-white">
              <div className="mb-6 flex items-center justify-between">
                <BrandMark variant="light" size="sm" />
                <button type="button" onClick={() => setMobileMenuOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-2">
                {navGroups.flatMap((g) => g.links).map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => {
                      setTab(link.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                      tab === link.id ? 'bg-[#D49A45] text-[#1C1510]' : 'text-[#E7DFD1]'
                    }`}
                  >
                    <link.icon className="h-4 w-4" />
                    {link.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          </div>
        )}

        {/* Main Workspace */}
        <div className="print-reset-shell flex min-h-screen flex-1 flex-col lg:pl-[256px]">
          <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E7DFD1] bg-[#FFFFFF]/95 px-4 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-[#E7DFD1] p-1.5 text-[#1C1510] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="font-display text-lg font-semibold text-[#1C1510] sm:text-xl">
                {tabTitles[tab]}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <span className="tabular-nums rounded-full bg-[#FBF5EC] px-3 py-1 text-xs font-bold text-[#6B3E26] ring-1 ring-[#E7DFD1]">
                {clock} IST
              </span>
            </div>
          </header>

          <main className="print-reset-shell flex-1 p-4 sm:p-6">
            {tab === 'kds' && (
              <KitchenOrdersTab
                orders={orders}
                trashedOrders={trashedOrders}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled((v) => !v)}
                onAdvanceStatus={handleAdvanceStatus}
                onTrashOrder={handleTrash}
                onRestoreOrder={handleRestore}
                onDeleteForever={handleDeleteForever}
                onEmptyTrash={handleEmptyTrash}
              />
            )}

            {tab === 'floor' && (
              <FloorMapTab
                tables={tables}
                orders={orders}
                sessions={sessions}
                onSaveLayout={handleSaveLayout}
                onSeatTable={handleSeatTable}
                onVacateTable={handleVacateTable}
                onAdvanceOrderStatus={handleAdvanceStatus}
              />
            )}

            {tab === 'menu' && (
              <MenuStockTab
                categories={categories}
                items={items}
                onUpdateItem={handleUpdateItem}
              />
            )}

            {tab === 'qrs' && <TableQRsTab tables={tables} />}
          </main>
        </div>
      </div>
    </StaffAuthGate>
  );
}
