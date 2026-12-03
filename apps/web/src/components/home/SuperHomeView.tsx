import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Coins,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from 'lucide-react';
import {
  EXPRESS_BUY_PRODUCTS,
  PROMO_BANNERS,
  SHOP_BY_CATEGORY_ITEMS,
  TRUST_MARQUEE_ITEMS,
  type ExpressBuyProduct,
} from '../../data/superCatalog';
import { getSavedDeliveryLocation, type SavedDeliveryLocation } from '../../lib/auth';
import { addToCart } from '../../lib/cart';

function ExpressBuyCard({
  product,
  deliveryLoc,
}: {
  product: ExpressBuyProduct;
  deliveryLoc: SavedDeliveryLocation | null;
}) {
  const [qty, setQty] = useState(product.quantities[0]);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const opt of product.options) {
      init[opt.label] = opt.choices[0];
    }
    return init;
  });
  const [addedToast, setAddedToast] = useState(false);

  const multiplier = qty / product.quantities[0];
  const estimatedPrice = Math.round(product.basePrice * Math.max(1, multiplier * 0.88));

  function handleBuyNow() {
    const optSummary = Object.entries(selectedOptions)
      .map(([k, v]) => `${k}: ${v}`)
      .join(' · ');

    addToCart({
      productId: product.id,
      title: product.title,
      serviceName: 'Express Buy',
      weightBadge: 'EXPRESS',
      image: product.image,
      finish: optSummary || 'Standard',
      quantityLabel: `${qty} units`,
      quantityNumber: qty,
      printing: selectedOptions[product.options[0]?.label] || 'Standard',
      spotUv: 'None',
      foil: 'None',
      cutting: 'Standard',
      designMode: 'upload',
      deliveryMode: 'delivery',
      artworkFileId: null,
      artworkFilename: null,
      artworkNotes: optSummary,
      shareLater: true,
      estimatedSubtotalInr: estimatedPrice,
    });
    setAddedToast(true);
    window.setTimeout(() => setAddedToast(false), 1800);
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 hover:border-sky-300 hover:shadow-lg transition-all p-4 flex flex-col justify-between">
      <div className="space-y-3">
        <div className="relative rounded-xl overflow-hidden bg-slate-100 aspect-[4/3]">
          <img
            src={product.image}
            alt={product.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute top-2.5 left-2.5">
            <select
              aria-label={`Quantity for ${product.title}`}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="px-2.5 py-1 rounded-full bg-sky-600 text-white text-[11px] font-bold shadow cursor-pointer focus:outline-none"
            >
              {product.quantities.map((q) => (
                <option key={q} value={q} className="text-slate-900 bg-white">
                  Qty: {q}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-extrabold text-slate-900 leading-snug line-clamp-1">
            {product.title}
          </h3>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
            {product.tagline}
          </p>
        </div>

        <div className="space-y-2 pt-1">
          {product.options.map((opt) => (
            <div key={opt.label}>
              <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-400 mb-0.5">
                {opt.label}
              </label>
              <select
                value={selectedOptions[opt.label]}
                onChange={(e) =>
                  setSelectedOptions((prev) => ({ ...prev, [opt.label]: e.target.value }))
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-sky-500"
              >
                {opt.choices.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 mt-4 border-t border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          {deliveryLoc ? (
            <span className="font-extrabold text-slate-900">
              ₹{estimatedPrice.toLocaleString('en-IN')}{' '}
              <span className="text-[10px] font-semibold text-emerald-600">
                · {deliveryLoc.etaDays || '2–3 days'}
              </span>
            </span>
          ) : (
            <span className="font-bold text-orange-600">Unavailable (Select pincode)</span>
          )}
        </div>

        <button
          type="button"
          onClick={handleBuyNow}
          className={`w-full py-2.5 px-4 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors ${
            addedToast
              ? 'bg-emerald-600 text-white'
              : 'bg-sky-600 hover:bg-sky-700 text-white'
          }`}
        >
          <span>{addedToast ? 'ADDED TO CART ✓' : 'BUY NOW'}</span>
          {!addedToast && <ArrowRight className="w-3.5 h-3.5" />}
        </button>

        <a
          href={product.href}
          className="block text-center text-[11px] font-semibold text-slate-500 hover:text-sky-600"
        >
          Customize More
        </a>
      </div>
    </div>
  );
}

export default function SuperHomeView() {
  const [deliveryLoc, setDeliveryLoc] = useState<SavedDeliveryLocation | null>(null);
  const [bannerOffset, setBannerOffset] = useState(0);
  const [showAllCategories, setShowAllCategories] = useState(false);

  useEffect(() => {
    setDeliveryLoc(getSavedDeliveryLocation());
    const sync = () => setDeliveryLoc(getSavedDeliveryLocation());
    window.addEventListener('shree:delivery-change', sync);
    return () => window.removeEventListener('shree:delivery-change', sync);
  }, []);

  const visibleCategories = showAllCategories
    ? SHOP_BY_CATEGORY_ITEMS
    : SHOP_BY_CATEGORY_ITEMS.slice(0, 10);

  return (
    <div className="bg-white text-slate-900 font-sans">
      {/* 1. Loyalty Promo Strip (SUPER COINS) */}
      <section className="bg-gradient-to-r from-[#2E1065] via-[#581C87] to-[#701A75] text-white">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-yellow-400 text-slate-950 font-black text-[11px] tracking-wide">
              <Coins className="w-3.5 h-3.5" />
              SHREE COINS
            </span>
            <span className="font-bold">Earn Super Coins on Every Order!</span>
            <span className="hidden md:inline text-purple-200 text-xs">
              Get 50 bonus coins on signup · Earn on PDF uploads &amp; redeem at checkout.
            </span>
          </div>
          <a
            href="/signup/"
            className="text-yellow-300 hover:text-yellow-200 font-bold text-xs underline underline-offset-4"
          >
            Claim 50 Free Coins →
          </a>
        </div>
      </section>

      {/* 2. Promotional Banner Carousel */}
      <section id="promotional-banner" className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-6 pb-8">
        <div className="relative">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PROMO_BANNERS.slice(bannerOffset, bannerOffset + 3).map((banner) => (
              <a
                key={banner.id}
                href={banner.href}
                className={`group rounded-2xl bg-gradient-to-br ${banner.gradient} text-white p-6 flex items-center justify-between gap-4 overflow-hidden shadow-md hover:shadow-xl transition-all min-h-[190px]`}
              >
                <div className="space-y-2 z-10 max-w-[60%]">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-extrabold tracking-wider">
                    {banner.badge}
                  </span>
                  <h2 className="text-lg sm:text-xl font-extrabold leading-tight">
                    {banner.title}
                  </h2>
                  <p className="text-xs text-white/85 leading-relaxed">{banner.subtitle}</p>
                  <div className="pt-1 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-white text-slate-900 text-xs font-extrabold">
                      {banner.priceTag}
                    </span>
                    <span className="text-xs font-bold group-hover:translate-x-1 transition-transform">
                      Order →
                    </span>
                  </div>
                </div>
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover shadow-lg border-2 border-white/25 shrink-0 group-hover:scale-105 transition-transform"
                />
              </a>
            ))}
          </div>

          <div className="flex items-center justify-center gap-3 mt-4">
            <button
              type="button"
              onClick={() => setBannerOffset((p) => Math.max(0, p - 1))}
              disabled={bannerOffset === 0}
              className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              aria-label="Previous banners"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex gap-1.5">
              {[0, 1].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setBannerOffset(idx)}
                  className={`h-2 rounded-full transition-all ${
                    bannerOffset === idx ? 'w-6 bg-sky-600' : 'w-2 bg-slate-300'
                  }`}
                  aria-label={`Banner slide ${idx + 1}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setBannerOffset((p) => Math.min(1, p + 1))}
              disabled={bannerOffset === 1}
              className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              aria-label="Next banners"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. Shop By Category */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 border-t border-slate-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl sm:text-[30px] font-extrabold tracking-tight text-slate-900">
              Shop By Category
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Explore our complete range of printing, packaging &amp; custom gifting.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllCategories((p) => !p)}
            className="px-4 py-2 rounded-full bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-extrabold transition-colors"
          >
            {showAllCategories ? 'Show less ↑' : 'View all ↓'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-5">
          {visibleCategories.map((cat) => (
            <a
              key={cat.id}
              href={cat.href}
              className="group flex flex-col items-center text-center gap-2.5 p-3 rounded-2xl hover:bg-slate-50 transition-colors"
            >
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-slate-200 group-hover:border-sky-500 shadow-sm transition-all">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  loading="lazy"
                />
                {cat.isNewArrival && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-pink-600 text-white text-[8px] font-black uppercase tracking-wider whitespace-nowrap shadow">
                    NEW ARRIVALS
                  </span>
                )}
              </div>
              <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-sky-700">
                {cat.title}
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* 4. Express Buy (INSTANT QUICK ORDER) */}
      <section className="bg-slate-50/80 border-t border-b border-slate-200/80 py-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-sky-600 mb-1">
                <Zap className="w-3.5 h-3.5" />
                <span>INSTANT QUICK ORDER</span>
              </div>
              <h2 className="text-2xl sm:text-[30px] font-extrabold tracking-tight text-slate-900">
                Express <span className="text-pink-600">Buy</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Configure quantity &amp; specs inline and checkout in seconds.
              </p>
            </div>

            {!deliveryLoc && (
              <div className="text-xs font-semibold text-orange-700 bg-orange-50 border border-orange-200 px-3.5 py-2 rounded-xl">
                Tip: Select your delivery pincode in the top bar to see live dispatch ETAs &amp; pricing.
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {EXPRESS_BUY_PRODUCTS.map((product) => (
              <ExpressBuyCard key={product.id} product={product} deliveryLoc={deliveryLoc} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Trust / Value Proposition Marquee */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TRUST_MARQUEE_ITEMS.map((item) => (
            <div
              key={item.title}
              className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-sm"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                {item.title.includes('Delivery') ? (
                  <Truck className="w-5 h-5" />
                ) : item.title.includes('Quality') ? (
                  <Sparkles className="w-5 h-5" />
                ) : (
                  <ShieldCheck className="w-5 h-5" />
                )}
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
