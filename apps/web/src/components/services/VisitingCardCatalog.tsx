import { useState } from 'react';
import type { VisitingCardMethodGroup } from '../../data/services';

const Crosshair = ({ size = 14 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="6.5" />
    <line x1="12" y1="1.5" x2="12" y2="22.5" />
    <line x1="1.5" y1="12" x2="22.5" y2="12" />
  </svg>
);

const CheckDot = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    aria-hidden="true"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export default function VisitingCardCatalog({
  groups,
}: {
  groups: VisitingCardMethodGroup[];
}) {
  const [selectedKey, setSelectedKey] = useState<'offset' | 'digital'>(
    groups[0]?.key ?? 'offset',
  );

  const activeGroup =
    groups.find((g) => g.key === selectedKey) ?? groups[0];

  return (
    <div className="space-y-10">
      {/* Two-Option Selector Cards: Left = Offset Printing, Right = Digital Printing */}
      <div
        className="grid grid-cols-1 md:grid-cols-2 gap-5"
        role="tablist"
        aria-label="Choose visiting card printing process"
      >
        {groups.map((group) => {
          const isActive = group.key === activeGroup.key;
          return (
            <button
              key={group.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-vc-tab={group.key}
              onClick={() => setSelectedKey(group.key)}
              className={`group text-left p-6 sm:p-8 border transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
                isActive
                  ? 'bg-ink text-ivory border-ink shadow-xl -translate-y-0.5'
                  : 'bg-white text-ink border-rule hover:border-ink hover:-translate-y-0.5'
              }`}
            >
              <div className="flex items-center justify-between gap-4 mb-5">
                <div
                  className={`inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.12em] uppercase ${
                    isActive ? 'text-ivory/80' : 'text-muted'
                  }`}
                >
                  <span
                    className={`transition-transform duration-300 ${
                      isActive ? 'text-orange rotate-90' : 'text-ink group-hover:text-orange'
                    }`}
                  >
                    <Crosshair size={14} />
                  </span>
                  <span>[ {group.num} · PRINTING PROCESS ]</span>
                </div>

                <span
                  className={`font-mono text-[10px] tracking-[0.12em] uppercase px-2.5 py-1 border ${
                    isActive
                      ? 'bg-orange text-white border-orange font-bold'
                      : 'bg-ivory text-ink border-rule'
                  }`}
                >
                  0{group.items.length} OPTIONS
                </span>
              </div>

              <div>
                <h3
                  className={`text-2xl sm:text-3xl font-black tracking-tight mb-2 ${
                    isActive ? 'text-ivory' : 'text-ink'
                  }`}
                >
                  {group.title}
                </h3>
                <p
                  className={`font-mono text-[11px] uppercase tracking-wider mb-3 ${
                    isActive ? 'text-spink' : 'text-orange font-semibold'
                  }`}
                >
                  {group.subtitle}
                </p>
                <p
                  className={`text-xs sm:text-sm leading-relaxed m-0 ${
                    isActive ? 'text-ivory/75' : 'text-[#54524d]'
                  }`}
                >
                  {group.summary}
                </p>
              </div>

              <div
                className={`mt-6 pt-4 border-t flex items-center justify-between font-mono text-[11px] tracking-widest uppercase ${
                  isActive
                    ? 'border-ivory/15 text-orange'
                    : 'border-rule text-muted group-hover:text-ink'
                }`}
              >
                <span>{isActive ? 'Active Specification List' : `Select ${group.title}`}</span>
                <span aria-hidden="true">{isActive ? '↓' : '→'}</span>
              </div>

              {/* Bottom Brand Accent Rule */}
              <div
                className={`absolute bottom-0 left-0 right-0 h-[3px] transition-transform duration-300 origin-left ${
                  isActive ? 'bg-orange scale-x-100' : 'bg-ink scale-x-0 group-hover:scale-x-100'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      {/* Active Mode Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 border-y border-rule">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 bg-orange inline-block" aria-hidden="true" />
          <span className="font-mono text-xs tracking-[0.12em] uppercase font-bold text-ink">
            {activeGroup.title} — All Card Stocks &amp; Finishes
          </span>
        </div>
        <span className="font-mono text-xs tracking-widest uppercase text-muted">
          Showing 0{activeGroup.items.length} Card Formats
        </span>
      </div>

      {/* Staggered Animated Card Grid */}
      <div
        key={activeGroup.key}
        role="tabpanel"
        aria-label={`${activeGroup.title} visiting card options`}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {activeGroup.items.map((item, idx) => (
          <article
            key={item.id}
            className="proof-card vc-card-enter group flex flex-col justify-between"
            style={{ ['--vc-delay' as string]: `${Math.min(idx, 8) * 55}ms` }}
          >
            <div>
              <div className="proof-card__top">
                <span className="font-bold text-ink">{item.weightBadge}</span>
                <span className="text-orange font-bold">{item.materialTag}</span>
              </div>

              <div className="crop-frame">
                <span className="crop-corner crop-corner--tl" aria-hidden="true" />
                <span className="crop-corner crop-corner--tr" aria-hidden="true" />
                <span className="crop-corner crop-corner--bl" aria-hidden="true" />
                <span className="crop-corner crop-corner--br" aria-hidden="true" />
                <div className="proof-card__media">
                  <img
                    src={item.image}
                    alt={item.alt}
                    width={900}
                    height={675}
                    loading={idx < 3 ? 'eager' : 'lazy'}
                  />
                </div>
              </div>

              <div className="proof-card__bottom">
                <div className="flex items-center gap-2 mb-2.5">
                  <span
                    className="w-2.5 h-2.5 inline-block flex-shrink-0"
                    style={{ backgroundColor: item.accentColor }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-muted">
                    {activeGroup.title}
                  </span>
                </div>

                <h4 className="text-lg font-extrabold tracking-tight text-ink mb-3 leading-snug">
                  {item.title}
                </h4>

                <ul className="list-none p-0 m-0 space-y-2 mb-5">
                  {item.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs text-[#4f4d47] leading-relaxed"
                    >
                      <span className="text-orange mt-0.5 flex-shrink-0">
                        <CheckDot />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-3 border-t border-rule flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-widest uppercase text-muted">
                Shree Jaipur
              </span>
              <a
                href={`/contact/?service=${encodeURIComponent('Visiting cards')}&grade=${encodeURIComponent(`${activeGroup.title} — ${item.title} (${item.weightBadge})`)}`}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.08em] uppercase font-bold text-ink hover:text-orange transition-colors"
              >
                <span>Request Quote</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
