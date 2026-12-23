import { BookOpen, Clock, Users } from 'lucide-react';
import { BrandMark } from '../BrandMark';

interface CustomerHeaderProps {
  tableCode: string;
  guestCount: number;
  activeOrdersCount: number;
  onOpenCheckIn: () => void;
  onOpenGuide: () => void;
  onOpenTracker: () => void;
}

export function CustomerHeader({
  tableCode,
  guestCount,
  activeOrdersCount,
  onOpenCheckIn,
  onOpenGuide,
  onOpenTracker,
}: CustomerHeaderProps) {
  return (
    <header className="brand-luxury-surface fixed inset-x-0 top-0 z-40 h-[60px] border-b border-[#B5883B]/25 shadow-sm">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        <a href="/" className="shrink-0 focus:outline-none">
          <BrandMark variant="light" size="sm" />
        </a>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {activeOrdersCount > 0 && (
            <button
              type="button"
              onClick={onOpenTracker}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D49A45]/50 bg-[#D49A45]/15 px-2.5 py-1.5 text-xs font-semibold text-[#F2DFC4] transition hover:bg-[#D49A45]/25"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#D49A45]" />
              <Clock className="hidden h-3.5 w-3.5 sm:inline" />
              <span className="tabular-nums">{activeOrdersCount} Live</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-[#FAF7F2] transition hover:bg-white/20"
            aria-label="How to Order Guide"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#D49A45]" />
            <span className="hidden sm:inline">Guide</span>
          </button>

          <button
            type="button"
            onClick={onOpenCheckIn}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F2DFC4] px-3 py-1.5 text-xs font-bold text-[#1C1510] shadow-sm transition hover:bg-[#FFFFFF]"
          >
            <span className="tabular-nums">{tableCode}</span>
            <span className="text-[#6B3E26]">·</span>
            <Users className="h-3 w-3 text-[#6B3E26]" />
            <span className="tabular-nums">{guestCount}G</span>
          </button>
        </div>
      </div>
    </header>
  );
}
