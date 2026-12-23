import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer } from 'lucide-react';
import { SHOP_CONFIG } from '../../config/shop';
import type { FloorTable } from '../../types';
import { BrandMark } from '../BrandMark';

type QrCardThemeId = 'cream' | 'yolk' | 'espresso';

interface QrThemeSpec {
  id: QrCardThemeId;
  label: string;
  swatchBg: string;
  swatchBorder: string;
  cardBg: string;
  accentBar: string;
  frameStroke: string;
  brandVariant: 'light' | 'dark';
  subtitleColor: string;
  qrBorder: string;
  pillBg: string;
  pillBorder: string;
  pillText: string;
  ctaColor: string;
  shopColor: string;
  previewBorder: string;
}

const QR_THEME_KEY = 'egco_qr_card_theme';

const QR_THEMES: Record<QrCardThemeId, QrThemeSpec> = {
  cream: {
    id: 'cream',
    label: 'Ivory & Yolk',
    swatchBg: '#FAF7F2',
    swatchBorder: '#1C1510',
    cardBg: '#FAF7F2',
    accentBar: '#F4C430',
    frameStroke: '#1C1510',
    brandVariant: 'dark',
    subtitleColor: '#6B3E26',
    qrBorder: 'border-2 border-[#1C1510]',
    pillBg: '#F4C430',
    pillBorder: '#1C1510',
    pillText: '#1C1510',
    ctaColor: '#1C1510',
    shopColor: '#6C5D50',
    previewBorder: 'border-[#E7DFD1]',
  },
  yolk: {
    id: 'yolk',
    label: 'Golden Yolk',
    swatchBg: '#F4C430',
    swatchBorder: '#1C1510',
    cardBg: '#F4C430',
    accentBar: '#1C1510',
    frameStroke: '#1C1510',
    brandVariant: 'dark',
    subtitleColor: '#1C1510',
    qrBorder: 'border-2 border-[#1C1510]',
    pillBg: '#1C1510',
    pillBorder: '#1C1510',
    pillText: '#F4C430',
    ctaColor: '#1C1510',
    shopColor: '#4A2B18',
    previewBorder: 'border-[#1C1510]',
  },
  espresso: {
    id: 'espresso',
    label: 'Deep Espresso',
    swatchBg: '#1C1510',
    swatchBorder: '#F4C430',
    cardBg: '#1C1510',
    accentBar: '#F4C430',
    frameStroke: '#F4C430',
    brandVariant: 'light',
    subtitleColor: '#F4C430',
    qrBorder: 'border-4 border-[#F4C430]',
    pillBg: '#F4C430',
    pillBorder: '#F4C430',
    pillText: '#1C1510',
    ctaColor: '#FAF7F2',
    shopColor: '#F2DFC4',
    previewBorder: 'border-[#F4C430]',
  },
};

function loadQrTheme(): QrCardThemeId {
  try {
    const raw = localStorage.getItem(QR_THEME_KEY);
    if (raw === 'cream' || raw === 'yolk' || raw === 'espresso') return raw;
  } catch {
    // ignore storage errors
  }
  return 'cream';
}

interface TableQRsTabProps {
  tables: FloorTable[];
}

