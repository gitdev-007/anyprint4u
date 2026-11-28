import { useState } from 'react';
import type { SwatchServiceItem } from '../../data/site';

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

export default function ServiceSwatches({ items }: { items: SwatchServiceItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = items[activeIndex] ?? items[0];

  return (
    <section
      id="services-swatches"
      className="bg-ink text-ivory py-20 lg:py-28 border-t border-ivory/10"
      aria-label="Six swatches, one studio"
    >
      <div className="container-shell">
        <div className="reg-label reg-label--ivory mb-5">
          <span className="text-orange">
            <Crosshair size={14} />
          </span>
          <span>[ SERVICES ]</span>
        </div>

        <h2 className="reg-heading reg-heading--lg text-ivory mb-16">
          Six swatches,<br />
          <span className="text-orange">one studio.</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Vertical Number Switcher (01..06) + Active Service Spec */}
          <div className="lg:col-span-6 flex gap-6 sm:gap-10">
            {/* Vertical Selector Column */}
            <div className="flex flex-col gap-3 pt-1" role="tablist" aria-label="Select print service">
              {items.map((item, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveIndex(idx)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex items-center gap-2 font-mono text-xs tracking-wider py-1 transition-all ${
                      active ? 'text-orange font-bold translate-x-1' : 'text-ivory/45 hover:text-ivory/85'
                    }`}
                  >
                    <span>{item.number}</span>
                    {active && <span className="w-3 h-[1px] bg-orange inline-block" />}
                  </button>
                );
              })}
            </div>

            {/* Active Swatch Specification Readout */}
            <div className="flex-1 min-w-0 space-y-5">
              <div className="flex items-center gap-3 font-mono text-xs tracking-widest text-ivory/65">
                <span>
                  {current.number} / 0{items.length}
                </span>
                <span
                  className="inline-block w-7 h-2.5 border border-ivory/25"
                  style={{ backgroundColor: current.color }}
                  aria-hidden="true"
                />
              </div>

              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ivory m-0">
                {current.name}
              </h3>

              <p className="text-sm sm:text-base text-ivory/75 leading-relaxed max-w-md m-0">
                {current.tagline}
              </p>

              <div className="pt-2">
                <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-ivory/50 mb-3">
                  What is included
                </div>

                <ul className="list-none p-0 m-0 space-y-2.5">
                  {current.included.map((line) => (
                    <li
                      key={line}
                      className="flex items-center gap-3 font-mono text-xs text-ivory/90"
                    >
                      <span className="text-orange flex-shrink-0">
                        <Crosshair size={13} />
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="font-mono text-xs text-ivory/60 pt-2">
                {current.turnaround} · {current.moqNote}
              </div>

              <div className="pt-3 flex flex-wrap gap-3">
                <a
                  href={`/services/${current.slug}/`}
                  className="pill-btn pill-btn--orange"
                >
                  <span className="pill-btn__icon">
                    <Crosshair size={13} />
                  </span>
                  <span>Explore {current.name}</span>
                  <span aria-hidden="true">→</span>
                </a>

                <a
                  href={`/contact/?service=${encodeURIComponent(current.ctaService)}`}
                  className="pill-btn pill-btn--glass"
                >
                  <span className="pill-btn__icon">
                    <Crosshair size={13} />
                  </span>
                  <span>Enquire</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Fanned 3D Swatch Card Deck */}
          <div className="lg:col-span-6 flex items-center justify-center py-6 lg:py-0">
            <div className="relative w-[290px] sm:w-[340px] h-[390px] sm:h-[430px]">
              {items.map((item, idx) => {
                const offset = idx - activeIndex;
                const isActive = idx === activeIndex;
                // Fanned deck transform centered around active swatch
                const rotateDeg = offset * -5.5;
                const translateX = offset * 14;
                const translateY = Math.abs(offset) * 5;
                const zIndex = items.length - Math.abs(offset);

                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Select ${item.name}`}
                    className="absolute inset-0 text-left transition-all duration-500 ease-out origin-bottom-left focus:outline-none"
                    style={{
                      transform: `translate(${translateX}px, ${translateY}px) rotate(${rotateDeg}deg) scale(${
                        isActive ? 1 : 0.96
                      })`,
                      zIndex,
                      opacity: Math.abs(offset) > 3 ? 0 : 1 - Math.abs(offset) * 0.12,
                    }}
                  >
                    <div className="w-full h-full bg-ivory text-ink border border-ink/15 shadow-2xl flex flex-col justify-between overflow-hidden relative">
                      {/* Brand Swatch Band Top */}
                      <div
                        className="h-24 w-full relative flex items-end justify-between p-3"
                        style={{ backgroundColor: item.color, color: item.textColor }}
                      >
                        <div className="flex gap-1">
                          <span className="w-3 h-1.5 bg-[#F5F2EB] border border-black/15" />
                          <span className="w-3 h-1.5 bg-[#171717] border border-white/25" />
                          <span className="w-3 h-1.5 bg-[#FF5A36]" />
                          <span className="w-3 h-1.5 bg-[#444DCE]" />
                          <span className="w-3 h-1.5 bg-[#F2B8D4]" />
                        </div>
                        <span className="font-mono text-[10px] tracking-widest uppercase opacity-80">
                          {item.number}
                        </span>
                      </div>

                      {/* Card Sheet Body */}
                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="font-mono text-xs text-muted mb-2">{item.number}</div>
                          <div className="text-2xl sm:text-3xl font-black tracking-tight text-ink leading-tight">
                            {item.name}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-black/10 flex items-center justify-between font-mono text-[10px] tracking-widest uppercase text-muted">
                          <span>{item.colorLabel}</span>
                          <span>SHREE · JAIPUR</span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
