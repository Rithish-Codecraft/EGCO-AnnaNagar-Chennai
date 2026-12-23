import { ArrowRight, ShoppingBag } from 'lucide-react';
import { formatINR } from '../../lib/time';

interface StickyCartBarProps {
  tableCode: string;
  count: number;
  total: number;
  onOpenCart: () => void;
}

export function StickyCartBar({ tableCode, count, total, onOpenCart }: StickyCartBarProps) {
  if (count <= 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-4 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <button
          type="button"
          onClick={onOpenCart}
          className="brand-luxury-surface group flex w-full items-center justify-between gap-3 rounded-2xl border border-[#D49A45]/45 px-4 py-3.5 text-left text-[#FAF7F2] shadow-2xl shadow-[#1C1510]/40 transition hover:border-[#D49A45] sm:px-5"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D49A45] text-[#1C1510] shadow-inner">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <div>
              <p className="tabular-nums text-xs font-semibold text-[#F2DFC4]">
                {count} {count === 1 ? 'item' : 'items'} · Table {tableCode}
              </p>
              <p className="tabular-nums text-base font-extrabold text-white">
                {formatINR(total)}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D49A45] px-4 py-2 text-xs font-extrabold text-[#1C1510] transition group-hover:bg-[#F2DFC4] sm:px-5 sm:text-sm">
            Book Order
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </button>
      </div>
    </div>
  );
}
