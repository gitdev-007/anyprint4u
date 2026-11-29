import { useState } from 'react';
import type { VisitingCardSpecItem } from '../../data/services';

const Crosshair = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <circle cx="12" cy="12" r="6.5" />
    <line x1="12" y1="1.5" x2="12" y2="22.5" />
    <line x1="1.5" y1="12" x2="22.5" y2="12" />
  </svg>
);

export default function VisitingCardDetailConfigurator({
  item,
  methodTitle,
}: {
  item: VisitingCardSpecItem;
  methodTitle: string;
}) {
  const [variantIdx, setVariantIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'description' | 'instructions' | 'specialization'>('description');
  const [quantity, setQuantity] = useState(item.quantities[0] ?? '500 Cards');
  const [printing, setPrinting] = useState(item.printingOptions[0] ?? 'Front & Back (Both Sides)');
  const [spotUv, setSpotUv] = useState(item.spotUvOptions[0] ?? 'None');
  const [foil, setFoil] = useState(item.foilOptions[0] ?? 'None');
  const [cutting, setCutting] = useState(item.cuttingOptions[0] ?? 'Standard Straight Cut');
  const [designMode, setDesignMode] = useState<'upload' | 'designer' | 'preflight'>('upload');
  const [deliveryMode, setDeliveryMode] = useState<'delivery' | 'pickup'>('delivery');

  const activeVariant = item.variants[variantIdx] ?? item.variants[0];

  const tabBullets =
    activeTab === 'description'
      ? item.descriptionBullets
      : activeTab === 'instructions'
        ? item.instructionBullets
        : item.specializationBullets;

  const summarySpec = [
    `${methodTitle} — ${item.title} (${item.weightBadge})`,
    `Finish: ${activeVariant?.label ?? 'Standard'}`,
    `Quantity: ${quantity}`,
    `Printing: ${printing}`,
    `Spot UV: ${spotUv}`,
    `Foil: ${foil}`,
    `Cutting: ${cutting}`,
    `Design: ${
      designMode === 'upload'
        ? 'Print-ready file upload'
        : designMode === 'designer'
          ? 'Designed by Shree studio'
          : 'Pre-flight bleed & check'
    }`,
    `Delivery: ${deliveryMode === 'delivery' ? 'Doorstep / Courier Delivery' : 'Self Pickup (Jaipur Studio)'}`,
  ].join(' | ');

  const contactHref = `/contact/?service=${encodeURIComponent('Visiting cards')}&grade=${encodeURIComponent(summarySpec)}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Left Column: Framed Product Visual + Technical Artwork Specs Card */}
      <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
        <div className="bg-white border border-rule p-5">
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
              <img src={item.image} alt={item.alt} width={960} height={720} />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-rule flex items-center justify-between font-mono text-[10px] tracking-widest uppercase text-muted">
            <span>Selected Finish: <strong className="text-ink">{activeVariant?.label}</strong></span>
            <span>{item.trimSize}</span>
          </div>
        </div>

        {/* Artwork & Production Spec Readout Box */}
        <div className="bg-ink text-ivory border border-ink p-6 space-y-4">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] uppercase text-orange">
            <Crosshair size={14} />
            <span>[ Artwork &amp; Cut Guidelines ]</span>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="border border-ivory/15 p-3">
              <div className="font-mono text-[10px] uppercase text-ivory/55 mb-1">Trim Size</div>
              <div className="text-xs font-bold text-ivory">{item.trimSize}</div>
            </div>
            <div className="border border-ivory/15 p-3">
              <div className="font-mono text-[10px] uppercase text-ivory/55 mb-1">With Bleed</div>
              <div className="text-xs font-bold text-ivory">{item.bleedSize}</div>
            </div>
            <div className="border border-ivory/15 p-3">
              <div className="font-mono text-[10px] uppercase text-ivory/55 mb-1">Safe Area</div>
              <div className="text-xs font-bold text-spink">{item.safeArea}</div>
            </div>
          </div>

          <p className="text-xs text-ivory/75 leading-relaxed mb-0">
            Pricing &amp; turnaround for Jaipur or outstation dispatch are finalized cleanly when you send this configured brief.
          </p>
        </div>
      </div>

      {/* Right Column: Interactive Finish Selector, Info Tabs, Dropdown Options, Design & Delivery Modes */}
      <div className="lg:col-span-7 bg-white border border-rule p-6 sm:p-8 lg:p-10 space-y-8">
        {/* Finish Variant Swatch Picker (matching Velvet / Matt / Gloss boxes in Super91) */}
        <div>
          <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-orange font-bold mb-3">
            Select Finish Variant
          </div>
          <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Select finish variant">
            {item.variants.map((variant, idx) => {
              const selected = idx === variantIdx;
              return (
                <button
                  key={variant.label}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  data-variant-btn={variant.label}
                  onClick={() => setVariantIdx(idx)}
                  className={`flex items-center gap-3 px-4 py-3 border transition-all duration-200 text-left ${
                    selected
                      ? 'border-ink bg-ivory ring-1 ring-ink'
                      : 'border-rule bg-white hover:border-ink/50'
                  }`}
                >
                  <span
                    className="w-7 h-7 border border-black/15 flex-shrink-0"
                    style={{ backgroundColor: variant.swatchColor }}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wide text-ink">
                      {variant.label}
                    </div>
                    <div className="text-[11px] text-muted leading-tight">{variant.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Heading & Interactive 3-Tab Panel */}
        <div className="space-y-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-ink m-0">
              {item.title}
            </h2>
            <p className="font-mono text-xs text-muted uppercase tracking-wider mt-1.5 mb-0">
              {methodTitle} · {item.weightBadge} · {activeVariant?.label}
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Product details tabs">
            {(
              [
                ['description', 'Product Description'],
                ['instructions', 'Instructions'],
                ['specialization', 'Specialization'],
              ] as const
            ).map(([key, label]) => {
              const isTabActive = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isTabActive}
                  data-info-tab={key}
                  onClick={() => setActiveTab(key)}
                  className={`px-3.5 py-2 font-mono text-[11px] tracking-[0.08em] uppercase border transition-all duration-200 ${
                    isTabActive
                      ? 'bg-ink text-ivory border-ink font-bold'
                      : 'bg-ivory text-ink border-rule hover:border-ink'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div
            key={activeTab}
            role="tabpanel"
            className="vc-card-enter bg-ivory border border-rule p-4 sm:p-5"
          >
            <ul className="list-none p-0 m-0 space-y-2">
              {tabBullets.map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-[#4f4d47] leading-relaxed"
                >
                  <span className="text-orange font-bold mt-0.5 flex-shrink-0">•</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Specification Dropdown Controls matching Super91 configurator */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-rule">
          <div className="form-field">
            <label htmlFor="vc-qty">Quantity *</label>
            <select id="vc-qty" value={quantity} onChange={(e) => setQuantity(e.target.value)}>
              {item.quantities.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="vc-print">Printing *</label>
            <select id="vc-print" value={printing} onChange={(e) => setPrinting(e.target.value)}>
              {item.printingOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="vc-uv">Spot UV *</label>
            <select id="vc-uv" value={spotUv} onChange={(e) => setSpotUv(e.target.value)}>
              {item.spotUvOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="vc-foil">Foil *</label>
            <select id="vc-foil" value={foil} onChange={(e) => setFoil(e.target.value)}>
              {item.foilOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field sm:col-span-2">
            <label htmlFor="vc-cutting">Cutting *</label>
            <select id="vc-cutting" value={cutting} onChange={(e) => setCutting(e.target.value)}>
              {item.cuttingOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* How Would You Like To Design? */}
        <div className="space-y-3 pt-2 border-t border-rule">
          <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-ink font-bold">
            How would you like to design?
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(
              [
                ['upload', 'Upload Design', 'I have a print-ready file'],
                ['designer', 'Hire a Designer', 'Designed by Shree studio'],
                ['preflight', 'Artwork Check', 'Bleed & alignment prep'],
              ] as const
            ).map(([key, title, desc]) => {
              const active = designMode === key;
              return (
                <button
                  key={key}
                  type="button"
                  data-design-mode={key}
                  aria-pressed={active}
                  onClick={() => setDesignMode(key)}
                  className={`p-3.5 border text-left transition-all duration-200 ${
                    active
                      ? 'border-ink bg-ink text-ivory'
                      : 'border-rule bg-ivory text-ink hover:border-ink'
                  }`}
                >
                  <div className={`text-xs font-extrabold ${active ? 'text-orange' : 'text-ink'}`}>
                    {title}
                  </div>
                  <div className={`text-[11px] mt-1 leading-snug ${active ? 'text-ivory/80' : 'text-muted'}`}>
                    {desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Delivery Method */}
        <div className="space-y-3 pt-2 border-t border-rule">
          <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-ink font-bold">
            Delivery Method
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                ['delivery', 'Doorstep Delivery', 'Jaipur local & standard shipping'],
                ['pickup', 'Self Pickup', 'Free — Shree Studio in Jaipur'],
              ] as const
            ).map(([key, title, desc]) => {
              const active = deliveryMode === key;
              return (
                <button
                  key={key}
                  type="button"
                  data-delivery-mode={key}
                  aria-pressed={active}
                  onClick={() => setDeliveryMode(key)}
                  className={`p-3.5 border text-left transition-all duration-200 ${
                    active
                      ? 'border-ink bg-ink text-ivory'
                      : 'border-rule bg-ivory text-ink hover:border-ink'
                  }`}
                >
                  <div className={`text-xs font-extrabold ${active ? 'text-orange' : 'text-ink'}`}>
                    {title}
                  </div>
                  <div className={`text-[11px] mt-1 leading-snug ${active ? 'text-ivory/80' : 'text-muted'}`}>
                    {desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Configuration Strip + Request Quote CTA */}
        <div className="pt-4 border-t border-rule space-y-4">
          <div className="bg-ivory border border-rule p-3.5 font-mono text-[11px] text-[#4f4d47] leading-relaxed">
            <span className="text-ink font-bold">YOUR BRIEF:</span> {summarySpec}
          </div>

          <a href={contactHref} className="w-full pill-btn pill-btn--orange">
            <span className="pill-btn__icon">
              <Crosshair size={13} />
            </span>
            <span>Place Order / Request Quote with this Spec</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  );
}
