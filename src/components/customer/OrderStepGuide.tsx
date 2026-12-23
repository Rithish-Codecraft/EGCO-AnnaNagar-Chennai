import { ArrowRight, Check, HelpCircle } from 'lucide-react';
import { formatINR } from '../../lib/time';

interface OrderStepGuideProps {
  tableCode: string;
  guestCount: number;
  cartCount: number;
  cartTotal: number;
  onOpenCheckIn: () => void;
  onPickDishes: () => void;
  onOpenCart: () => void;
  onOpenGuide: () => void;
}

export function OrderStepGuide({
  tableCode,
  guestCount,
  cartCount,
  cartTotal,
  onOpenCheckIn,
  onPickDishes,
  onOpenCart,
  onOpenGuide,
}: OrderStepGuideProps) {
  const step2Done = cartCount > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <div className="surface-card rounded-2xl p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {/* Step 1 */}
            <button
              type="button"
              onClick={onOpenCheckIn}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF5EC] px-3 py-1.5 text-xs font-semibold text-[#1C1510] ring-1 ring-[#D49A45]/45 transition hover:bg-[#F2DFC4]"
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#6B3E26] text-[10px] text-white">
                <Check className="h-2.5 w-2.5" />
              </span>
              <span className="tabular-nums">
                1. Table {tableCode} · {guestCount}G
              </span>
            </button>

            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#B5883B]" />

            {/* Step 2 */}
            <button
              type="button"
              onClick={onPickDishes}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                step2Done
                  ? 'bg-[#FBF5EC] text-[#1C1510] ring-1 ring-[#D49A45]/45'
                  : 'bg-[#6B3E26] text-white shadow-sm hover:bg-[#56301C]'
              }`}
            >
              {step2Done && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#6B3E26] text-[10px] text-white">
                  <Check className="h-2.5 w-2.5" />
                </span>
              )}
              <span>2. Pick Dishes{cartCount > 0 ? ` (${cartCount})` : ''}</span>
            </button>

            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#B5883B]" />

            {/* Step 3 */}
            <button
              type="button"
              onClick={step2Done ? onOpenCart : onPickDishes}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                step2Done
                  ? 'bg-[#6B3E26] text-white shadow-sm hover:bg-[#56301C]'
                  : 'bg-[#FAF7F2] text-[#6C5D50] ring-1 ring-[#E7DFD1]'
              }`}
            >
              <span className="tabular-nums">
                3. Book Order{cartTotal > 0 ? ` · ${formatINR(cartTotal)}` : ''} →
              </span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#E7DFD1] pt-2.5 lg:border-t-0 lg:pt-0">
            <p className="text-xs text-[#6C5D50]">
              {step2Done ? (
                <>
                  Ready! Tap <strong className="text-[#1C1510]">Book Order →</strong> to fire to the kitchen.
                </>
              ) : (
                <>Browse courses below and tap <strong className="text-[#1C1510]">+</strong> or <strong className="text-[#1C1510]">View →</strong>.</>
              )}
            </p>
            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E7DFD1] bg-[#FAF7F2] px-3 py-1 text-[11px] font-semibold text-[#6B3E26] transition hover:border-[#D49A45] hover:bg-[#FBF5EC]"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              How to Order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
