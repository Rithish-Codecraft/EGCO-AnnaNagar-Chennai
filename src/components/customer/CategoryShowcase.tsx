import { ArrowRight } from 'lucide-react';
import { withDishImageVersion } from '../../lib/media';
import type { MenuCategory } from '../../types';

interface CategoryShowcaseProps {
  categories: MenuCategory[];
  itemCounts: Record<string, number>;
  onSelectCategory: (category: MenuCategory) => void;
}

export function CategoryShowcase({
  categories,
  itemCounts,
  onSelectCategory,
}: CategoryShowcaseProps) {
  return (
    <section id="courses-grid" className="mx-auto max-w-6xl px-4 pt-9 sm:px-6">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A5B32]">
            Explore by Course
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold text-[#1C1510] sm:text-3xl">
            The EGCO Menu
          </h2>
        </div>
        <span className="tabular-nums text-xs font-semibold text-[#6C5D50]">
          {categories.length} courses
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const count = itemCounts[cat.id] || 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className="surface-card-interactive group relative flex flex-col overflow-hidden rounded-2xl text-left"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1C1510]">
                {cat.image_path && (
                  <img
                    src={withDishImageVersion(cat.image_path)}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C1510]/85 via-[#1C1510]/25 to-transparent" />
                <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                  <span className="font-display rounded-full bg-[#1C1510]/85 px-2.5 py-0.5 text-sm font-semibold text-[#D49A45] backdrop-blur-sm">
                    {cat.code}
                  </span>
                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#1C1510]">
                    {cat.source_brand}
                  </span>
                </div>
                <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-semibold leading-tight text-[#FAF7F2]">
                      {cat.name}
                    </h3>
                    <p className="mt-0.5 tabular-nums text-[11px] font-medium text-[#E7DFD1]">
                      {count} {count === 1 ? 'dish' : 'dishes'}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#D49A45] px-3 py-1.5 text-[11px] font-bold text-[#1C1510] transition group-hover:bg-[#F2DFC4]">
                    Browse
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
