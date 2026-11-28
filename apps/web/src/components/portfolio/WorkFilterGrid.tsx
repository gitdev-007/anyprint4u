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
    <div>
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

        <div className="font-mono text-xs tracking-widest uppercase text-muted">
          <strong className="text-ink font-bold">0{filtered.length}</strong> proofs
        </div>
      </div>

      <div className="portfolio-grid" aria-live="polite">
        {filtered.map((item) => (
          <a className="proof-card group" href={item.href} key={item.title}>
            <div className="proof-card__top">
              <span>{item.number}</span>
              <span>{item.label}</span>
            </div>

            <div className="crop-frame">
              <span className="crop-corner crop-corner--tl" aria-hidden="true" />
              <span className="crop-corner crop-corner--tr" aria-hidden="true" />
              <span className="crop-corner crop-corner--bl" aria-hidden="true" />
              <span className="crop-corner crop-corner--br" aria-hidden="true" />
              <div className="proof-card__media">
                <img
                  src={item.image}
                  alt={item.label}
                  width={1400}
                  height={1060}
                  loading="lazy"
                />
              </div>
            </div>

            <div className="proof-card__bottom">
              <h3 className="proof-card__title">{item.title}</h3>
              <p className="proof-card__tags">{item.tags}</p>
              <div className="proof-card__badge">
                <span
                  className="proof-card__swatch"
                  style={{ background: item.color }}
                  aria-hidden="true"
                />
                <span>{item.highlight}</span>
              </div>
            </div>
          </a>
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-muted">No showcase items match this category yet.</p>
        )}
      </div>
    </div>
  );
}
