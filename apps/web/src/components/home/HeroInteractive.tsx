import { useState } from 'react';
import type { HeroProofItem } from '../../data/site';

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

export default function HeroInteractive({ items }: { items: HeroProofItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = items[activeIndex] ?? items[0];

  return (
    <section
      className="relative min-h-[88vh] lg:min-h-[92vh] flex flex-col justify-between bg-[#0a0a0b] text-white overflow-hidden pt-24 pb-10"
      aria-label="Hero showcase"
    >
      {/* Full-bleed crossfading photography backdrop */}
      <div className="absolute inset-0 z-0">
        {items.map((item, idx) => (
          <img
            key={item.id}
            src={item.image}
            alt={item.alt}
            width={1800}
            height={1100}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
              idx === activeIndex ? 'opacity-75 scale-100' : 'opacity-0 scale-105 pointer-events-none'
            }`}
          />
        ))}
        {/* Cinematic dark gradient scrims for crisp readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/35 to-black/88" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/25 to-black/55" />
      </div>

      {/* Top Meta Bar inside Hero */}
      <div className="container-shell relative z-10 flex items-center justify-between gap-4 pt-4">
        <div className="reg-label reg-label--light">
          <span>[</span>
          <span className="text-white">
            <Crosshair size={14} />
          </span>
          <span>PRINT STUDIO · PACKAGING &amp; GIFTING · JAIPUR ]</span>
        </div>

        <div className="font-mono text-sm tracking-widest text-white/90">
          <span className="text-xl font-bold text-white">{current.number}</span>{' '}
          <span className="text-white/45">/ 0{items.length}</span>
        </div>
      </div>

      {/* Main Bottom Editorial Grid */}
      <div className="container-shell relative z-10 mt-auto pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          {/* Left Headline & Dual Pill CTAs */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-[clamp(52px,7.5vw,108px)] font-black tracking-[-0.048em] leading-[0.92] text-white m-0">
              <span className="block">{current.headlineTop}</span>
              <span className="block cmyk-gradient-text pb-1">{current.headlineAccent}</span>
            </h1>

            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.1em] uppercase text-white/80">
              <span>{current.title}</span>
              <span className="text-white/35">·</span>
              <span>{current.tags}</span>
              <a
                href={current.href}
                className="inline-flex items-center gap-1.5 text-magentapress hover:text-white transition-colors ml-1"
              >
                Open →
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a href="/work/" className="pill-btn pill-btn--light-solid">
                <span className="pill-btn__icon">
                  <Crosshair size={13} />
                </span>
                <span>See our work</span>
                <span aria-hidden="true">→</span>
              </a>

              <a href="/contact/" className="pill-btn pill-btn--glass">
                <span className="pill-btn__icon">
                  <Crosshair size={13} />
                </span>
                <span>Request a quote</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          {/* Right Concise Studio Copy & Interactive Proof Switcher Strip */}
          <div className="lg:col-span-5 space-y-5">
            <p className="text-sm text-white/80 leading-relaxed max-w-md lg:ml-auto lg:text-right m-0">
              {current.summary}
            </p>

            <div>
              <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-white/55 lg:text-right mb-2.5">
                Proofs · Hover or click to switch
              </div>

              <div
                className="grid grid-cols-3 sm:grid-cols-6 gap-2"
                role="group"
                aria-label="Proof switcher"
              >
                {items.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onFocus={() => setActiveIndex(idx)}
                      onClick={() => setActiveIndex(idx)}
                      className={`text-left group transition-all duration-300 ${
                        isActive ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                      }`}
                    >
                      <div
                        className={`aspect-[1.35/1] overflow-hidden border transition-all duration-300 mb-1.5 ${
                          isActive
                            ? 'border-magentapress ring-1 ring-magentapress'
                            : 'border-white/25 group-hover:border-white/70'
                        }`}
                      >
                        <img
                          src={item.image}
                          alt={item.title}
                          width={240}
                          height={180}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="font-mono text-[9px] tracking-[0.06em] uppercase leading-tight truncate">
                        <span className={isActive ? 'text-magentapress font-bold' : 'text-white/50'}>
                          {item.number}{' '}
                        </span>
                        <span className="text-white/90">{item.title}</span>
                      </div>
                      <div
                        className="h-[2px] mt-1.5 transition-all duration-300"
                        style={{
                          backgroundColor: isActive ? item.color : 'transparent',
                          width: isActive ? '100%' : '0%',
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
