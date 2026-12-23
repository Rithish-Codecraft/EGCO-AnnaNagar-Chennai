import { ArrowRight, Minus, Plus } from 'lucide-react';
import { SHOP_CONFIG } from '../../config/shop';
import { withDishImageVersion } from '../../lib/media';
import { formatINR, formatTime12h, isItemAvailableInCurrentWindow, isShopOpenNow } from '../../lib/time';
import type { MenuItem } from '../../types';
import { DietaryBadge } from '../DietaryBadge';

interface DishCardProps {
  item: MenuItem;
  cartQty: number;
  openTime?: string;
  closeTime?: string;
  onView: (item: MenuItem) => void;
  onAdd: (item: MenuItem) => void;
  onDecrement: (item: MenuItem) => void;
}

export function DishCard({
  item,
  cartQty,
  openTime = SHOP_CONFIG.openTime,
  closeTime = SHOP_CONFIG.closeTime,
  onView,
  onAdd,
  onDecrement,
}: DishCardProps) {
  const shopOpen = isShopOpenNow(openTime, closeTime);
  const inWindow = isItemAvailableInCurrentWindow(item.time_window, openTime, closeTime);
  const available = item.in_stock && inWindow;

  return (
    <div
      className={`surface-card-interactive group flex flex-col overflow-hidden rounded-2xl ${
        !available ? 'opacity-75' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => onView(item)}
        className="relative aspect-[5/4] w-full overflow-hidden bg-[#FBF5EC] text-left"
      >
        <img
          src={withDishImageVersion(item.image_path)}
          alt={item.name}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-500 ${
            available ? 'group-hover:scale-105' : 'grayscale'
          }`}
        />
        <div className="absolute left-2.5 top-2.5 flex flex-wrap items-center gap-1.5">
          {item.is_signature && (
            <span className="rounded-full bg-[#1C1510]/85 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#F2DFC4] backdrop-blur-sm">
              Signature
            </span>
          )}
          {item.time_window === 'breakfast' && (
            <span className="rounded-full bg-[#D49A45]/95 px-2 py-0.5 text-[10px] font-bold text-[#1C1510]">
              Before 12 PM
            </span>
          )}
          {item.time_window === 'lunch_dinner' && (
            <span className="rounded-full bg-[#6B3E26]/90 px-2 py-0.5 text-[10px] font-bold text-[#F2DFC4]">
              After 12 PM
            </span>
          )}
        </div>

        {!available && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#1C1510]/55 backdrop-blur-[1px]">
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

      {/* De-cluttered body: photo, crisp title, price, concise tag, stepper/arrow CTA */}
      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-center justify-between gap-2">
          <DietaryBadge dietary={item.dietary} />
          {item.short_tag && (
            <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-[#9A5B32]">
              {item.short_tag}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onView(item)}
          className="mt-2 line-clamp-2 text-left text-sm font-bold leading-snug text-[#1C1510] transition hover:text-[#6B3E26]"
        >
          {item.name}
        </button>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="tabular-nums text-[15px] font-extrabold text-[#1C1510]">
            {formatINR(item.price)}
          </span>

          {cartQty > 0 && available ? (
            <div className="inline-flex items-center gap-1 rounded-full bg-[#6B3E26] p-0.5 text-white shadow-sm">
              <button
                type="button"
                onClick={() => onDecrement(item)}
                className="flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-white/15"
                aria-label={`Remove one ${item.name}`}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[18px] text-center tabular-nums text-xs font-bold">
                {cartQty}
              </span>
              <button
                type="button"
                onClick={() => onAdd(item)}
                className="flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-white/15"
                aria-label={`Add one more ${item.name}`}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => (available && item.addons.length === 0 ? onAdd(item) : onView(item))}
              disabled={!available}
              className="inline-flex items-center gap-1 rounded-full border border-[#E7DFD1] bg-[#FBF5EC] px-3 py-1.5 text-xs font-bold text-[#6B3E26] transition hover:border-[#6B3E26] hover:bg-[#6B3E26] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {!available ? 'Unavailable' : item.addons.length > 0 ? 'View' : 'Add'}
              {available && <ArrowRight className="h-3 w-3" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
