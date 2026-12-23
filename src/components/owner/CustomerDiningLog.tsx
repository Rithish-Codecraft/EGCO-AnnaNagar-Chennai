import { useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { formatINR, formatISTDateShort, formatISTTime } from '../../lib/time';
import type { Order } from '../../types';

interface CustomerDiningLogProps {
  orders: Order[];
}

export function CustomerDiningLog({ orders }: CustomerDiningLogProps) {
  const [search, setSearch] = useState('');

  const filtered = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${o.order_number} ${o.table_code} ${o.guest_name || ''} ${o.guest_phone || ''}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <section id="log" className="surface-card overflow-hidden rounded-3xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A5B32]">
            Audit Ledger
          </p>
          <h2 className="font-display text-xl font-semibold text-[#1C1510]">
            Customer Dining Log
          </h2>
        </div>

        <div className="relative min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6C5D50]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter ticket, table, guest..."
            className="w-full rounded-full border border-[#E7DFD1] bg-[#FAF7F2] py-1.5 pl-9 pr-3 text-xs text-[#1C1510] outline-none focus:border-[#9A5B32]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-6 text-center text-xs text-[#6C5D50]">
          No dining records match this window yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-[#E7DFD1] text-[10px] font-bold uppercase tracking-wider text-[#6C5D50]">
              <tr>
                <th className="py-2.5 pr-3">Order #</th>
                <th className="py-2.5 pr-3">Table</th>
                <th className="py-2.5 pr-3">Guests</th>
                <th className="py-2.5 pr-3">Guest / Club</th>
                <th className="py-2.5 pr-3">Time (IST)</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Bill</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7DFD1]">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[#FAF7F2]/60">
                  <td className="py-2.5 pr-3 tabular-nums font-bold text-[#1C1510]">
                    {o.order_number}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className="rounded-md bg-[#1C1510] px-2 py-0.5 tabular-nums text-[10px] font-bold text-[#F2DFC4]">
                      {o.table_code}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 tabular-nums text-[#6C5D50]">{o.guest_count}G</td>
                  <td className="py-2.5 pr-3">
                    {o.guest_name || o.guest_phone ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#6B3E26]">
                        {o.loyalty_unlocked && <Sparkles className="h-3 w-3 text-[#D49A45]" />}
                        {o.guest_name || o.guest_phone}
                      </span>
                    ) : (
                      <span className="text-[#9A8B7C]">Walk-in</span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 tabular-nums text-[#6C5D50]">
                    {formatISTDateShort(o.created_at)} · {formatISTTime(o.created_at)}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${
                        o.status === 'delivered'
                          ? 'bg-sky-100 text-sky-800'
                          : o.status === 'in_kitchen'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#F2DFC4] text-[#6B3E26]'
                      }`}
                    >
                      {o.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-2.5 text-right tabular-nums font-extrabold text-[#1C1510]">
                    {formatINR(o.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
