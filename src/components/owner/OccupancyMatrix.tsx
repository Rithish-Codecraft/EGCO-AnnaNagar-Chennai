import { formatINR } from '../../lib/time';
import type { FloorTable, FloorTableStatus, Order, TableSession } from '../../types';

interface OccupancyMatrixProps {
  tables: FloorTable[];
  activeSessions: TableSession[];
  orders: Order[];
}

export function OccupancyMatrix({ tables, activeSessions, orders }: OccupancyMatrixProps) {
  const sorted = [...tables].sort((a, b) =>
    a.code.localeCompare(b.code, undefined, { numeric: true })
  );

  return (
    <section id="occupancy" className="surface-card rounded-3xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A5B32]">
            Real-Time Floor
          </p>
          <h2 className="font-display text-xl font-semibold text-[#1C1510]">
            Live Table Occupancy Matrix
          </h2>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1.5 text-emerald-800">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Free
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-800">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Ordering
          </span>
          <span className="inline-flex items-center gap-1.5 text-sky-800">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-500" /> Delivered
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
        {sorted.map((t) => {
          const ses = activeSessions.find((s) => s.table_code === t.code && s.status === 'active');
          const tOrders = ses
            ? orders.filter((o) => o.session_id === ses.id)
            : orders.filter((o) => o.table_code === t.code && o.status !== 'delivered');
          const bill = tOrders.reduce((s, o) => s + o.total, 0);

          let status: FloorTableStatus = 'free';
          if (tOrders.some((o) => o.status !== 'delivered')) status = 'active';
          else if (tOrders.length > 0) status = 'delivered';
          else if (ses) status = 'active';

          const style =
            status === 'free'
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
              : status === 'active'
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-sky-300 bg-sky-50 text-sky-900';

          return (
            <div key={t.code} className={`rounded-2xl border p-3 transition ${style}`}>
              <div className="flex items-center justify-between">
                <span className="tabular-nums text-sm font-extrabold">{t.code}</span>
                <span className="tabular-nums text-[10px] font-semibold opacity-75">
                  {t.capacity}S
                </span>
              </div>
              <p className="mt-2 tabular-nums text-xs font-bold">
                {status === 'free' ? 'Available' : formatINR(bill)}
              </p>
              <p className="text-[10px] font-medium opacity-80">
                {ses ? `${ses.guest_count} guests` : t.zone}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
