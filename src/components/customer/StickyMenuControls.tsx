import { Search, X } from 'lucide-react';
import type { SourceBrand } from '../../types';

export type QuickFilter = 'all' | 'signatures' | 'combos' | 'beverages' | 'veg' | 'egg' | 'non-veg';

interface StickyMenuControlsProps {
  search: string;
  onSearchChange: (val: string) => void;
  sourceFilter: 'All' | SourceBrand;
  onSourceChange: (val: 'All' | SourceBrand) => void;
  quickFilter: QuickFilter;
  onQuickFilterChange: (val: QuickFilter) => void;
}

const QUICK_PILLS: Array<{ id: QuickFilter; label: string }> = [
  { id: 'all', label: 'All Menu' },
  { id: 'signatures', label: 'Signatures' },
  { id: 'combos', label: 'Platters & Combos' },
  { id: 'beverages', label: 'Coffee & Matcha' },
  { id: 'veg', label: 'Veg' },
  { id: 'egg', label: 'Egg' },
  { id: 'non-veg', label: 'Non-Veg' },
];

export function StickyMenuControls({
  search,
  onSearchChange,
  sourceFilter,
  onSourceChange,
  quickFilter,
  onQuickFilterChange,
}: StickyMenuControlsProps) {
  return (
    <div className="sticky top-[60px] z-30 mt-5 border-y border-[#E7DFD1] bg-[#FAF7F2]/95 backdrop-blur-md">
      <div className="mx-auto max-w-6xl space-y-2.5 px-4 py-3 sm:px-6">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C5D50]" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search eggs, shakshuka, ramen, cold coffee..."
              className="w-full rounded-full border border-[#E7DFD1] bg-[#FFFFFF] py-2 pl-10 pr-9 text-sm text-[#1C1510] placeholder-[#6C5D50]/70 outline-none transition focus:border-[#9A5B32]"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#6C5D50] hover:bg-[#FAF7F2]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Sub-brand Segmented Switch */}
          <div className="inline-flex shrink-0 rounded-full border border-[#E7DFD1] bg-[#FFFFFF] p-1">
            {(['All', 'Egg & Kitchen', 'Coffee Bar'] as const).map((brand) => {
              const active = sourceFilter === brand;
              return (
                <button
                  key={brand}
                  type="button"
                  onClick={() => onSourceChange(brand)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#1C1510] text-[#F2DFC4] shadow-sm'
                      : 'text-[#6C5D50] hover:text-[#1C1510]'
                  }`}
                >
                  {brand}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Filter Pills */}
        <div className="hide-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
          {QUICK_PILLS.map((pill) => {
            const active = quickFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onQuickFilterChange(pill.id)}
                className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#6B3E26] text-white shadow-sm'
                    : 'border border-[#E7DFD1] bg-[#FFFFFF] text-[#6C5D50] hover:border-[#D49A45] hover:text-[#1C1510]'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
