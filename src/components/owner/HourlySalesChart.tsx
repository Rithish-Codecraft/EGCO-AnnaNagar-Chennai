import { useMemo, useState } from 'react';
import { Flame } from 'lucide-react';
import { formatINR, getISTHour } from '../../lib/time';
import type { Order } from '../../types';

interface HourlySalesChartProps {
  orders: Order[];
}

export function HourlySalesChart({ orders }: HourlySalesChartProps) {
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);

  const buckets = useMemo(() => {
    const hours = Array.from({ length: 17 }, (_, i) => i + 7); // 07:00 .. 23:00
    const map = new Map<number, { hour: number; revenue: number; guests: number; orders: number }>();
    for (const h of hours) map.set(h, { hour: h, revenue: 0, guests: 0, orders: 0 });

    for (const o of orders) {
      const h = getISTHour(o.created_at);
      const slot = map.get(Math.min(23, Math.max(7, h)));
      if (slot) {
        slot.revenue += o.total;
        slot.guests += o.guest_count;
        slot.orders += 1;
      }
    }
    return hours.map((h) => map.get(h)!);
  }, [orders]);

  const maxRev = Math.max(1000, ...buckets.map((b) => b.revenue));
  const maxGuests = Math.max(5, ...buckets.map((b) => b.guests));
  const peakBucket = useMemo(
    () =>
      buckets.reduce(
        (best, cur) => (cur.revenue > best.revenue ? cur : best),
        buckets[0]
      ),
    [buckets]
  );

  const W = 760;
  const H = 260;
  const PAD_L = 54;
  const PAD_R = 24;
  const PAD_T = 20;
  const PAD_B = 34;
  const innerW = W - PAD_L - PAD_R;
  const innerH = H - PAD_T - PAD_B;
  const slotW = innerW / buckets.length;

  const linePoints = buckets
    .map((b, i) => {
      const cx = PAD_L + i * slotW + slotW / 2;
      const cy = PAD_T + innerH - (b.guests / maxGuests) * innerH;
      return `${cx.toFixed(1)},${cy.toFixed(1)}`;
    })
    .join(' ');

  const hovered = hoveredHour !== null ? buckets.find((b) => b.hour === hoveredHour) || null : null;

  return (
    <section id="hourly" className="surface-card rounded-3xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A5B32]">
            Intraday Pace (IST)
          </p>
          <h2 className="font-display text-xl font-semibold text-[#1C1510]">
            Hourly Revenue &amp; Guest Arrival
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {peakBucket && peakBucket.revenue > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF5EC] px-3 py-1 text-[11px] font-bold text-[#6B3E26] ring-1 ring-[#D49A45]/50">
              <Flame className="h-3.5 w-3.5 text-[#D49A45]" />
              Peak: {String(peakBucket.hour).padStart(2, '0')}:00 ({formatINR(peakBucket.revenue)})
            </span>
          )}
          <div className="flex items-center gap-3 text-[11px] font-semibold text-[#6C5D50]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#6B3E26]" /> Revenue
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded bg-[#D49A45]" /> Guests
            </span>
          </div>
        </div>
      </div>

      {/* Hover readout */}
      <div className="mb-2 flex h-6 items-center text-xs">
        {hovered ? (
          <div className="inline-flex items-center gap-3 rounded-full bg-[#1C1510] px-3.5 py-1 text-[11px] font-semibold text-[#F2DFC4]">
            <span className="tabular-nums">{String(hovered.hour).padStart(2, '0')}:00</span>
            <span className="tabular-nums text-white">{formatINR(hovered.revenue)}</span>
            <span className="tabular-nums text-[#D49A45]">{hovered.guests} guests</span>
            <span className="tabular-nums opacity-80">{hovered.orders} orders</span>
          </div>
        ) : (
          <span className="text-[11px] text-[#6C5D50]">Hover any hour bar for exact breakdown</span>
        )}
      </div>

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[540px]">
          {/* Horizontal grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const y = PAD_T + innerH * (1 - frac);
            const labelVal = Math.round(maxRev * frac);
            return (
              <g key={frac}>
                <line
                  x1={PAD_L}
                  y1={y}
                  x2={W - PAD_R}
                  y2={y}
                  stroke="#E7DFD1"
                  strokeWidth="1"
                  strokeDasharray={frac === 0 ? undefined : '4 4'}
                />
                <text
                  x={PAD_L - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#6C5D50"
                  fontSize="10"
                  className="tabular-nums"
                >
                  {labelVal === 0 ? '0' : `₹${labelVal >= 1000 ? `${(labelVal / 1000).toFixed(1)}k` : labelVal}`}
                </text>
              </g>
            );
          })}

          {/* Revenue Bars */}
          {buckets.map((b, i) => {
            const barW = slotW * 0.62;
            const x = PAD_L + i * slotW + (slotW - barW) / 2;
            const barH = (b.revenue / maxRev) * innerH;
            const y = PAD_T + innerH - barH;
            const isHovered = hoveredHour === b.hour;
            const isPeak = peakBucket && peakBucket.revenue > 0 && b.hour === peakBucket.hour;

            return (
              <g
                key={b.hour}
                onMouseEnter={() => setHoveredHour(b.hour)}
                onMouseLeave={() => setHoveredHour(null)}
                className="cursor-pointer"
              >
                <rect
                  x={PAD_L + i * slotW}
                  y={PAD_T}
                  width={slotW}
                  height={innerH}
                  fill="transparent"
                />
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={Math.max(2, barH)}
                  rx={5}
                  fill={isHovered ? '#1C1510' : isPeak ? '#9A5B32' : '#6B3E26'}
                  opacity={b.revenue === 0 ? 0.16 : 0.92}
                />
                <text
                  x={PAD_L + i * slotW + slotW / 2}
                  y={H - 12}
                  textAnchor="middle"
                  fill="#6C5D50"
                  fontSize="10"
                  fontWeight={isPeak ? '700' : '500'}
                >
                  {String(b.hour).padStart(2, '0')}h
                </text>
              </g>
            );
          })}

          {/* Guest Arrival Trendline */}
          <polyline
            fill="none"
            stroke="#D49A45"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={linePoints}
            pointerEvents="none"
          />
          {buckets.map((b, i) => {
            const cx = PAD_L + i * slotW + slotW / 2;
            const cy = PAD_T + innerH - (b.guests / maxGuests) * innerH;
            if (b.guests === 0 && hoveredHour !== b.hour) return null;
            return (
              <circle
                key={`dot-${b.hour}`}
                cx={cx}
                cy={cy}
                r={hoveredHour === b.hour ? 5 : 3.2}
                fill="#FFFFFF"
                stroke="#D49A45"
                strokeWidth="2"
                pointerEvents="none"
              />
            );
          })}
        </svg>
      </div>
    </section>
  );
}
