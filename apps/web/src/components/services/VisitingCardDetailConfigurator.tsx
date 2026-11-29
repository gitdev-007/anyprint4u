import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { VisitingCardSpecItem } from '../../data/services';

const Crosshair = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <circle cx="12" cy="12" r="6.5" />
    <line x1="12" y1="1.5" x2="12" y2="22.5" />
    <line x1="1.5" y1="12" x2="22.5" y2="12" />
  </svg>
);

const ExpandIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" />
    <line x1="3" y1="21" x2="10" y2="14" />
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
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [zoomState, setZoomState] = useState({ active: false, x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const imageBoxRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<'description' | 'instructions' | 'specialization'>('description');
  const [quantity, setQuantity] = useState(item.quantities[0] ?? '500 Cards');
  const [printing, setPrinting] = useState(item.printingOptions[0] ?? 'Front & Back (Both Sides)');
  const [spotUv, setSpotUv] = useState(item.spotUvOptions[0] ?? 'None');
  const [foil, setFoil] = useState(item.foilOptions[0] ?? 'None');
  const [cutting, setCutting] = useState(item.cuttingOptions[0] ?? 'Standard Straight Cut');
  const [designMode, setDesignMode] = useState<'upload' | 'designer' | 'preflight'>('upload');
  const [deliveryMode, setDeliveryMode] = useState<'delivery' | 'pickup'>('delivery');

  const activeVariant = item.variants[variantIdx] ?? item.variants[0];
  const activeGallery =
    activeVariant?.gallery && activeVariant.gallery.length > 0
      ? activeVariant.gallery
      : [activeVariant?.image || item.image];
  const activeImageSrc = activeGallery[galleryIdx] ?? activeVariant?.image ?? item.image;

  const handleSelectVariant = (idx: number) => {
    setVariantIdx(idx);
    setGalleryIdx(0);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = imageBoxRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    const x = Math.max(0, Math.min(100, rawX));
    const y = Math.max(0, Math.min(100, rawY));
    setZoomState({ active: true, x, y });
  };

  const handlePrevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (activeGallery.length <= 1) return;
    setGalleryIdx((prev) => (prev - 1 + activeGallery.length) % activeGallery.length);
  };

  const handleNextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (activeGallery.length <= 1) return;
    setGalleryIdx((prev) => (prev + 1) % activeGallery.length);
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      else if (e.key === 'ArrowLeft') setGalleryIdx((prev) => (prev - 1 + activeGallery.length) % activeGallery.length);
      else if (e.key === 'ArrowRight') setGalleryIdx((prev) => (prev + 1) % activeGallery.length);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen, activeGallery.length]);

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
    `Design: ${designMode === 'upload'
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
      {/* Left Column: Framed Product Visual + Thumbnails + Hover Zoom + Technical Artwork Specs Card */}
      <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28 relative z-30">
        <div className="bg-white border border-rule p-4 sm:p-5 relative">
          <div className="proof-card__top">
            <span className="font-bold text-ink">{item.weightBadge}</span>
            <span className="text-orange font-bold">{item.materialTag}</span>
          </div>

          <div className="flex gap-3 items-start">
                    {/* Vertical Gallery Thumbnail Strip */}
                    {activeGallery.length > 1 && (
                      <div className="flex flex-col gap-2 w-12 sm:w-14 flex-shrink-0" role="listbox" aria-label="Product gallery views">
                        {activeGallery.map((thumbSrc, tIdx) => {
                          const isActiveThumb = tIdx === galleryIdx;
                          return (
                            <button
                              key={`${thumbSrc}-${tIdx}`}
                              type="button"
                              onClick={() => setGalleryIdx(tIdx)}
                              aria-label={`View gallery image ${tIdx + 1}`}
                              className={`w-full aspect-square bg-ivory border p-0.5 overflow-hidden transition-all ${isActiveThumb
                                  ? 'border-blue ring-2 ring-blue/40'
                                  : 'border-rule hover:border-ink/50'
                                }`}
                            >
                              <img
                                src={thumbSrc}
                                alt={`${item.title} view ${tIdx + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Main Product Image with Crop Corners, Expand Button, and Hover Zoom Lens */}
                    <div className="crop-frame flex-1 relative">
                      <span className="crop-corner crop-corner--tl" aria-hidden="true" />
                      <span className="crop-corner crop-corner--tr" aria-hidden="true" />
                      <span className="crop-corner crop-corner--bl" aria-hidden="true" />
                      <span className="crop-corner crop-corner--br" aria-hidden="true" />

                      <div
                        ref={imageBoxRef}
                        onMouseEnter={handleMouseMove}
                        onMouseMove={handleMouseMove}
                        onMouseLeave={() => setZoomState((prev) => ({ ...prev, active: false }))}
                        className="relative aspect-[4/3] bg-ivory overflow-hidden cursor-crosshair select-none"
                      >
                        <img
                          key={activeImageSrc}
                          src={activeImageSrc}
                          alt={`${item.alt} — ${activeVariant?.label ?? ''}`}
                          width={960}
                          height={720}
                          className="w-full h-full object-contain transition-all duration-200"
                        />

                {/* Top-Right Expand Button */}
                <button
                  type="button"
                  data-testid="expand-image-btn"
                  aria-label="Expand product image"
                  onMouseEnter={() => setZoomState((prev) => ({ ...prev, active: false }))}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  className="absolute top-2.5 right-2.5 z-20 w-9 h-9 rounded-full bg-white/95 border border-rule text-ink flex items-center justify-center shadow-sm hover:border-orange hover:text-orange transition-colors"
                >
                  <ExpandIcon />
                </button>

                {/* Prev / Next Slide Arrows */}
                {activeGallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      data-testid="prev-image-btn"
                      aria-label="Previous product image"
                      onMouseEnter={() => setZoomState((prev) => ({ ...prev, active: false }))}
                      onClick={handlePrevImage}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 border border-rule text-ink flex items-center justify-center shadow-sm hover:border-orange hover:text-orange transition-colors font-bold text-base leading-none"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      data-testid="next-image-btn"
                      aria-label="Next product image"
                      onMouseEnter={() => setZoomState((prev) => ({ ...prev, active: false }))}
                      onClick={handleNextImage}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 border border-rule text-ink flex items-center justify-center shadow-sm hover:border-orange hover:text-orange transition-colors font-bold text-base leading-none"
                    >
                      ›
                    </button>
                    <div className="absolute bottom-2.5 right-2.5 z-20 bg-ink/80 text-ivory font-mono text-[10px] tracking-widest px-2 py-0.5 pointer-events-none">
                      {galleryIdx + 1} / {activeGallery.length}
                    </div>
                  </>
                )}

                {/* Translucent Hover Lens Indicator */}
                {zoomState.active && (
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute w-28 h-24 -translate-x-1/2 -translate-y-1/2 border border-ink/30 bg-white/30 backdrop-blur-[1px] pointer-events-none shadow-sm z-10"
                    style={{
                      left: `${Math.max(14, Math.min(86, zoomState.x))}%`,
                      top: `${Math.max(15, Math.min(85, zoomState.y))}%`,
                    }}
                  />
                )}
              </div>

              {/* Floating Magnified Zoom Preview Pane (Desktop) */}
              {zoomState.active && (
                <div
                  data-testid="hover-zoom-pane"
                  aria-hidden="true"
                  className="hidden lg:block absolute left-[calc(100%+20px)] top-0 w-[340px] h-[300px] xl:w-[390px] xl:h-[340px] bg-white border border-rule shadow-2xl z-40 pointer-events-none overflow-hidden"
                  style={{
                    backgroundImage: `url("${activeImageSrc}")`,
                    backgroundSize: '235%',
                    backgroundPosition: `${zoomState.x}% ${zoomState.y}%`,
                    backgroundRepeat: 'no-repeat',
                  }}
                >
                  <div className="absolute bottom-2.5 left-2.5 bg-ink/85 text-ivory font-mono text-[10px] tracking-widest uppercase px-2.5 py-1">
                    2.4× Zoom · {activeVariant?.label}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-rule flex items-center justify-between font-mono text-[10px] tracking-widest uppercase text-muted">
            <span>Selected Finish: <strong className="text-ink">{activeVariant?.label}</strong></span>
            <span>Hover to Zoom · {item.trimSize}</span>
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
                          onClick={() => handleSelectVariant(idx)}
                          className={`flex items-center gap-3 px-4 py-3 border transition-all duration-200 text-left ${selected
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
                          className={`px-3.5 py-2 font-mono text-[11px] tracking-[0.08em] uppercase border transition-all duration-200 ${isTabActive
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
                          className={`p-3.5 border text-left transition-all duration-200 ${active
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
                          className={`p-3.5 border text-left transition-all duration-200 ${active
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

              {/* Fullscreen IMAGES Lightbox Modal (portaled to body so it sits above sticky header) */}
              {lightboxOpen && typeof document !== 'undefined' && createPortal(
                <div
                  data-testid="image-lightbox-modal"
                  role="dialog"
                  aria-modal="true"
                  aria-label={`${item.title} full image gallery`}
                  className="fixed inset-0 z-[999] bg-white flex flex-col"
                >
                  <div className="flex items-center justify-between px-6 py-4 border-b border-rule bg-ivory">
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-xs font-bold tracking-[0.16em] uppercase text-ink border-b-2 border-ink pb-0.5">
                        IMAGES
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-muted hidden sm:inline">
                        {item.weightBadge} · {activeVariant?.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      data-testid="close-lightbox-btn"
                      aria-label="Close image viewer"
                      onClick={() => setLightboxOpen(false)}
                      className="w-9 h-9 border border-rule bg-white text-ink hover:border-orange hover:text-orange flex items-center justify-center text-lg font-bold transition-colors"
                    >
                      ×
                    </button>
                  </div>

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto">
            <div className="lg:col-span-9 relative flex items-center justify-center p-6 sm:p-10 bg-ivory/40">
              {activeGallery.length > 1 && (
                <button
                  type="button"
                  data-testid="lightbox-prev-btn"
                  aria-label="Previous image in lightbox"
                  onClick={handlePrevImage}
                  className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white border border-rule text-ink hover:border-orange hover:text-orange shadow-md flex items-center justify-center text-2xl font-bold leading-none transition-colors"
                >
                  ‹
                </button>
              )}

              <img
                key={`lb-${activeImageSrc}`}
                src={activeImageSrc}
                alt={`${item.alt} — ${activeVariant?.label ?? ''}`}
                className="max-h-[76vh] w-auto max-w-full object-contain border border-rule bg-white shadow-sm"
              />

              {activeGallery.length > 1 && (
                <button
                  type="button"
                  data-testid="lightbox-next-btn"
                  aria-label="Next image in lightbox"
                  onClick={handleNextImage}
                  className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white border border-rule text-ink hover:border-orange hover:text-orange shadow-md flex items-center justify-center text-2xl font-bold leading-none transition-colors"
                >
                  ›
                </button>
              )}
            </div>

                    <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-rule p-6 space-y-6 bg-white">
                      <div>
                        <h3 className="text-lg font-black tracking-tight text-ink m-0">{item.title}</h3>
                        <p className="font-mono text-[11px] uppercase tracking-wider text-muted mt-1 mb-0">
                          Finish: {activeVariant?.label}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                          Gallery Views ({activeGallery.length})
                        </div>
                        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-2 gap-2.5">
                          {activeGallery.map((thumbSrc, tIdx) => {
                            const isActiveThumb = tIdx === galleryIdx;
                            return (
                              <button
                                key={`lb-thumb-${thumbSrc}-${tIdx}`}
                                type="button"
                                onClick={() => setGalleryIdx(tIdx)}
                                className={`aspect-[4/3] border p-1 bg-ivory overflow-hidden transition-all ${isActiveThumb
                                    ? 'border-blue ring-2 ring-blue/40'
                                    : 'border-rule hover:border-ink/50'
                                  }`}
                              >
                                <img src={thumbSrc} alt={`${item.title} view ${tIdx + 1}`} className="w-full h-full object-contain" />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-2 pt-4 border-t border-rule">
                        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                          Switch Finish Variant
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {item.variants.map((variant, idx) => {
                            const selected = idx === variantIdx;
                            return (
                              <button
                                key={`lb-var-${variant.label}`}
                                type="button"
                                onClick={() => handleSelectVariant(idx)}
                                className={`flex items-center gap-2 px-3 py-1.5 border text-xs font-bold transition-colors ${selected
                                    ? 'border-ink bg-ivory text-ink'
                                    : 'border-rule bg-white text-muted hover:text-ink'
                                  }`}
                              >
                                <span
                                  className="w-3.5 h-3.5 border border-black/15"
                                  style={{ backgroundColor: variant.swatchColor }}
                                  aria-hidden="true"
                                />
                                <span>{variant.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>,
                document.body
              )}
            </div>
            );
}
