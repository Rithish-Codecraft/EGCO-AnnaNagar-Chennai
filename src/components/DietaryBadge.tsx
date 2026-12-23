import type { DietaryType } from '../types';

interface DietaryBadgeProps {
  dietary: DietaryType;
  showLabel?: boolean;
}

const META: Record<DietaryType, { border: string; dot: string; text: string; label: string }> = {
  veg: {
    border: 'border-emerald-700',
    dot: 'bg-emerald-700',
    text: 'text-emerald-800',
    label: 'Veg',
  },
  egg: {
    border: 'border-amber-600',
    dot: 'bg-amber-500',
    text: 'text-amber-800',
    label: 'Egg',
  },
  'non-veg': {
    border: 'border-rose-700',
    dot: 'bg-rose-700',
    text: 'text-rose-800',
    label: 'Non-Veg',
  },
};

export function DietaryBadge({ dietary, showLabel = false }: DietaryBadgeProps) {
  const m = META[dietary];
  return (
    <span className="inline-flex items-center gap-1.5" title={m.label}>
      <span
        className={`inline-flex h-4 w-4 items-center justify-center rounded-[3px] border bg-white ${m.border}`}
      >
        <span className={`h-2 w-2 rounded-full ${m.dot}`} />
      </span>
      {showLabel && (
        <span className={`text-[11px] font-semibold uppercase tracking-wide ${m.text}`}>
          {m.label}
        </span>
      )}
    </span>
  );
}
