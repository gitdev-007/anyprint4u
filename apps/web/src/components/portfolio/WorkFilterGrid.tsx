import { useMemo, useState } from 'react';
import type { PortfolioProject } from '../../data/portfolio';

const filters: Array<{ label: string; value: 'all' | PortfolioProject['category'] }> = [
  { label: 'All', value: 'all' },
  { label: 'Print', value: 'print' },
  { label: 'Packaging', value: 'packaging' },
  { label: 'Gifting', value: 'gifting' },
  { label: 'Design', value: 'design' },
];

export default function WorkFilterGrid({ items }: { items: PortfolioProject[] }) {
  const [filter, setFilter] = useState<'all' | PortfolioProject['category']>('all');

  const filtered = useMemo(
    () => items.filter((item) => filter === 'all' || item.category === filter),
    [items, filter],
  );

  return (
    <div className="font-sans">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="filter-row m-0" role="group" aria-label="Filter showcase categories">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              className="filter-button"
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
          <strong className="text-slate-900">{filtered.length}</strong> projects
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" aria-live="polite">
        {filtered.map((item) => (
          <a
            className="group bg-white rounded-2xl border border-slate-200 hover:border-sky-300 hover:shadow-lg transition-all p-5 flex flex-col justify-between"
            href={item.href}
            key={item.title}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <span>{item.label}</span>
                <span className="text-sky-600">View →</span>
              </div>

              <div className="rounded-xl overflow-hidden bg-slate-100 aspect-[4/3]">
                <img
                  src={item.image}
                  alt={item.label}
                  width={1400}
                  height={1060}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100 space-y-2">
              <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-sky-700 transition-colors m-0">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500 m-0">{item.tags}</p>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 pt-1">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ background: item.color }}
                  aria-hidden="true"
                />
                <span>{item.highlight}</span>
              </div>
            </div>
          </a>
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-slate-500">No showcase items match this category yet.</p>
        )}
      </div>
    </div>
  );
}
