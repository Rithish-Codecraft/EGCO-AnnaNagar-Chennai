import { ArrowRight, Clock, Coffee, Egg, Gift, MapPin, Radio } from 'lucide-react';
import { SHOP_CONFIG } from '../../config/shop';
import { formatINR, formatShopHours12h, formatTime12h, isShopOpenNow } from '../../lib/time';

interface HeroBannerProps {
  onStartOrdering: () => void;
  mealWindowLabel: string;
  openTime?: string;
  closeTime?: string;
}

export function HeroBanner({
  onStartOrdering,
  mealWindowLabel,
  openTime = SHOP_CONFIG.openTime,
  closeTime = SHOP_CONFIG.closeTime,
}: HeroBannerProps) {
  const shopOpen = isShopOpenNow(openTime, closeTime);
  const hoursLabel = formatShopHours12h(openTime, closeTime);
  return (
    <section className="pt-[60px]">
      <div className="relative min-h-[420px] w-full overflow-hidden bg-[#1C1510] sm:min-h-[500px] lg:min-h-[540px]">
        <img
          src="/images/hero-banner.jpg?v=2"
          alt="EGCO Anna Nagar East brunch spread with Eggs Benedict, Shakshuka, and specialty coffee"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Luxury directional espresso scrim for crisp headline legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1C1510]/95 via-[#1C1510]/72 to-[#1C1510]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1510]/85 via-transparent to-transparent" />

        <div className="relative z-10 mx-auto flex min-h-[420px] max-w-6xl flex-col justify-end px-4 py-10 sm:min-h-[500px] sm:justify-center sm:px-6 lg:min-h-[540px] lg:py-16">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex flex-wrap items-center gap-2 rounded-full border border-[#D49A45]/40 bg-[#1C1510]/65 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#F2DFC4] backdrop-blur-md">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#D49A45]" />
                F Block, Anna Nagar East
              </span>
              <span className="text-[#D49A45]/60">•</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <span
                  className={`h-2 w-2 rounded-full ${
                    shopOpen ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                <Clock className="h-3.5 w-3.5 text-[#D49A45]" />
                {shopOpen ? `Open Now (${hoursLabel})` : `Closed · Opens ${formatTime12h(openTime)}`}
              </span>
              {shopOpen && (
                <>
                  <span className="hidden text-[#D49A45]/60 sm:inline">•</span>
                  <span className="hidden text-[#D49A45] sm:inline">{mealWindowLabel}</span>
                </>
              )}
            </div>

            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#FAF7F2] sm:text-5xl lg:text-6xl">
              Eggs Taken Seriously.{' '}
              <span className="italic text-[#F2DFC4]">Coffee Crafted Right.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#E7DFD1] sm:text-base">
              Curated poached classics, sourdough open toasts, viral Carbonara Ramen, and
              single-estate espresso poured hot — ordered effortlessly from your table.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartOrdering}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#D49A45] px-7 py-3.5 text-sm font-bold text-[#1C1510] shadow-lg shadow-black/25 transition hover:bg-[#F2DFC4]"
              >
                <span>Start Ordering</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-3 text-xs font-medium text-[#FAF7F2] backdrop-blur-md">
                <Gift className="h-4 w-4 text-[#D49A45]" />
                <span>
                  Unlock {SHOP_CONFIG.loyaltyProgramName} at {formatINR(SHOP_CONFIG.loyaltyThreshold)}+
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Pillar Hospitality Trust Strip */}
      <div className="border-b border-[#E7DFD1] bg-[#FFFFFF]">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-5 sm:px-6 lg:grid-cols-4 lg:gap-6">
          {[
            { icon: Egg, title: 'Farm-Fresh Eggs', sub: 'Cooked to order, 20+ ways' },
            { icon: Coffee, title: 'Single-Estate Roast', sub: 'Chikmagalur beans daily' },
            { icon: Radio, title: 'Live Table Tracker', sub: 'Kitchen-to-table updates' },
            { icon: Gift, title: 'EGCO Club Perks', sub: `Rewards at ${formatINR(SHOP_CONFIG.loyaltyThreshold)}+ bills` },
          ].map((pillar) => (
            <div key={pillar.title} className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FBF5EC] text-[#6B3E26] ring-1 ring-[#E7DFD1]">
                <pillar.icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1C1510] sm:text-[13px]">{pillar.title}</p>
                <p className="text-[11px] leading-snug text-[#6C5D50]">{pillar.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
