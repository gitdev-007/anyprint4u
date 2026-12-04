import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { VisitingCardSpecItem } from '../../data/services';
import { getAccessToken, getAuthState, loginWithRedirect } from '../../lib/auth';
import { uploadArtworkFile } from '../../lib/api';
import {
  addToCart,
  estimateConfiguredPriceInr,
  parseQuantityNumber,
} from '../../lib/cart';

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

type UploadedArtwork = {
  name: string;
  sizeBytes: number;
  previewUrl: string | null;
};

const ACCEPTED_ARTWORK_EXTS = ['.pdf', '.cdr', '.ai', '.eps', '.psd', '.png', '.jpg', '.jpeg', '.webp'];
const MAX_ARTWORK_BYTES = 25 * 1024 * 1024;

const formatFileSize = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const UploadIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

function ArtworkDropzone({
  id,
  label,
  hint,
  file,
  trimSize,
  safeArea,
  onSelectFile,
  onRemoveFile,
}: {
  id: string;
  label: string;
  hint: string;
  file: UploadedArtwork | null;
  trimSize: string;
  safeArea: string;
  onSelectFile: (file: File) => void;
  onRemoveFile: () => void;
}) {
  const [dragging, setDragging] = useState(false);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em] uppercase">
        <span className="font-bold text-ink">{label}</span>
        <span className="text-muted">{hint}</span>
      </div>

      {!file ? (
        <label
          htmlFor={id}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) onSelectFile(dropped);
          }}
          className={`flex flex-col items-center justify-center gap-1.5 border border-dashed p-4 text-center cursor-pointer transition-colors ${
            dragging ? 'border-orange bg-orange/5' : 'border-ink/35 bg-ivory/60 hover:border-ink hover:bg-ivory'
          }`}
        >
          <span className="text-orange">
            <UploadIcon />
          </span>
          <span className="text-xs font-bold text-ink">
            Drop print file here or <span className="underline text-orange">browse</span>
          </span>
          <span className="font-mono text-[10px] text-muted uppercase tracking-wider">
            PDF · CDR · AI · PSD · PNG · JPG (Max 25 MB)
          </span>
          <input
            id={id}
            data-testid={id}
            type="file"
            accept=".pdf,.cdr,.ai,.eps,.psd,.png,.jpg,.jpeg,.webp"
            className="sr-only"
            onChange={(e) => {
              const picked = e.target.files?.[0];
              if (picked) onSelectFile(picked);
              e.target.value = '';
            }}
          />
        </label>
      ) : (
        <div className="border border-ink bg-white p-3 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold text-ink truncate">{file.name}</div>
              <div className="font-mono text-[10px] text-muted uppercase tracking-wider">
                {formatFileSize(file.sizeBytes)} · {file.previewUrl ? 'Image Proof Loaded' : 'Vector / Print File Ready'}
              </div>
            </div>
            <button
              type="button"
              onClick={onRemoveFile}
              className="px-2.5 py-1 border border-rule font-mono text-[10px] uppercase tracking-wider text-ink hover:border-orange hover:text-orange transition-colors flex-shrink-0"
            >
              Remove
            </button>
          </div>

          {file.previewUrl && (
            <div className="space-y-1.5">
              <div className="relative aspect-[90/54] w-full max-w-[300px] bg-ivory border border-ink overflow-hidden">
                <img
                  src={file.previewUrl}
                  alt={`${label} safe area preview`}
                  className="w-full h-full object-cover"
                />
                {/* Trim & Safe Area Guide Overlay */}
                <div
                  aria-hidden="true"
                  className="absolute inset-[7%] border border-dashed border-orange pointer-events-none"
                >
                  <span className="absolute -top-0.5 left-1.5 bg-ink/85 text-ivory font-mono text-[8px] tracking-widest uppercase px-1.5 py-0.5">
                    Safe Area {safeArea}
                  </span>
                </div>
              </div>
              <div className="font-mono text-[9px] text-muted uppercase tracking-wider">
                Keep logos &amp; text inside the dashed orange safe zone · Trim {trimSize}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function VisitingCardDetailConfigurator({
  item,
  methodTitle,
  serviceName = 'Visiting cards',
  specLabels,
}: {
  item: VisitingCardSpecItem;
  methodTitle: string;
  serviceName?: string;
  specLabels?: {
    trim?: string;
    bleed?: string;
    safe?: string;
    printing?: string;
    spotUv?: string;
    foil?: string;
    cutting?: string;
  };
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
  const [frontFile, setFrontFile] = useState<UploadedArtwork | null>(null);
  const [backFile, setBackFile] = useState<UploadedArtwork | null>(null);
  const [maskFile, setMaskFile] = useState<UploadedArtwork | null>(null);
  const [logoFile, setLogoFile] = useState<UploadedArtwork | null>(null);
  const [shareLater, setShareLater] = useState(false);
  const [artworkNotes, setArtworkNotes] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedArtworkId, setUploadedArtworkId] = useState<string | null>(null);
  const [uploadedArtworkFilename, setUploadedArtworkFilename] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<'idle' | 'uploading' | 'saved' | 'guest' | 'error'>('idle');
  const [cloudMessage, setCloudMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const syncAuth = () => {
      getAuthState().then((state) => {
        if (!active) return;
        setIsAuthenticated(state.isAuthenticated);
        setAuthChecked(true);
      });
    };
    syncAuth();
    document.addEventListener('astro:page-load', syncAuth);
    return () => {
      active = false;
      document.removeEventListener('astro:page-load', syncAuth);
    };
  }, []);

  const needsBackSide = !/front only|single side/i.test(printing);
  const needsFinishMask =
    !/^(no |none|not applicable)/i.test(spotUv) || !/^(no |none|not applicable)/i.test(foil);

  const parseArtworkFile = (
    raw: File,
    setter: React.Dispatch<React.SetStateAction<UploadedArtwork | null>>
  ) => {
    setUploadError(null);
    if (!isAuthenticated) {
      setCloudStatus('guest');
      setUploadError('Please sign in to upload custom print documents.');
      return;
    }
    const lower = raw.name.toLowerCase();
    const validExt = ACCEPTED_ARTWORK_EXTS.some((ext) => lower.endsWith(ext));
    if (!validExt) {
      setUploadError('Unsupported file type. Please upload PDF, CDR, AI, EPS, PSD, PNG, or JPG.');
      return;
    }
    if (raw.size > MAX_ARTWORK_BYTES) {
      setUploadError(`"${raw.name}" exceeds the 25 MB limit. Please compress or share via WhatsApp/Email.`);
      return;
    }
    const isPreviewableImage = /\.(png|jpe?g|webp)$/i.test(lower);
    const previewUrl = isPreviewableImage ? URL.createObjectURL(raw) : null;
    setter((prev) => {
      if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
      return { name: raw.name, sizeBytes: raw.size, previewUrl };
    });

    void (async () => {
      setCloudStatus('uploading');
      setCloudMessage('Saving artwork to your Neon cloud storage…');
      try {
        const token = await getAccessToken();
        if (!token) {
          setCloudStatus('guest');
          setCloudMessage(null);
          return;
        }
        const stored = await uploadArtworkFile(token, raw, {
          productId: item.id,
          specSummary: {
            serviceName,
            title: item.title,
            quantity,
            printing,
            trimSize: item.trimSize,
            bleedSize: item.bleedSize,
          },
        });
        setUploadedArtworkId(stored.id);
        setUploadedArtworkFilename(stored.originalFilename);
        setCloudStatus('saved');
        setCloudMessage(`Saved "${stored.originalFilename}" to your Account`);
      } catch (err) {
        setCloudStatus('error');
        setCloudMessage(
          err instanceof Error
            ? err.message
            : 'Preview ready locally — cloud backup unavailable right now.',
        );
      }
    })();
  };

  const clearArtworkFile = (setter: React.Dispatch<React.SetStateAction<UploadedArtwork | null>>) => {
    setter((prev) => {
      if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
  };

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
    `Design: ${designMode === 'upload' || designMode === 'preflight'
      ? shareLater
        ? `${designMode === 'preflight' ? 'Artwork Check' : 'Upload Design'} — Share later via WhatsApp / Email`
        : `${designMode === 'preflight' ? 'Artwork Check' : 'Print-ready upload'} (${[
            frontFile ? `Front: ${frontFile.name}` : 'Front: pending',
            needsBackSide ? (backFile ? `Back: ${backFile.name}` : 'Back: pending') : null,
            needsFinishMask && maskFile ? `Mask: ${maskFile.name}` : null,
          ]
            .filter(Boolean)
            .join(', ')})`
      : logoFile
        ? `Designed by Shree studio (Logo/Ref: ${logoFile.name})`
        : 'Designed by Shree studio'
    }`,
    artworkNotes.trim() ? `Notes: ${artworkNotes.trim()}` : null,
    `Delivery: ${deliveryMode === 'delivery' ? 'Doorstep / Courier Delivery' : 'Self Pickup (Jaipur Studio)'}`,
  ]
    .filter(Boolean)
    .join(' | ');

  const contactHref = `/contact/?service=${encodeURIComponent(serviceName)}&grade=${encodeURIComponent(summarySpec)}${uploadedArtworkId ? `&artworkId=${encodeURIComponent(uploadedArtworkId)}` : ''}`;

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
        <div className="bg-slate-50 text-slate-900 rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-600">
            <Crosshair size={14} />
            <span>Artwork &amp; Cut Guidelines</span>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="bg-white rounded-xl border border-slate-200 p-3">
              <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">Trim Size</div>
              <div className="text-xs font-extrabold text-slate-900">{item.trimSize}</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-3">
              <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">With Bleed</div>
              <div className="text-xs font-extrabold text-slate-900">{item.bleedSize}</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-3">
              <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">Safe Area</div>
              <div className="text-xs font-extrabold text-pink-600">{item.safeArea}</div>
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed mb-0">
            Pricing &amp; turnaround for Jaipur or outstation dispatch are finalized cleanly when you send this configured brief.
          </p>
        </div>
      </div>

      {/* Right Column: Interactive Finish Selector, Info Tabs, Dropdown Options, Design & Delivery Modes */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 lg:p-10 space-y-8">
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
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-200 text-left ${selected
                    ? 'border-sky-600 bg-sky-50/70 ring-1 ring-sky-600'
                    : 'border-slate-200 bg-white hover:border-sky-300'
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
            <label htmlFor="vc-print">{specLabels?.printing ?? 'Printing'} *</label>
            <select id="vc-print" value={printing} onChange={(e) => setPrinting(e.target.value)}>
              {item.printingOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="vc-uv">{specLabels?.spotUv ?? 'Spot UV'} *</label>
            <select id="vc-uv" value={spotUv} onChange={(e) => setSpotUv(e.target.value)}>
              {item.spotUvOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="vc-foil">{specLabels?.foil ?? 'Foil'} *</label>
            <select id="vc-foil" value={foil} onChange={(e) => setFoil(e.target.value)}>
              {item.foilOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field sm:col-span-2">
            <label htmlFor="vc-cutting">{specLabels?.cutting ?? 'Cutting'} *</label>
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
                  className={`p-3.5 rounded-xl border text-left transition-all duration-200 ${active
                    ? 'border-sky-600 bg-sky-600 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-sky-300'
                    }`}
                >
                  <div className={`text-xs font-extrabold ${active ? 'text-white' : 'text-slate-900'}`}>
                    {title}
                  </div>
                  <div className={`text-[11px] mt-1 leading-snug ${active ? 'text-sky-100' : 'text-slate-500'}`}>
                    {desc}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Design Upload / Artwork Check / Studio Brief Panel */}
          {(designMode === 'upload' || designMode === 'preflight') && (
            <div data-testid="upload-design-panel" className="border border-rule bg-ivory/40 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-orange font-bold">
                  {designMode === 'preflight'
                    ? '[ Upload Draft for Artwork Check ]'
                    : '[ Print-Ready Artwork Upload ]'}
                </span>
                <span className="font-mono text-[10px] text-muted uppercase tracking-wider">
                  300 DPI · CMYK · Bleed {item.bleedSize}
                </span>
              </div>

              {designMode === 'preflight' && (
                <div className="bg-white border border-rule p-3 space-y-1.5">
                  <div className="font-mono text-[10px] tracking-[0.12em] uppercase font-bold text-ink">
                    What Shree Studio Will Check &amp; Fix:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-[#4f4d47]">
                    <span>✓ Sharpness &amp; 300 DPI resolution</span>
                    <span>✓ {item.bleedSize} bleed &amp; cut margins</span>
                    <span>✓ Safe Area ({item.safeArea}) alignment</span>
                    <span>✓ RGB → CMYK color &amp; font curves</span>
                  </div>
                </div>
              )}

              {uploadError && (
                <div role="alert" className="border border-orange bg-orange/10 px-3 py-2 text-xs font-semibold text-ink">
                  {uploadError}
                </div>
              )}

              {cloudStatus === 'uploading' && (
                <div className="border border-rule bg-white px-3 py-2 text-xs font-mono text-muted">
                  {cloudMessage}
                </div>
              )}
              {cloudStatus === 'saved' && cloudMessage && (
                <div className="border border-emerald-600/40 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                  ✓ {cloudMessage}
                </div>
              )}
              {cloudStatus === 'guest' && (
                <div className="border border-rule bg-white px-3 py-2 text-xs text-muted flex flex-wrap items-center justify-between gap-2">
                  <span>Preview ready locally. Sign in to save this file directly to your account.</span>
                  <button
                    type="button"
                    onClick={() => loginWithRedirect({ returnTo: window.location.pathname })}
                    className="font-mono text-[10px] uppercase tracking-wider font-bold text-orange hover:underline cursor-pointer bg-transparent border-0 p-0"
                  >
                    Sign In →
                  </button>
                </div>
              )}
              {cloudStatus === 'error' && cloudMessage && (
                <div className="border border-amber-400/50 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  {cloudMessage}
                </div>
              )}

              {!shareLater && (
                isAuthenticated ? (
                  <div className="space-y-4">
                    <div className={`grid grid-cols-1 ${needsBackSide ? 'sm:grid-cols-2' : ''} gap-4`}>
                      <ArtworkDropzone
                        id="vc-upload-front"
                        label="Front Design *"
                        hint={`Trim ${item.trimSize}`}
                        file={frontFile}
                        trimSize={item.trimSize}
                        safeArea={item.safeArea}
                        onSelectFile={(f) => parseArtworkFile(f, setFrontFile)}
                        onRemoveFile={() => clearArtworkFile(setFrontFile)}
                      />

                      {needsBackSide && (
                        <ArtworkDropzone
                          id="vc-upload-back"
                          label="Back Design *"
                          hint={`Trim ${item.trimSize}`}
                          file={backFile}
                          trimSize={item.trimSize}
                          safeArea={item.safeArea}
                          onSelectFile={(f) => parseArtworkFile(f, setBackFile)}
                          onRemoveFile={() => clearArtworkFile(setBackFile)}
                        />
                      )}
                    </div>

                    {needsFinishMask && (
                      <ArtworkDropzone
                        id="vc-upload-mask"
                        label="Spot UV / Foil Mask File (Optional)"
                        hint="Black vector layer"
                        file={maskFile}
                        trimSize={item.trimSize}
                        safeArea={item.safeArea}
                        onSelectFile={(f) => parseArtworkFile(f, setMaskFile)}
                        onRemoveFile={() => clearArtworkFile(setMaskFile)}
                      />
                    )}
                  </div>
                ) : (
                  <div
                    data-testid="upload-signin-gate"
                    className="border border-orange/40 bg-white p-4 sm:p-5 space-y-3"
                  >
                    <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-orange font-bold">
                      [ SIGN IN REQUIRED TO UPLOAD DOCUMENT ]
                    </div>
                    <p className="text-xs text-[#4f4d47] leading-relaxed m-0">
                      {authChecked
                        ? 'Document uploads are linked to your verified Shree studio account. Sign in to upload your print-ready PDF, CDR, AI, or image file — or tick "Share later" below to add to cart and place your order as a guest.'
                        : 'Checking sign-in status…'}
                    </p>
                    <button
                      type="button"
                      data-testid="upload-signin-btn"
                      onClick={() => loginWithRedirect({ returnTo: window.location.pathname })}
                      className="pill-btn pill-btn--dark cursor-pointer"
                    >
                      <span>Sign In to Upload Document →</span>
                    </button>
                  </div>
                )
              )}

              <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  data-testid="share-later-checkbox"
                  checked={shareLater}
                  onChange={(e) => setShareLater(e.target.checked)}
                  className="w-4 h-4 accent-[#FF5A36]"
                />
                <span className="text-xs font-semibold text-ink">
                  I&apos;ll share the print file later via WhatsApp / Email
                </span>
              </label>

              <div className="form-field">
                <label htmlFor="vc-artwork-notes">Artwork &amp; Finishing Notes (Optional)</label>
                <input
                  id="vc-artwork-notes"
                  type="text"
                  value={artworkNotes}
                  onChange={(e) => setArtworkNotes(e.target.value)}
                  placeholder="e.g., Apply gold foil only on logo, keep rounded corners"
                />
              </div>
            </div>
          )}

          {designMode === 'designer' && (
            <div data-testid="designer-brief-panel" className="border border-rule bg-ivory/40 p-4 sm:p-5 space-y-4">
              <div className="text-xs text-[#4f4d47] leading-relaxed">
                Share your logo, name, designation, contact details and brand colors — our Jaipur studio team will prepare a press-ready layout and send a digital proof before printing.
              </div>
              {isAuthenticated ? (
                <ArtworkDropzone
                  id="vc-upload-logo"
                  label="Brand Logo / Reference Image (Optional)"
                  hint="PNG · SVG · PDF · AI"
                  file={logoFile}
                  trimSize={item.trimSize}
                  safeArea={item.safeArea}
                  onSelectFile={(f) => parseArtworkFile(f, setLogoFile)}
                  onRemoveFile={() => clearArtworkFile(setLogoFile)}
                />
              ) : (
                <div className="border border-rule bg-white p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#4f4d47]">
                    Sign in to attach a brand logo or reference file now, or share it after placing your order.
                  </span>
                  <button
                    type="button"
                    onClick={() => loginWithRedirect({ returnTo: window.location.pathname })}
                    className="font-mono text-[10px] uppercase tracking-wider font-bold text-orange hover:underline cursor-pointer bg-transparent border-0 p-0"
                  >
                    Sign In →
                  </button>
                </div>
              )}
              <div className="form-field">
                <label htmlFor="vc-artwork-notes">Design Brief Notes (Optional)</label>
                <input
                  id="vc-artwork-notes"
                  type="text"
                  value={artworkNotes}
                  onChange={(e) => setArtworkNotes(e.target.value)}
                  placeholder="e.g., Minimal black & gold layout with QR code on back"
                />
              </div>
            </div>
          )}
        </div>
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
                  className={`p-3.5 rounded-xl border text-left transition-all duration-200 ${active
                    ? 'border-sky-600 bg-sky-600 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-sky-300'
                    }`}
                >
                  <div className={`text-xs font-extrabold ${active ? 'text-white' : 'text-slate-900'}`}>
                    {title}
                  </div>
                  <div className={`text-[11px] mt-1 leading-snug ${active ? 'text-sky-100' : 'text-slate-500'}`}>
                    {desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Configuration Strip + Pricing + Add to Cart & Place Order */}
        <div className="pt-4 border-t border-rule space-y-4">
          {(() => {
            const estimatedSubtotal = estimateConfiguredPriceInr({
              serviceName,
              weightBadge: item.weightBadge,
              quantityLabel: quantity,
              printing,
              spotUv,
              foil,
              cutting,
              designMode,
            });
            const estimatedGst = Math.round(estimatedSubtotal * 0.18);
            const estimatedTotal = estimatedSubtotal + estimatedGst;

            const pushConfiguredItemToCart = () => {
              addToCart({
                productId: item.id,
                title: item.title,
                serviceName,
                weightBadge: item.weightBadge,
                image: activeImageSrc,
                finish: activeVariant?.label ?? 'Standard',
                quantityLabel: quantity,
                quantityNumber: parseQuantityNumber(quantity),
                printing,
                spotUv,
                foil,
                cutting,
                designMode,
                deliveryMode,
                artworkFileId: isAuthenticated ? uploadedArtworkId : null,
                artworkFilename: isAuthenticated ? uploadedArtworkFilename : null,
                artworkNotes: artworkNotes.trim(),
                shareLater,
                estimatedSubtotalInr: estimatedSubtotal,
              });
            };

            return (
              <>
                <div className="border border-ink bg-ivory p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-orange font-bold">
                      [ ESTIMATED PRINT TOTAL ]
                    </div>
                    <div className="text-2xl font-black text-ink tracking-tight mt-0.5">
                      ₹{estimatedTotal.toLocaleString('en-IN')}
                      <span className="text-xs font-mono font-normal text-muted ml-2">
                        (₹{estimatedSubtotal.toLocaleString('en-IN')} + ₹{estimatedGst.toLocaleString('en-IN')} GST)
                      </span>
                    </div>
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-muted text-right">
                    <div>{quantity}</div>
                    <div>{activeVariant?.label ?? 'Standard'}</div>
                  </div>
                </div>

                <div
                  data-testid="brief-spec-grid"
                  className="bg-ivory/70 border border-rule p-3.5 sm:p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-orange font-bold">
                      [ YOUR PRINT BRIEF ]
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                      {item.weightBadge}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      ['Finish', activeVariant?.label ?? 'Standard'],
                      ['Quantity', quantity],
                      ['Printing', printing],
                      ['Spot UV', spotUv],
                      ['Foil', foil],
                      ['Cutting', cutting],
                      [
                        'Design',
                        designMode === 'designer'
                          ? 'Hire Shree Designer'
                          : shareLater
                            ? 'Share Later'
                            : uploadedArtworkFilename ?? 'Print-Ready Upload',
                      ],
                      [
                        'Delivery',
                        deliveryMode === 'delivery' ? 'Doorstep Delivery' : 'Self Pickup',
                      ],
                    ].map(([label, val]) => (
                      <div key={label} className="bg-white border border-rule px-2.5 py-2">
                        <div className="font-mono text-[9px] uppercase tracking-wider text-muted">
                          {label}
                        </div>
                        <div className="text-[11px] font-bold text-ink truncate" title={val}>
                          {val}
                        </div>
                      </div>
                    ))}
                  </div>
                  {artworkNotes.trim() && (
                    <div className="bg-white border border-rule px-2.5 py-2">
                      <span className="font-mono text-[9px] uppercase tracking-wider text-muted mr-1.5">
                        Notes:
                      </span>
                      <span className="text-[11px] font-semibold text-ink">
                        {artworkNotes.trim()}
                      </span>
                    </div>
                  )}
                </div>

                {addedToCart && (
                  <div
                    data-testid="added-to-cart-banner"
                    className="border border-emerald-600/40 bg-emerald-50 p-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <span className="text-xs font-semibold text-emerald-900">
                      ✓ Added "{item.title}" to your cart!
                    </span>
                    <a
                      href="/cart/"
                      className="font-mono text-[11px] uppercase tracking-wider font-bold text-orange hover:underline"
                    >
                      View Cart &amp; Checkout →
                    </a>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    data-testid="add-to-cart-btn"
                    onClick={() => {
                      pushConfiguredItemToCart();
                      setAddedToCart(true);
                    }}
                    className="w-full pill-btn pill-btn--dark cursor-pointer justify-center"
                  >
                    <span>+ Add to Cart</span>
                  </button>

                  <button
                    type="button"
                    data-testid="place-order-now-btn"
                    onClick={() => {
                      pushConfiguredItemToCart();
                      window.location.href = '/cart/';
                    }}
                    className="w-full pill-btn pill-btn--orange cursor-pointer justify-center"
                  >
                    <span className="pill-btn__icon">
                      <Crosshair size={13} />
                    </span>
                    <span>Place Order Now</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>

                <div className="text-center">
                  <a
                    href={contactHref}
                    className="font-mono text-[10px] uppercase tracking-widest text-muted hover:text-orange transition-colors"
                  >
                    Or request a custom bulk studio quote →
                  </a>
                </div>
              </>
            );
          })()}
        </div>
      </div>

      {/* Fullscreen IMAGES Lightbox Modal (portaled to body so it sits above sticky header) */}
      {lightboxOpen && typeof document !== 'undefined' && createPortal(
        <div
          data-testid="image-lightbox-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`${item.title} full image gallery`}
          className="fixed inset-0 bg-white flex flex-col"
          style={{ zIndex: 2147483647 }}
        >
          <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-rule bg-ivory">
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                data-testid="close-lightbox-btn"
                aria-label="Close and minimize image viewer"
                title="Minimize / Close (Esc)"
                onClick={() => setLightboxOpen(false)}
                className="w-9 h-9 border border-ink bg-white text-ink hover:bg-orange hover:border-orange hover:text-white flex items-center justify-center text-lg font-bold transition-colors"
              >
                ×
              </button>
              <span className="font-mono text-xs font-bold tracking-[0.16em] uppercase text-ink border-b-2 border-ink pb-0.5">
                IMAGES
              </span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted hidden sm:inline">
                {item.weightBadge} · {activeVariant?.label}
              </span>
            </div>
            <span className="font-mono text-[10px] tracking-widest uppercase text-muted">
              {galleryIdx + 1} / {activeGallery.length}
            </span>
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
