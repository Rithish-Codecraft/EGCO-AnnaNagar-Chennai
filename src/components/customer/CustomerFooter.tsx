import { Clock, MapPin, Phone } from 'lucide-react';
import { SHOP_CONFIG } from '../../config/shop';
import { BrandMark } from '../BrandMark';

interface CustomerFooterProps {
  onNavigate: (path: string) => void;
}

export function CustomerFooter({ onNavigate }: CustomerFooterProps) {
  return (
    <footer className="brand-luxury-surface mt-16 border-t border-[#B5883B]/25 text-[#E7DFD1]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <BrandMark variant="light" />
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#E7DFD1]/80">
              Born from Chennai&apos;s love for unhurried mornings, honest eggs cooked twenty ways,
              and single-estate Chikmagalur coffee poured with care.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D49A45]">
              Visit Us
            </p>
            <p className="flex items-start gap-2 text-[#FAF7F2]/90">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D49A45]" />
              <span>{SHOP_CONFIG.address}</span>
            </p>
            <p className="flex items-center gap-2 tabular-nums text-[#FAF7F2]/90">
              <Clock className="h-4 w-4 shrink-0 text-[#D49A45]" />
              <span>Daily: {SHOP_CONFIG.openTime} – {SHOP_CONFIG.closeTime} IST</span>
            </p>
            <p className="flex items-center gap-2 tabular-nums text-[#FAF7F2]/90">
              <Phone className="h-4 w-4 shrink-0 text-[#D49A45]" />
              <span>{SHOP_CONFIG.phone}</span>
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D49A45]">
              Staff Portals
            </p>
            <div className="flex flex-col items-start gap-2">
              <button
                type="button"
                onClick={() => onNavigate('/manager')}
                className="text-[#FAF7F2]/80 transition hover:text-[#D49A45]"
              >
                Manager POS &amp; KDS →
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/owner')}
                className="text-[#FAF7F2]/80 transition hover:text-[#D49A45]"
              >
                Owner Analytics Suite →
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-5 text-[11px] text-[#E7DFD1]/60 sm:flex-row">
          <span>© {new Date().getFullYear()} {SHOP_CONFIG.shopName}. All rights reserved.</span>
          <span>Live QR Table Ordering · Powered by Supabase &amp; Vercel</span>
        </div>
      </div>
    </footer>
  );
}
