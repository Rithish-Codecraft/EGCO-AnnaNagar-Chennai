import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer } from 'lucide-react';
import { SHOP_CONFIG } from '../../config/shop';
import type { FloorTable } from '../../types';
import { BrandMark } from '../BrandMark';

interface TableQRsTabProps {
  tables: FloorTable[];
}

export function TableQRsTab({ tables }: TableQRsTabProps) {
  const [singleCode, setSingleCode] = useState<string | null>(null);
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://egco-anna-nagar-east.vercel.app';

  const sorted = [...tables].sort((a, b) =>
    a.code.localeCompare(b.code, undefined, { numeric: true })
  );
  const printList = singleCode ? sorted.filter((t) => t.code === singleCode) : sorted;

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
            Each table prints on its own individual A6 card (105mm × 148mm) with high error-correction QR &amp; centered EGCO emblem.
          </p>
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

      {/* On-Screen Preview Grid */}
      <div className="no-print grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sorted.map((table) => {
          const qrValue = `${origin}/?table=${encodeURIComponent(table.code)}`;
          return (
            <div key={table.code} className="surface-card flex flex-col items-center rounded-3xl p-5 text-center">
              <div className="mb-3">
                <BrandMark variant="dark" size="sm" />
              </div>

              <div className="relative rounded-2xl border border-[#E7DFD1] bg-white p-3 shadow-inner">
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

              <div className="mt-4 rounded-full bg-[#1C1510] px-4 py-1 text-sm font-extrabold tracking-wide text-[#F2DFC4]">
                Table {table.code}
              </div>
              <p className="mt-2 text-[11px] font-medium text-[#6C5D50]">
                Scan to explore menu &amp; order
              </p>

              <button
                type="button"
                onClick={() => triggerPrint(table.code)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#E7DFD1] bg-[#FAF7F2] px-4 py-1.5 text-[11px] font-bold text-[#6B3E26] transition hover:border-[#D49A45]"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Card
              </button>
            </div>
          );
        })}
      </div>

      {/* Dedicated Hidden A6 Print Sheet (1 card per page, zero raw URL footer) */}
      <div className="print-only-sheet hidden">
        {printList.map((table) => {
          const qrValue = `${origin}/?table=${encodeURIComponent(table.code)}`;
          return (
            <div
              key={table.code}
              className="qr-print-card brand-luxury-surface flex flex-col items-center justify-between px-8 py-9 text-center"
            >
              <div className="flex flex-col items-center">
                <BrandMark variant="light" size="lg" />
                <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-[#D49A45]">
                  Eggs &amp; Specialty Coffee
                </p>
              </div>

              <div className="flex flex-col items-center">
                <div className="relative rounded-3xl bg-white p-4 shadow-xl ring-4 ring-[#D49A45]/40">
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
                <div className="rounded-full bg-[#D49A45] px-7 py-2 text-xl font-extrabold tracking-wide text-[#1C1510]">
                  Table {table.code}
                </div>
                <p className="mt-3 text-xs font-semibold text-[#FAF7F2]">
                  Scan with your phone camera to order
                </p>
                <p className="mt-1 text-[9px] font-medium text-[#E7DFD1]/70">
                  {SHOP_CONFIG.shopName}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
