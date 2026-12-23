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
      <div className="flex h-full w-full items-center justify-center rounded-xl bg-[#1C1510] p-1 shadow-md ring-2 ring-white">
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
          <path
            d="M32 7C22.2 7 15 19.5 15 30.2C15 40.3 22.6 47.5 32 47.5C41.4 47.5 49 40.3 49 30.2C49 19.5 41.8 7 32 7Z"
            fill="#FAF7F2"
          />
          <path
            d="M16.5 27L23.5 30.5L29 25.5L35 31L41.5 26L47.5 29"
            stroke="#1C1510"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="36.5" r="6.5" fill="#D49A45" />
          <path
            d="M29 33C31.2 35.1 32.8 37.9 35 40"
            stroke="#6B3E26"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <text
            x="32"
            y="59.5"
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
        <svg viewBox="0 0 64 64" fill="none" className="h-[88%] w-[88%]">
          <path
            d="M32 10C22.8 10 16 21.8 16 32C16 41.5 23.2 48.5 32 48.5C40.8 48.5 48 41.5 48 32C48 21.8 41.2 10 32 10Z"
            fill="#FAF7F2"
          />
          <path
            d="M17.5 29L24 32.2L29.5 27.5L35 32.5L41 28L46.5 30.8"
            stroke="#1C1510"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="37.8" r="6" fill="#D49A45" />
          <path
            d="M29.2 34.4C31.2 36.2 32.8 39 34.8 41"
            stroke="#6B3E26"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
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
