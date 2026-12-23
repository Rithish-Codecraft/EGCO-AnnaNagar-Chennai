import { ArrowDownLeft, ArrowUpRight, IndianRupee, Receipt, Users } from 'lucide-react';
import { formatINR } from '../../lib/time';

interface ExecutiveKpiRibbonProps {
  grossRevenue: number;
  customersIn: number;
  customersOut: number;
  totalFootfall: number;
  avgBill: number;
  orderCount: number;
}

export function ExecutiveKpiRibbon({
  grossRevenue,
  customersIn,
  customersOut,
  totalFootfall,
  avgBill,
  orderCount,
}: ExecutiveKpiRibbonProps) {
  return (
    <div id="overview" className="grid gap-4 lg:grid-cols-[1.45fr_1fr_1fr]">
      {/* Stripe / Mercury-inspired Gross Revenue Hero Metric */}
      <div className="brand-luxury-surface rounded-3xl border border-[#B5883B]/30 p-6 text-[#FAF7F2] shadow-lg">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D49A45]">
            Gross Revenue
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D49A45]/20 text-[#D49A45]">
            <IndianRupee className="h-4 w-4" />
          </span>
        </div>
        <p className="tabular-nums mt-3 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          {formatINR(grossRevenue)}
        </p>
        <p className="mt-2 tabular-nums text-xs text-[#E7DFD1]/80">
          Across {orderCount} {orderCount === 1 ? 'order' : 'orders'} · Live Supabase ledger
        </p>
      </div>

      {/* Footfall Pair */}
      <div className="grid gap-4">
        <div className="surface-card flex items-center justify-between rounded-2xl p-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6C5D50]">
              Customers In (Seated)
            </p>
            <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#1C1510]">
              {customersIn}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200">
            <ArrowDownLeft className="h-5 w-5" />
          </span>
        </div>

        <div className="surface-card flex items-center justify-between rounded-2xl p-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6C5D50]">
              Customers Out (Vacated)
            </p>
            <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#1C1510]">
              {customersOut}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
            <ArrowUpRight className="h-5 w-5" />
          </span>
        </div>
      </div>

      {/* Total Footfall & Avg Bill */}
      <div className="grid gap-4">
        <div className="surface-card flex items-center justify-between rounded-2xl p-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6C5D50]">
              Total Footfall
            </p>
            <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#1C1510]">
              {totalFootfall}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBF5EC] text-[#6B3E26] ring-1 ring-[#E7DFD1]">
            <Users className="h-5 w-5" />
          </span>
        </div>

        <div className="surface-card flex items-center justify-between rounded-2xl p-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6C5D50]">
              Avg Bill Value
            </p>
            <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#1C1510]">
              {formatINR(avgBill)}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBF5EC] text-[#9A5B32] ring-1 ring-[#E7DFD1]">
            <Receipt className="h-5 w-5" />
          </span>
        </div>
      </div>
    </div>
  );
}
