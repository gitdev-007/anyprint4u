import { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import type { SwatchServiceItem } from '../../data/site';

export default function ServiceSwatches({ items }: { items: SwatchServiceItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = items[activeIndex] ?? items[0];

  return (
    <section
      id="services-swatches"
      className="bg-slate-50 text-slate-900 py-14 lg:py-20 border-y border-slate-200 font-sans"
      aria-label="Six swatches, one studio"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-sky-600 mb-2">
          SERVICES
        </div>

        <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 mb-10">
          Six specialties, <span className="text-pink-600">one studio.</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <div className="lg:col-span-6 flex gap-5 sm:gap-8">
            <div className="flex flex-col gap-2 pt-1" role="tablist" aria-label="Select print service">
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
                    className={`flex items-center gap-2 text-xs font-extrabold px-2.5 py-1.5 rounded-lg transition-all ${
                      active
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-800 hover:bg-slate-200/60'
                    }`}
                  >
                    <span>{item.number}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 min-w-0 space-y-4">
              <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
                <span>
                  {current.number} / 0{items.length}
                </span>
                <span
                  className="inline-block w-7 h-2.5 rounded-full border border-slate-200"
                  style={{ backgroundColor: current.color }}
                  aria-hidden="true"
                />
              </div>

              <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 m-0">
                {current.name}
              </h3>

              <p className="text-sm text-slate-600 leading-relaxed max-w-md m-0">
                {current.tagline}
              </p>

              <div className="pt-1">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5">
                  What is included
                </div>

                <ul className="list-none p-0 m-0 space-y-2">
                  {current.included.map((line) => (
                    <li
                      key={line}
                      className="flex items-center gap-2.5 text-xs font-semibold text-slate-700"
                    >
                      <span className="w-4 h-4 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="text-xs font-semibold text-slate-500 pt-1">
                {current.turnaround} · {current.moqNote}
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={`/services/${current.slug}/`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold transition-colors shadow-sm"
                >
                  <span>Explore {current.name}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>

                <a
                  href={`/contact/?service=${encodeURIComponent(current.ctaService)}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-slate-200 hover:border-sky-300 text-slate-800 text-xs font-bold transition-colors"
                >
                  <span>Enquire</span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex items-center justify-center py-4 lg:py-0">
            <div className="relative w-[290px] sm:w-[340px] h-[360px] sm:h-[400px]">
              {items.map((item, idx) => {
                const offset = idx - activeIndex;
                const isActive = idx === activeIndex;
                const rotateDeg = offset * -5;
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
                    <div className="w-full h-full bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-xl flex flex-col justify-between overflow-hidden relative">
                      <div
                        className="h-24 w-full relative flex items-end justify-between p-4"
                        style={{ backgroundColor: item.color, color: item.textColor }}
                      >
                        <div className="flex gap-1.5">
                          <span className="w-3 h-1.5 rounded-full bg-white/80" />
                          <span className="w-3 h-1.5 rounded-full bg-sky-500" />
                          <span className="w-3 h-1.5 rounded-full bg-pink-500" />
                        </div>
                        <span className="text-[11px] font-extrabold tracking-wider uppercase opacity-90">
                          {item.number}
                        </span>
                      </div>

                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="text-xs font-bold text-slate-400 mb-1.5">{item.number}</div>
                          <div className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 leading-tight">
                            {item.name}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          <span>{item.colorLabel}</span>
                          <span className="text-sky-600">SHREE91</span>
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
