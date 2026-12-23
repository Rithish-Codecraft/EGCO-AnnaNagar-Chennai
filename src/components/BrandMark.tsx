interface BrandMarkProps {
  variant?: 'light' | 'dark' | 'qr-badge';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandMark({
  variant = 'light',
  showWordmark = true,
  size = 'md',
}: BrandMarkProps) {
  const iconDim = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const isLight = variant === 'light';

  if (variant === 'qr-badge') {
    return (
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-md ring-2 ring-[#1C1510]/90">
        <img
          src="/images/egco-logo.png?v=3"
          alt="EGCO logo"
          className="h-full w-full rounded-lg object-contain"
        />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconDim} shrink-0 overflow-hidden rounded-xl bg-white p-0.5 flex items-center justify-center shadow-sm ${
          isLight
            ? 'ring-1 ring-[#D49A45]/60'
            : 'ring-1 ring-[#E7DFD1]'
        }`}
      >
        <img
          src="/images/egco-logo.webp?v=3"
          alt="EGCO — Anna Nagar East"
          className="h-full w-full rounded-lg object-contain"
        />
      </div>
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-display font-semibold tracking-tight ${
              size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl'
            } ${isLight ? 'text-[#FAF7F2]' : 'text-[#1C1510]'}`}
          >
            EGCO
          </span>
          <span
            className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] ${
              isLight ? 'text-[#D49A45]' : 'text-[#9A5B32]'
            }`}
          >
            Anna Nagar East
          </span>
        </div>
      )}
    </div>
  );
}
