import { useMemo, useState } from 'react';
import type { PortfolioProject } from '../../data/portfolio';

const filters: Array<{ label: string; value: 'all' | PortfolioProject['category'] }> = [
  { label: 'All work', value: 'all' },
  { label: 'Print', value: 'print' },
  { label: 'Packaging', value: 'packaging' },
  { label: 'Gifting', value: 'gifting' },
];

export default function WorkFilterGrid({ items }: { items: PortfolioProject[] }) {
  const [filter, setFilter] = useState<'all' | PortfolioProject['category']>('all');

  const filtered = useMemo(
    () => items.filter((item) => filter === 'all' || item.category === filter),
    [items, filter],
  );

  return (
    <div>
      <div className="filter-row" role="group" aria-label="Filter portfolio projects">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            className="filter-button text-[10px] font-extrabold"
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="portfolio-grid" aria-live="polite">
        {filtered.map((item) => (
          <a className="portfolio-card work-card" href={item.href} key={item.title}>
            <div className="work-image">
              <img
                src={item.image}
                alt={item.label}
                width={1400}
                height={1120}
                loading="lazy"
              />
            </div>
            <div className="work-meta">
              <div>
                <strong>{item.title}</strong>
                <small>{item.label}</small>
              </div>
              <span className="work-number">{item.number}</span>
            </div>
          </a>
        ))}
        {filtered.length === 0 && (
          <p className="section-note">No projects in this category yet.</p>
        )}
      </div>
    </div>
  );
}
