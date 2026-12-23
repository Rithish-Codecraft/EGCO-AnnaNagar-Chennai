import { ArrowRight, Plus, Sparkles } from 'lucide-react';
import { SHOP_CONFIG } from '../../config/shop';
import { withDishImageVersion } from '../../lib/media';
import { formatINR, formatTime12h, isItemAvailableInCurrentWindow, isShopOpenNow } from '../../lib/time';
import type { MenuItem } from '../../types';
import { DietaryBadge } from '../DietaryBadge';

interface SignaturesCarouselProps {
  items: MenuItem[];
  openTime?: string;
  closeTime?: string;
  onViewDish: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

export function SignaturesCarousel({
  items,
  openTime = SHOP_CONFIG.openTime,
  closeTime = SHOP_CONFIG.closeTime,
  onViewDish,
  onQuickAdd,
}: SignaturesCarouselProps) {
  if (items.length === 0) return null;
  const shopOpen = isShopOpenNow(openTime, closeTime);

  return (
    <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A5B32]">
            <Sparkles className="h-3.5 w-3.5 text-[#D49A45]" />
            Curated Highlights
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold text-[#1C1510] sm:text-3xl">
            Chef&apos;s Signatures
          </h2>
        </div>
        <span className="hidden text-xs font-medium text-[#6C5D50] sm:inline">
          Swipe to explore →
        </span>
      </div>

      <div className="hide-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">
        {items.map((item) => {
          const inWindow = isItemAvailableInCurrentWindow(item.time_window, openTime, closeTime);
          const available = item.in_stock && inWindow;

          return (
            <div
              key={item.id}
              className="surface-card-interactive group flex w-[252px] shrink-0 flex-col overflow-hidden rounded-2xl sm:w-[272px]"
            >
              <button
                type="button"
                onClick={() => onViewDish(item)}
                className="relative aspect-[5/4] w-full overflow-hidden bg-[#FBF5EC] text-left"
              >
                <img
                  src={withDishImageVersion(item.image_path)}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C1510]/60 via-transparent to-transparent" />
                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                  <span className="rounded-full bg-[#1C1510]/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F2DFC4] backdrop-blur-sm">
                    {item.short_tag || 'Signature'}
                  </span>
                </div>
                {!available && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#1C1510]/60 backdrop-blur-[2px]">
                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#1C1510]">
                      {!item.in_stock
                        ? 'Out of Stock'
                        : !shopOpen
                          ? `Opens ${formatTime12h(openTime)}`
                          : item.time_window === 'breakfast'
                            ? 'Before 12 PM'
                            : 'After 12 PM'}
                    </span>
                  </div>
                )}
              </button>

              <div className="flex flex-1 flex-col p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <DietaryBadge dietary={item.dietary} />
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-[#9A5B32]">
                    {item.source_brand}
                  </span>
                </div>

                <h3 className="mt-2 line-clamp-1 text-sm font-bold text-[#1C1510]">
                  {item.name}
                </h3>

                <div className="mt-auto flex items-center justify-between pt-3">
                  <span className="tabular-nums text-sm font-extrabold text-[#1C1510]">
                    {formatINR(item.price)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onViewDish(item)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E7DFD1] bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-semibold text-[#6B3E26] transition hover:border-[#D49A45]"
                    >
                      Customize
                      <ArrowRight className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={!available}
                      onClick={() => onQuickAdd(item)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6B3E26] text-white transition hover:bg-[#56301C] disabled:opacity-35"
                      aria-label={`Add ${item.name}`}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
