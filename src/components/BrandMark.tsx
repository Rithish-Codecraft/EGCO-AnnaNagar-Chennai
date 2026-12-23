interface BrandMarkProps {
  variant?: 'light' | 'dark' | 'qr-badge';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

function EggMascotGlyph() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="h-[88%] w-[88%]">
      <path
        d="M32 9C22.5 9 15.5 21 15.5 31.5C15.5 40.8 22.8 48 32 48C41.2 48 48.5 40.8 48.5 31.5C48.5 21 41.5 9 32 9Z"
        fill="#FAF7F2"
      />
      {/* Signature EGCO Round Dark Glasses */}
      <circle cx="25" cy="21" r="5" fill="#1C1510" />
      <circle cx="39" cy="21" r="5" fill="#1C1510" />
      <circle cx="25" cy="21" r="2.3" fill="#FAF7F2" />
      <circle cx="39" cy="21" r="2.3" fill="#FAF7F2" />
      <path d="M29.8 20.6H34.2" stroke="#1C1510" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M17.2 19.6L20.3 20.6M43.7 20.6L46.8 19.6"
        stroke="#1C1510"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Golden Yolk */}
      <circle cx="32" cy="35.5" r="6.8" fill="#D49A45" />
      <circle cx="29.8" cy="33.2" r="1.5" fill="#F2DFC4" fillOpacity="0.85" />
    </svg>
  );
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
      <div className="flex h-full w-full items-center justify-center rounded-xl bg-[#1C1510] p-1 shadow-md ring-2 ring-white">
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
          <path
            d="M32 6C22.2 6 15.5 17.5 15.5 27.5C15.5 36.8 22.8 44 32 44C41.2 44 48.5 36.8 48.5 27.5C48.5 17.5 41.8 6 32 6Z"
            fill="#FAF7F2"
          />
          <circle cx="25" cy="18" r="4.8" fill="#1C1510" />
          <circle cx="39" cy="18" r="4.8" fill="#1C1510" />
          <circle cx="25" cy="18" r="2.1" fill="#FAF7F2" />
          <circle cx="39" cy="18" r="2.1" fill="#FAF7F2" />
          <path d="M29.6 17.8H34.4" stroke="#1C1510" strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="32" cy="32.2" r="6.5" fill="#D49A45" />
          <text
            x="32"
            y="58.8"
            textAnchor="middle"
            fill="#F2DFC4"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontSize="11.5"
            fontWeight="800"
            letterSpacing="2"
          >
            EGCO
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconDim} shrink-0 rounded-xl overflow-hidden flex items-center justify-center ${
          isLight
            ? 'bg-[#FAF7F2]/10 ring-1 ring-[#D49A45]/45'
            : 'bg-[#1C1510] ring-1 ring-[#B5883B]/40'
        }`}
      >
        <EggMascotGlyph />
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
