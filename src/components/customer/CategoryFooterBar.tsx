import { ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react';
import type { MenuCategory } from '../../types';

interface CategoryFooterBarProps {
  nextCategory: MenuCategory | null;
  cartCount: number;
  onBackToAll: () => void;
  onNextCategory: (cat: MenuCategory) => void;
  onOpenCart: () => void;
}

export function CategoryFooterBar({
  nextCategory,
  cartCount,
  onBackToAll,
  onNextCategory,
  onOpenCart,
}: CategoryFooterBarProps) {
  return (
    <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-[#E7DFD1] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center sm:justify-between">
      <button
        type="button"
        onClick={onBackToAll}
        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E7DFD1] bg-[#FAF7F2] px-4 py-2.5 text-xs font-bold text-[#1C1510] transition hover:border-[#D49A45]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Courses
      </button>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {nextCategory && (
          <button
            type="button"
            onClick={() => onNextCategory(nextCategory)}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D49A45] bg-[#FBF5EC] px-4 py-2.5 text-xs font-bold text-[#6B3E26] transition hover:bg-[#F2DFC4]"
          >
            <span>Next: {nextCategory.name}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={onOpenCart}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#6B3E26] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#56301C]"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          <span className="tabular-nums">Book Order ({cartCount})</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