export function TableQRsTab({ tables }: TableQRsTabProps) {
  const [singleCode, setSingleCode] = useState<string | null>(null);
  const [themeId, setThemeId] = useState<QrCardThemeId>(loadQrTheme);
  const theme = QR_THEMES[themeId];
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://egco-anna-nagar-east.vercel.app';

  const sorted = [...tables].sort((a, b) =>
    a.code.localeCompare(b.code, undefined, { numeric: true })
  );
  const printList = singleCode ? sorted.filter((t) => t.code === singleCode) : sorted;

  function selectTheme(next: QrCardThemeId) {
    setThemeId(next);
    try {
      localStorage.setItem(QR_THEME_KEY, next);
    } catch {
      // ignore storage errors
    }
  }

  function triggerPrint(code: string | null) {
    setSingleCode(code);
    setTimeout(() => {
      window.print();
      setTimeout(() => setSingleCode(null), 500);
    }, 80);
  }

  return (
    <div>
      {/* Screen Controls */}
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7DFD1] bg-white p-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1C1510]">
            A6 Table QR Tent Cards
          </h2>
          <p className="text-xs text-[#6C5D50]">
            Each table prints on its own A6 card (105mm × 148mm) with solid print-safe EGCO store colors — no gradient wash or pink PDF cast.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* EGCO Store Color Theme Picker */}
          <div className="inline-flex items-center gap-1 rounded-xl border border-[#E7DFD1] bg-[#FAF7F2] p-1">
            {(Object.keys(QR_THEMES) as QrCardThemeId[]).map((id) => {
              const t = QR_THEMES[id];
              const active = id === themeId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectTheme(id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                    active
                      ? 'bg-white text-[#1C1510] shadow-sm ring-1 ring-[#1C1510]/15'
                      : 'text-[#6C5D50] hover:text-[#1C1510]'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border"
                    style={{ backgroundColor: t.swatchBg, borderColor: t.swatchBorder }}
                  />
                  {t.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => triggerPrint(null)}
            className="inline-flex items-center gap-2 rounded-full bg-[#6B3E26] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#56301C]"
          >
            <Printer className="h-4 w-4" />
            Print All {sorted.length} Cards
          </button>
        </div>
      </div>

      {/* On-Screen Preview Grid */}
      <div className="no-print grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sorted.map((table) => {
          const qrValue = `${origin}/?table=${encodeURIComponent(table.code)}`;
          return (
            <div
              key={table.code}
              className={`relative flex flex-col items-center overflow-hidden rounded-3xl border p-5 text-center shadow-sm ${theme.previewBorder}`}
              style={{ backgroundColor: theme.cardBg }}
            >
              {/* Top & bottom store accent bars */}
              <div
                className="absolute inset-x-0 top-0 h-1.5"
                style={{ backgroundColor: theme.accentBar }}
              />
              <div
                className="absolute inset-x-0 bottom-0 h-1.5"
                style={{ backgroundColor: theme.accentBar }}
              />

              <div className="mb-3 pt-1">
                <BrandMark variant={theme.brandVariant} size="sm" />
              </div>

              <div className={`relative rounded-2xl bg-white p-3 ${theme.qrBorder}`}>
                <QRCodeSVG
                  value={qrValue}
                  size={156}
                  level="H"
                  fgColor="#1C1510"
                  bgColor="#FFFFFF"
                />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="h-11 w-11">
                    <BrandMark variant="qr-badge" showWordmark={false} />
                  </div>
                </div>
              </div>

              <div
                className="mt-4 rounded-full border px-4 py-1 text-sm font-extrabold tracking-wide"
                style={{
                  backgroundColor: theme.pillBg,
                  borderColor: theme.pillBorder,
                  color: theme.pillText,
                }}
              >
                Table {table.code}
              </div>
              <p
                className="mt-2 text-[11px] font-semibold"
                style={{ color: theme.ctaColor }}
              >
                Scan to explore menu &amp; order
              </p>

              <button
                type="button"
                onClick={() => triggerPrint(table.code)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#E7DFD1] bg-white px-4 py-1.5 text-[11px] font-bold text-[#6B3E26] transition hover:border-[#D49A45]"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Card
              </button>
            </div>
          );
        })}
      </div>

      {/* Dedicated Hidden A6 Print Sheet (1 card per page, solid SVG backing, zero raw URL footer) */}
      <div className="print-only-sheet hidden">
        {printList.map((table) => {
          const qrValue = `${origin}/?table=${encodeURIComponent(table.code)}`;
          return (
            <div
              key={table.code}
              className="qr-print-card relative overflow-hidden text-center"
              style={{ backgroundColor: theme.cardBg }}
            >
              {/* Solid vector backdrop ensures exact EGCO store colors in PDF even if Background Graphics is OFF */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
                preserveAspectRatio="none"
                viewBox="0 0 105 148"
              >
                <rect x="0" y="0" width="105" height="148" fill={theme.cardBg} />
                <rect x="0" y="0" width="105" height="4" fill={theme.accentBar} />
                <rect x="0" y="144" width="105" height="4" fill={theme.accentBar} />
                <rect
                  x="4"
                  y="7"
                  width="97"
                  height="134"
                  rx="3"
                  fill="none"
                  stroke={theme.frameStroke}
                  strokeWidth="0.6"
                />
              </svg>

              <div className="relative z-10 flex h-full w-full flex-col items-center justify-between px-8 py-10">
                <div className="flex flex-col items-center">
                  <BrandMark variant={theme.brandVariant} size="lg" />
                  <p
                    className="mt-2.5 text-[9px] font-bold uppercase tracking-[0.26em]"
                    style={{ color: theme.subtitleColor }}
                  >
                    Eggs &amp; Specialty Coffee
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <div className={`relative rounded-3xl bg-white p-4 ${theme.qrBorder}`}>
                    <QRCodeSVG
                      value={qrValue}
                      size={210}
                      level="H"
                      fgColor="#1C1510"
                      bgColor="#FFFFFF"
                    />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="h-14 w-14">
                        <BrandMark variant="qr-badge" showWordmark={false} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center">
                  {/* Solid SVG pill backing guarantees Table badge keeps its store color in PDF */}
                  <div className="relative inline-flex min-w-[44mm] items-center justify-center px-7 py-2">
                    <svg
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      preserveAspectRatio="none"
                      viewBox="0 0 100 32"
                    >
                      <rect
                        x="1"
                        y="1"
                        width="98"
                        height="30"
                        rx="15"
                        fill={theme.pillBg}
                        stroke={theme.pillBorder}
                        strokeWidth="1.5"
                      />
                    </svg>
                    <span
                      className="relative z-10 text-xl font-extrabold tracking-wide"
                      style={{ color: theme.pillText }}
                    >
                      Table {table.code}
                    </span>
                  </div>
                  <p
                    className="mt-3 text-xs font-bold"
                    style={{ color: theme.ctaColor }}
                  >
                    Scan with your phone camera to order
                  </p>
                  <p
                    className="mt-1 text-[9px] font-semibold"
                    style={{ color: theme.shopColor }}
                  >
                    {SHOP_CONFIG.shopName}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
