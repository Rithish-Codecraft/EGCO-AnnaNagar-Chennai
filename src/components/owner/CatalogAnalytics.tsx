import { useMemo } from 'react';
import { formatINR } from '../../lib/time';
import type { Order } from '../../types';

interface CatalogAnalyticsProps {
  orders: Order[];
}

export function CatalogAnalytics({ orders }: CatalogAnalyticsProps) {
  const stats = useMemo(() => {
    const brandMap: Record<string, { revenue: number; qty: number }> = {
      'Egg & Kitchen': { revenue: 0, qty: 0 },
      'Coffee Bar': { revenue: 0, qty: 0 },
    };
    const catMap: Record<string, { revenue: number; qty: number }> = {};
    const dishMap: Record<string, { name: string; brand: string; qty: number; revenue: number }> = {};

    for (const o of orders) {
      for (const it of o.items) {
        const br = it.source_brand === 'Coffee Bar' ? 'Coffee Bar' : 'Egg & Kitchen';
        brandMap[br].revenue += it.line_total;
        brandMap[br].qty += it.quantity;

        const c = it.category_name || 'Specialty';
        if (!catMap[c]) catMap[c] = { revenue: 0, qty: 0 };
        catMap[c].revenue += it.line_total;
        catMap[c].qty += it.quantity;

        const key = it.item_name;
        if (!dishMap[key]) dishMap[key] = { name: it.item_name, brand: br, qty: 0, revenue: 0 };
        dishMap[key].qty += it.quantity;
        dishMap[key].revenue += it.line_total;
      }
    }

    const totalRev = Math.max(1, brandMap['Egg & Kitchen'].revenue + brandMap['Coffee Bar'].revenue);
    const categories = Object.entries(catMap)
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.revenue - a.revenue);
    const maxCatRev = Math.max(1, ...categories.map((c) => c.revenue));

    const topDishes = Object.values(dishMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);

    return { brandMap, totalRev, categories, maxCatRev, topDishes };
  }, [orders]);

  const kitchenShare = Math.round(
    (stats.brandMap['Egg & Kitchen'].revenue / stats.totalRev) * 100
  );
  const coffeeShare = orders.length > 0 ? 100 - kitchenShare : 0;

  return (
    <section id="catalog" className="grid gap-4 lg:grid-cols-2">
      {/* Brand Mix + Sales by Category */}
      <div className="space-y-4">
        <div className="surface-card rounded-3xl p-5 sm:p-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A5B32]">
            Station Split
          </p>
          <h2 className="font-display text-xl font-semibold text-[#1C1510]">
            Brand / Source Mix
          </h2>

          <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#F2DFC4] flex">
            <div
              className="h-full bg-[#6B3E26] transition-all"
              style={{ width: `${orders.length > 0 ? kitchenShare : 50}%` }}
            />
            <div
              className="h-full bg-[#D49A45] transition-all"
              style={{ width: `${orders.length > 0 ? coffeeShare : 50}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {(['Egg & Kitchen', 'Coffee Bar'] as const).map((brand) => {
              const info = stats.brandMap[brand];
              const pct = orders.length > 0 ? (brand === 'Egg & Kitchen' ? kitchenShare : coffeeShare) : 0;
              return (
                <div key={brand} className="rounded-2xl bg-[#FAF7F2] p-3.5 ring-1 ring-[#E7DFD1]">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#1C1510]">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        brand === 'Egg & Kitchen' ? 'bg-[#6B3E26]' : 'bg-[#D49A45]'
                      }`}
                    />
                    {brand}
                  </div>
                  <p className="tabular-nums mt-1.5 text-lg font-extrabold text-[#1C1510]">
                    {formatINR(info.revenue)}
                  </p>
                  <p className="tabular-nums text-[11px] text-[#6C5D50]">
                    {pct}% share · {info.qty} items
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="surface-card rounded-3xl p-5 sm:p-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A5B32]">
            Course Performance
          </p>
          <h2 className="font-display text-xl font-semibold text-[#1C1510]">
            Sales by Category
          </h2>

          {stats.categories.length === 0 ? (
            <p className="mt-4 text-xs text-[#6C5D50]">No sales recorded in this reporting window.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {stats.categories.map((cat) => (
                <div key={cat.name}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-bold text-[#1C1510]">{cat.name}</span>
                    <span className="tabular-nums font-semibold text-[#6B3E26]">
                      {formatINR(cat.revenue)} ({cat.qty})
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#FBF5EC]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#6B3E26] to-[#D49A45]"
                      style={{ width: `${Math.round((cat.revenue / stats.maxCatRev) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Selling Dishes */}
      <div className="surface-card rounded-3xl p-5 sm:p-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A5B32]">
          Menu Leaders
        </p>
        <h2 className="font-display text-xl font-semibold text-[#1C1510]">
          Top Selling Dishes
        </h2>

        {stats.topDishes.length === 0 ? (
          <p className="mt-4 text-xs text-[#6C5D50]">
            Once guests book orders, top performers will rank here automatically.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E7DFD1] text-[10px] font-bold uppercase tracking-wider text-[#6C5D50]">
                <tr>
                  <th className="py-2">#</th>
                  <th className="py-2">Dish</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7DFD1]">
                {stats.topDishes.map((d, idx) => (
                  <tr key={d.name}>
                    <td className="py-2.5 tabular-nums font-bold text-[#B5883B]">
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="py-2.5">
                      <p className="font-bold text-[#1C1510]">{d.name}</p>
                      <p className="text-[10px] text-[#6C5D50]">{d.brand}</p>
                    </td>
                    <td className="py-2.5 text-right tabular-nums font-semibold text-[#1C1510]">
                      {d.qty}
                    </td>
                    <td className="py-2.5 text-right tabular-nums font-extrabold text-[#6B3E26]">
                      {formatINR(d.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
