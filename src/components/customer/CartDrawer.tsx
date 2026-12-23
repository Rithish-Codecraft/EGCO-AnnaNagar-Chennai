import { useState } from 'react';
import { ArrowRight, Clock, Gift, Loader2, Minus, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { SHOP_CONFIG } from '../../config/shop';
import { formatINR, formatShopHours12h, isShopOpenNow } from '../../lib/time';
import type { CartItem } from '../../types';
import { DietaryBadge } from '../DietaryBadge';

interface CartDrawerProps {
  open: boolean;
  tableCode: string;
  guestCount: number;
  cartItems: CartItem[];
  runningTableBill: number;
  submitting: boolean;
  error: string;
  openTime?: string;
  closeTime?: string;
  onClose: () => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemove: (cartKey: string) => void;
  onSubmitOrder: (payload: { notes: string; guestName: string; guestPhone: string }) => void;
}

export function CartDrawer({
  open,
  tableCode,
  guestCount,
  cartItems,
  runningTableBill,
  submitting,
  error,
  openTime = SHOP_CONFIG.openTime,
  closeTime = SHOP_CONFIG.closeTime,
  onClose,
  onUpdateQty,
  onRemove,
  onSubmitOrder,
}: CartDrawerProps) {
  const [notes, setNotes] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');

  if (!open) return null;

  const shopOpen = isShopOpenNow(openTime, closeTime);

  const subtotal = cartItems.reduce((sum, ci) => {
    const addonSum = ci.selectedAddons.reduce((s, a) => s + a.price, 0);
    return sum + (ci.item.price + addonSum) * ci.quantity;
  }, 0);

  const combinedBill = runningTableBill + subtotal;
  const threshold = SHOP_CONFIG.loyaltyThreshold;
  const loyaltyUnlocked = combinedBill >= threshold;
  const loyaltyProgress = Math.min(100, Math.round((combinedBill / threshold) * 100));
  const remaining = Math.max(0, threshold - combinedBill);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#1C1510]/60 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-[#FAF7F2] shadow-2xl">
        {/* Header with STEP 3 OF 3 Breadcrumb */}
        <div className="brand-luxury-surface px-5 py-4 text-[#FAF7F2]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D49A45]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#D49A45]">
              Step 3 of 3 · Confirm &amp; Book
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-white/10 p-1.5 text-white transition hover:bg-white/20"
              aria-label="Close cart"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <h2 className="font-display mt-2 text-2xl font-semibold">
            Your Table Order
          </h2>
          <p className="mt-0.5 text-xs text-[#E7DFD1] tabular-nums">
            Table {tableCode} · {guestCount} Guests · Anna Nagar East
          </p>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {cartItems.length === 0 ? (
            <div className="surface-card flex flex-col items-center justify-center rounded-2xl p-8 text-center">
              <p className="font-display text-lg font-semibold text-[#1C1510]">Your tray is empty</p>
              <p className="mt-1 text-xs text-[#6C5D50]">
                Pick dishes from the menu to send your first round to the kitchen.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#6B3E26] px-5 py-2.5 text-xs font-bold text-white"
              >
                Browse Menu <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Items */}
              <div className="surface-card divide-y divide-[#E7DFD1] rounded-2xl">
                {cartItems.map((ci) => {
                  const addonSum = ci.selectedAddons.reduce((s, a) => s + a.price, 0);
                  const lineTotal = (ci.item.price + addonSum) * ci.quantity;
                  return (
                    <div key={ci.cartKey} className="p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <div className="mt-0.5">
                            <DietaryBadge dietary={ci.item.dietary} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#1C1510]">{ci.item.name}</p>
                            {ci.selectedAddons.length > 0 && (
                              <p className="mt-0.5 text-[11px] text-[#6C5D50]">
                                + {ci.selectedAddons.map((a) => a.name).join(', ')}
                              </p>
                            )}
                            {ci.notes && (
                              <p className="mt-0.5 text-[11px] italic text-[#9A5B32]">
                                &ldquo;{ci.notes}&rdquo;
                              </p>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(ci.cartKey)}
                          className="rounded-lg p-1 text-[#6C5D50] hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Remove ${ci.item.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center gap-1 rounded-full border border-[#E7DFD1] bg-[#FAF7F2] p-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(ci.cartKey, -1)}
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[#1C1510] hover:bg-white"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[20px] text-center tabular-nums text-xs font-bold">
                            {ci.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(ci.cartKey, 1)}
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[#1C1510] hover:bg-white"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="tabular-nums text-sm font-extrabold text-[#1C1510]">
                          {formatINR(lineTotal)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Cooking Instructions */}
              <div className="surface-card rounded-2xl p-4">
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#9A5B32]">
                  Special Order Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Allergies, serve coffee together, extra napkins..."
                  className="w-full resize-none rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1C1510] placeholder-[#6C5D50]/70 outline-none focus:border-[#9A5B32]"
                />
              </div>

              {/* EGCO Club Loyalty Bar */}
              <div className="surface-card rounded-2xl p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1C1510]">
                    {loyaltyUnlocked ? (
                      <Sparkles className="h-4 w-4 text-[#D49A45]" />
                    ) : (
                      <Gift className="h-4 w-4 text-[#9A5B32]" />
                    )}
                    {SHOP_CONFIG.loyaltyProgramName} Rewards
                  </span>
                  <span className="tabular-nums text-[11px] font-bold text-[#6B3E26]">
                    {loyaltyUnlocked ? 'Unlocked!' : `${formatINR(remaining)} away`}
                  </span>
                </div>

                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#F2DFC4]/60">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6B3E26] to-[#D49A45] transition-all duration-300"
                    style={{ width: `${loyaltyProgress}%` }}
                  />
                </div>

                {loyaltyUnlocked ? (
                  <div className="mt-3.5 space-y-2.5">
                    <p className="text-[11px] text-[#6C5D50]">
                      Add your details to save rewards on your {formatINR(combinedBill)} table bill.
                    </p>
                    <input
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Your name (optional)"
                      className="w-full rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1C1510] outline-none focus:border-[#9A5B32]"
                    />
                    <input
                      type="tel"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="Mobile number for club perks"
                      className="w-full rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1C1510] outline-none focus:border-[#9A5B32]"
                    />
                  </div>
                ) : (
                  <p className="mt-2 text-[11px] text-[#6C5D50]">
                    Add {formatINR(remaining)} more to unlock guest perks &amp; visit tracking.
                  </p>
                )}
              </div>

              {/* Bill Summary */}
              <div className="surface-card space-y-2 rounded-2xl p-4 text-xs">
                {runningTableBill > 0 && (
                  <div className="flex justify-between text-[#6C5D50]">
                    <span>Previous Rounds Bill</span>
                    <span className="tabular-nums font-semibold">{formatINR(runningTableBill)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#1C1510]">
                  <span className="font-semibold">This Order Total</span>
                  <span className="tabular-nums text-sm font-extrabold">{formatINR(subtotal)}</span>
                </div>
                {runningTableBill > 0 && (
                  <div className="flex justify-between border-t border-[#E7DFD1] pt-2 text-[#6B3E26]">
                    <span className="font-bold">Updated Table Running Bill</span>
                    <span className="tabular-nums font-extrabold">{formatINR(combinedBill)}</span>
                  </div>
                )}
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Checkout Button */}
        {cartItems.length > 0 && (
          <div className="space-y-2.5 border-t border-[#E7DFD1] bg-[#FFFFFF] p-4 sm:p-5">
            {!shopOpen && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                <Clock className="h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  Kitchen is closed · Orders resume {formatShopHours12h(openTime, closeTime)} IST
                </span>
              </div>
            )}
            <button
              type="button"
              disabled={submitting || !shopOpen}
              onClick={() => onSubmitOrder({ notes, guestName, guestPhone })}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#6B3E26] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#6B3E26]/20 transition hover:bg-[#56301C] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : !shopOpen ? (
                <span className="tabular-nums">
                  Closed · Open {formatShopHours12h(openTime, closeTime)}
                </span>
              ) : (
                <>
                  <span className="tabular-nums">
                    Book Order · Table {tableCode} · {formatINR(subtotal)}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
