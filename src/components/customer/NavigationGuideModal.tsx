import { ArrowRight, CheckCircle2, Flame, QrCode, ShoppingBag, Utensils, X } from 'lucide-react';

interface NavigationGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    num: '01',
    icon: QrCode,
    title: 'Confirm Table & Party Size',
    desc: 'Your QR code auto-fills your table number. Tap the table badge in the top bar anytime to update guest count.',
  },
  {
    num: '02',
    icon: Utensils,
    title: 'Explore Courses & Customize',
    desc: 'Browse Signatures, Egg & Kitchen plates, or our Coffee Bar. Add poached eggs, sourdough, or oat milk in one tap.',
  },
  {
    num: '03',
    icon: ShoppingBag,
    title: 'Review & Book Order',
    desc: 'Tap "Book Order →" from the bottom bar. Bills of ₹600+ unlock EGCO Club rewards for future visits.',
  },
  {
    num: '04',
    icon: Flame,
    title: 'Track Live to Your Table',
    desc: 'Watch your ticket move from Order Received → In Kitchen → Order Delivered in real time without flagging down staff.',
  },
];

export function NavigationGuideModal({ open, onClose }: NavigationGuideModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1510]/65 p-4 backdrop-blur-sm">
      <div className="surface-card relative w-full max-w-xl overflow-hidden rounded-3xl">
        <div className="brand-luxury-surface flex items-start justify-between px-6 py-5 text-[#FAF7F2]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D49A45]">
              Table Ordering Guide
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold">
              How to Order in 4 Easy Steps
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 p-1.5 text-[#FAF7F2] transition hover:bg-white/20"
            aria-label="Close guide"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-3 p-6 sm:grid-cols-2">
          {STEPS.map((s) => (
            <div key={s.num} className="rounded-2xl border border-[#E7DFD1] bg-[#FAF7F2] p-4">
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFFFFF] text-[#6B3E26] ring-1 ring-[#E7DFD1]">
                  <s.icon className="h-4 w-4" />
                </span>
                <span className="font-display text-lg font-semibold text-[#B5883B]">{s.num}</span>
              </div>
              <h3 className="mt-3 text-sm font-bold text-[#1C1510]">{s.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#6C5D50]">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-[#E7DFD1] bg-[#FBF5EC] px-6 py-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B3E26]">
            <CheckCircle2 className="h-4 w-4" />
            Multiple rounds combine into one running bill
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#6B3E26] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#56301C]"
          >
            Got It
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
