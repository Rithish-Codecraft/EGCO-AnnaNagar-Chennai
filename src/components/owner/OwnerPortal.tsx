import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  ChefHat,
  Download,
  ExternalLink,
  LayoutGrid,
  PieChart,
  ScrollText,
} from 'lucide-react';
import { STAFF_AUTH_PAUSED } from '../../config/shop';
import {
  fetchAllOrdersInWindow,
  fetchFloorLayout,
  fetchTableSessions,
  subscribeRealtime,
} from '../../lib/dataStore';
import { formatISTTime, getISTClockString } from '../../lib/time';
import type { FloorTable, Order, ReportWindow, TableSession } from '../../types';
import { BrandMark } from '../BrandMark';
import { StaffAuthGate } from '../StaffAuthGate';
import { CatalogAnalytics } from './CatalogAnalytics';
import { CustomerDiningLog } from './CustomerDiningLog';
import { ExecutiveKpiRibbon } from './ExecutiveKpiRibbon';
import { HourlySalesChart } from './HourlySalesChart';
import { OccupancyMatrix } from './OccupancyMatrix';

interface OwnerPortalProps {
  onNavigate: (path: string) => void;
}

export function OwnerPortal({ onNavigate }: OwnerPortalProps) {
  const [windowMode, setWindowMode] = useState<ReportWindow>('today');
  const [clock, setClock] = useState(() => getISTClockString());
  const [orders, setOrders] = useState<Order[]>([]);
  const [windowSessions, setWindowSessions] = useState<TableSession[]>([]);
  const [allSessions, setAllSessions] = useState<TableSession[]>([]);
  const [tables, setTables] = useState<FloorTable[]>([]);

  const loadData = useCallback(async () => {
    const [winData, lay, sesAll] = await Promise.all([
      fetchAllOrdersInWindow(windowMode),
      fetchFloorLayout(),
      fetchTableSessions(),
    ]);
    setOrders(winData.orders);
    setWindowSessions(winData.sessions);
    setTables(lay);
    setAllSessions(sesAll);
  }, [windowMode]);

  useEffect(() => {
    void loadData();
    const timer = setInterval(() => setClock(getISTClockString()), 1000);
    return () => clearInterval(timer);
  }, [loadData]);

  useEffect(() => {
    const unsub = subscribeRealtime(
      ['orders', 'order_items', 'table_sessions', 'restaurant_tables'],
      () => {
        void loadData();
      }
    );
    return unsub;
  }, [loadData]);

  const metrics = useMemo(() => {
    const grossRevenue = orders.reduce((s, o) => s + o.total, 0);
    const activeSessions = allSessions.filter((s) => s.status === 'active');
    const customersIn = activeSessions.reduce((s, x) => s + x.guest_count, 0);
    const customersOut = windowSessions
      .filter((s) => s.status === 'vacated')
      .reduce((s, x) => s + x.guest_count, 0);
    const totalFootfall =
      windowSessions.length > 0
        ? windowSessions.reduce((s, x) => s + x.guest_count, 0)
        : customersIn;
    const avgBill = orders.length > 0 ? grossRevenue / orders.length : 0;

    return { grossRevenue, activeSessions, customersIn, customersOut, totalFootfall, avgBill };
  }, [orders, windowSessions, allSessions]);

  function exportCsv() {
    const headers = ['Order Number', 'Table', 'Guests', 'Guest Name', 'Phone', 'Status', 'Created (IST)', 'Total (INR)', 'Items'];
    const rows = orders.map((o) => [
      o.order_number,
      o.table_code,
      String(o.guest_count),
      o.guest_name || '',
      o.guest_phone || '',
      o.status,
      formatISTTime(o.created_at),
      String(o.total),
      o.items.map((i) => `${i.quantity}x ${i.item_name}`).join('; '),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `egco-analytics-${windowMode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const sections = [
    { id: 'overview', label: 'Executive Overview', icon: BarChart3 },
    { id: 'occupancy', label: 'Occupancy Matrix', icon: LayoutGrid },
    { id: 'hourly', label: 'Hourly Performance', icon: Activity },
    { id: 'catalog', label: 'Catalog Mix', icon: PieChart },
    { id: 'log', label: 'Dining Log', icon: ScrollText },
  ];

  return (
    <StaffAuthGate requiredRole="owner">
      <div className="flex min-h-screen bg-[#FAF7F2]">
        {/* Fixed 256px Dark Espresso Sidebar */}
        <aside className="brand-luxury-surface fixed inset-y-0 left-0 z-40 hidden w-[256px] flex-col border-r border-[#B5883B]/20 text-[#FAF7F2] lg:flex">
          <div className="border-b border-white/10 px-5 py-5">
            <BrandMark variant="light" />
            <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D49A45]">
              Owner Executive Suite
            </p>
          </div>

          <nav className="flex-1 space-y-1 px-3.5 py-5">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#E7DFD1]/85 transition hover:bg-white/10 hover:text-white"
              >
                <s.icon className="h-4 w-4 text-[#D49A45]" />
                {s.label}
              </a>
            ))}
          </nav>

          <div className="space-y-2 border-t border-white/10 p-4 text-xs">
            <button
              type="button"
              onClick={() => onNavigate('/manager')}
              className="flex w-full items-center justify-between rounded-xl bg-white/10 px-3 py-2 font-semibold text-[#F2DFC4] hover:bg-white/15"
            >
              <span className="flex items-center gap-2">
                <ChefHat className="h-4 w-4 text-[#D49A45]" />
                Manager POS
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

        {/* Main Content */}
        <div className="flex min-h-screen flex-1 flex-col lg:pl-[256px]">
          <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#E7DFD1] bg-[#FFFFFF]/95 px-4 py-3 backdrop-blur-md sm:px-6">
            <div>
              <h1 className="font-display text-lg font-semibold text-[#1C1510] sm:text-xl">
                EGCO Executive Analytics
              </h1>
              <p className="tabular-nums text-[11px] text-[#6C5D50]">
                Anna Nagar East · {clock} IST
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full border border-[#E7DFD1] bg-[#FAF7F2] p-1">
                {([
                  { id: 'today', label: 'Today Live' },
                  { id: 'yesterday', label: 'Yesterday' },
                  { id: 'last_7_days', label: 'Last 7 Days' },
                ] as const).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWindowMode(w.id)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      windowMode === w.id
                        ? 'bg-[#1C1510] text-[#F2DFC4]'
                        : 'text-[#6C5D50] hover:text-[#1C1510]'
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#6B3E26] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#56301C]"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            </div>
          </header>

          <main className="space-y-6 p-4 sm:p-6">
            <ExecutiveKpiRibbon
              grossRevenue={metrics.grossRevenue}
              customersIn={metrics.customersIn}
              customersOut={metrics.customersOut}
              totalFootfall={metrics.totalFootfall}
              avgBill={metrics.avgBill}
              orderCount={orders.length}
            />
            <OccupancyMatrix
              tables={tables}
              activeSessions={metrics.activeSessions}
              orders={orders}
            />
            <HourlySalesChart orders={orders} />
            <CatalogAnalytics orders={orders} />
            <CustomerDiningLog orders={orders} />
          </main>
        </div>
      </div>
    </StaffAuthGate>
  );
}
