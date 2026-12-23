import { useEffect, useState } from 'react';
import { ArrowRight, Check, Clock, Minus, Plus, X } from 'lucide-react';
import { SHOP_CONFIG } from '../../config/shop';
import { withDishImageVersion } from '../../lib/media';
import {
  formatINR,
  formatShopHours12h,
  formatTimeWindowLabel,
  isItemAvailableInCurrentWindow,
  isShopOpenNow,
} from '../../lib/time';
import type { MenuAddon, MenuItem } from '../../types';
import { DietaryBadge } from '../DietaryBadge';

interface DishDetailModalProps {
  item: MenuItem | null;
  openTime?: string;
  closeTime?: string;
  onClose: () => void;
  onAddToCart: (item: MenuItem, qty: number, addons: MenuAddon[], notes: string, openCartAfter: boolean) => void;
}

export function DishDetailModal({
  item,
  openTime = SHOP_CONFIG.openTime,
  closeTime = SHOP_CONFIG.closeTime,
  onClose,
  onAddToCart,
}: DishDetailModalProps) {
  const [qty, setQty] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    setQty(1);
    setSelectedIds([]);
    setNotes('');
  }, [item?.id]);

  if (!item) return null;

  const shopOpen = isShopOpenNow(openTime, closeTime);
  const inWindow = isItemAvailableInCurrentWindow(item.time_window, openTime, closeTime);
  const available = item.in_stock && inWindow;
  const selectedAddons = item.addons.filter((a) => selectedIds.includes(a.id));
  const addonSum = selectedAddons.reduce((s, a) => s + a.price, 0);
  const lineTotal = (item.price + addonSum) * qty;

  function toggleAddon(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#1C1510]/65 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="surface-card flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl">
        {/* Image Header */}
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#1C1510]">
          <img
            src={withDishImageVersion(item.image_path)}
            alt={item.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1510]/70 via-transparent to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#1C1510]/75 text-white backdrop-blur-sm transition hover:bg-[#1C1510]"
            aria-label="Close dish detail"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute bottom-3 left-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#1C1510]">
              {item.source_brand}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1C1510]/80 px-2.5 py-0.5 text-[10px] font-semibold text-[#F2DFC4]">
              <Clock className="h-3 w-3 text-[#D49A45]" />
              {formatTimeWindowLabel(item.time_window, openTime, closeTime)}
            </span>
          </div>
        </div>

        {/* Scrollable Details */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <DietaryBadge dietary={item.dietary} showLabel />
            <span className="tabular-nums text-lg font-extrabold text-[#1C1510]">
              {formatINR(item.price)}
            </span>
          </div>

          <h2 className="font-display mt-2 text-2xl font-semibold leading-tight text-[#1C1510]">
            {item.name}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#6C5D50]">{item.description}</p>

          {item.addons.length > 0 && (
            <div className="mt-5">
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#9A5B32]">
                Customize Your Plate
              </p>
              <div className="space-y-2">
                {item.addons.map((addon) => {
                  const checked = selectedIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                        checked
                          ? 'border-[#6B3E26] bg-[#FBF5EC]'
                          : 'border-[#E7DFD1] bg-[#FFFFFF] hover:border-[#D49A45]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 text-sm font-medium text-[#1C1510]">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            checked
                              ? 'border-[#6B3E26] bg-[#6B3E26] text-white'
                              : 'border-[#C7BBAE] bg-white'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                        {addon.name}
                      </span>
                      <span className="tabular-nums text-xs font-bold text-[#6B3E26]">
                        +{formatINR(addon.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-5">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#9A5B32]">
              Kitchen Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Well-done yolk, less spicy, oat milk..."
              className="w-full rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1510] placeholder-[#6C5D50]/70 outline-none focus:border-[#9A5B32]"
            />
          </div>
        </div>

        {/* Action Footer */}
        <div className="border-t border-[#E7DFD1] bg-[#FFFFFF] px-5 py-4 sm:px-6">
          {!available ? (
            <div className="rounded-xl bg-[#FBF5EC] py-3 text-center text-sm font-semibold text-[#6B3E26]">
              {!item.in_stock
                ? 'Currently sold out — ask our barista for similar picks'
                : !shopOpen
                  ? `Kitchen closed · Open ${formatShopHours12h(openTime, closeTime)} IST`
                  : `Available during ${formatTimeWindowLabel(item.time_window, openTime, closeTime)}`}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-3">
                <div className="inline-flex shrink-0 items-center rounded-full border border-[#E7DFD1] bg-[#FAF7F2] p-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#1C1510] hover:bg-white"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[28px] text-center tabular-nums text-sm font-bold text-[#1C1510]">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#1C1510] hover:bg-white"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onAddToCart(item, qty, selectedAddons, notes, false)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#6B3E26] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#56301C]"
                >
                  <span className="tabular-nums">Add to Order · {formatINR(lineTotal)}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onAddToCart(item, qty, selectedAddons, notes, true)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D49A45] bg-[#FBF5EC] px-5 py-2.5 text-xs font-bold text-[#6B3E26] transition hover:bg-[#F2DFC4]"
              >
                <span>Add &amp; Book Order Now</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
