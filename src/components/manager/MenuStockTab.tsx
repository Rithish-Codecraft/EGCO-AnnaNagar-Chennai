import { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { withDishImageVersion } from '../../lib/media';
import type { MenuCategory, MenuItem } from '../../types';
import { DietaryBadge } from '../DietaryBadge';

interface MenuStockTabProps {
  categories: MenuCategory[];
  items: MenuItem[];
  onUpdateItem: (itemId: string, patch: { price?: number; in_stock?: boolean }) => Promise<void>;
}

export function MenuStockTab({ categories, items, onUpdateItem }: MenuStockTabProps) {
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState<'All' | 'Egg & Kitchen' | 'Coffee Bar'>('All');
  const [editingPrice, setEditingPrice] = useState<Record<string, string>>({});
  const [savedFlash, setSavedFlash] = useState<string | null>(null);

  const catMap = useMemo(() => {
    const m: Record<string, string> = {};
    for (const c of categories) m[c.id] = c.name;
    return m;
  }, [categories]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((it) => {
      if (brandFilter !== 'All' && it.source_brand !== brandFilter) return false;
      if (q && !`${it.name} ${catMap[it.category_id] || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, brandFilter, search, catMap]);

  async function savePrice(item: MenuItem) {
    const raw = editingPrice[item.id];
    if (raw === undefined) return;
    const parsed = parseFloat(raw);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    await onUpdateItem(item.id, { price: Math.round(parsed) });
    setEditingPrice((prev) => {
      const next = { ...prev };
      delete next[item.id];
      return next;
    });
    setSavedFlash(item.id);
    setTimeout(() => setSavedFlash((p) => (p === item.id ? null : p)), 1600);
  }

  return (
    <div className="space-y-4">
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C5D50]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dish or category..."
            className="w-full rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] py-2 pl-10 pr-4 text-xs text-[#1C1510] outline-none focus:border-[#9A5B32]"
          />
        </div>
        <div className="inline-flex rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] p-1">
          {(['All', 'Egg & Kitchen', 'Coffee Bar'] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBrandFilter(b)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                brandFilter === b ? 'bg-[#1C1510] text-[#F2DFC4]' : 'text-[#6C5D50]'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      <div className="surface-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-[#E7DFD1] bg-[#FBF5EC] text-[10px] font-bold uppercase tracking-wider text-[#6C5D50]">
              <tr>
                <th className="px-4 py-3">Dish</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Station</th>
                <th className="px-4 py-3">Price (₹)</th>
                <th className="px-4 py-3 text-right">Stock Status (86)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7DFD1]">
              {filtered.map((item) => {
                const draft = editingPrice[item.id] ?? String(item.price);
                const dirty = editingPrice[item.id] !== undefined && Number(draft) !== item.price;

                return (
                  <tr key={item.id} className="hover:bg-[#FAF7F2]/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={withDishImageVersion(item.image_path)}
                          alt={item.name}
                          className="h-10 w-12 shrink-0 rounded-lg object-cover ring-1 ring-[#E7DFD1]"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <DietaryBadge dietary={item.dietary} />
                            <span className="font-bold text-[#1C1510]">{item.name}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#6C5D50]">{catMap[item.category_id] || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-[#FBF5EC] px-2.5 py-0.5 text-[10px] font-bold text-[#6B3E26] ring-1 ring-[#E7DFD1]">
                        {item.source_brand}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#6C5D50]">₹</span>
                        <input
                          type="number"
                          min={0}
                          value={draft}
                          onChange={(e) =>
                            setEditingPrice((prev) => ({ ...prev, [item.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') void savePrice(item);
                          }}
                          className="w-20 rounded-lg border border-[#E7DFD1] bg-white px-2.5 py-1 tabular-nums font-bold text-[#1C1510] outline-none focus:border-[#9A5B32]"
                        />
                        {dirty && (
                          <button
                            type="button"
                            onClick={() => void savePrice(item)}
                            className="rounded-lg bg-[#6B3E26] px-2 py-1 text-[10px] font-bold text-white"
                          >
                            Save
                          </button>
                        )}
                        {savedFlash === item.id && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700">
                            <Check className="h-3 w-3" /> Saved
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => void onUpdateItem(item.id, { in_stock: !item.in_stock })}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition ${
                          item.in_stock
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            item.in_stock ? 'bg-emerald-600' : 'bg-rose-600'
                          }`}
                        />
                        {item.in_stock ? 'In Stock' : '86 / Sold Out'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
