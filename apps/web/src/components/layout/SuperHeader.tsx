import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  CreditCard,
  FileText,
  Gift,
  Grid,
  HelpCircle,
  Lamp,
  Layers,
  MapPin,
  Megaphone,
  Package,
  Printer,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { SUPER_CATEGORIES, type SuperCategory } from '../../data/superCatalog';
import {
  getSavedDeliveryLocation,
  setSavedDeliveryLocation,
  type SavedDeliveryLocation,
} from '../../lib/auth';
import { lookupPincode } from '../../lib/authApi';
import { getCartCount } from '../../lib/cart';
import AuthNavButton from '../auth/AuthNavButton';

function CategoryIcon({ name, className }: { name: SuperCategory['iconName']; className?: string }) {
  const cls = className || 'w-4 h-4';
  switch (name) {
    case 'gift':
      return <Gift className={cls} />;
    case 'printer':
      return <Printer className={cls} />;
    case 'credit-card':
      return <CreditCard className={cls} />;
    case 'file-text':
      return <FileText className={cls} />;
    case 'megaphone':
      return <Megaphone className={cls} />;
    case 'package':
      return <Package className={cls} />;
    case 'lamp':
      return <Lamp className={cls} />;
    case 'layers':
      return <Layers className={cls} />;
    default:
      return <Grid className={cls} />;
  }
}

export default function SuperHeader() {
  const [megaOpen, setMegaOpen] = useState(false);
  const [activeCatId, setActiveCatId] = useState<string>(SUPER_CATEGORIES[0].id);
  const [helpOpen, setHelpOpen] = useState(false);

  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  // Delivery address modal
  const [deliveryLoc, setDeliveryLoc] = useState<SavedDeliveryLocation | null>(null);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [pincodeInput, setPincodeInput] = useState('');
  const [pincodeError, setPincodeError] = useState<string | null>(null);
  const [pincodeBusy, setPincodeBusy] = useState(false);

  // Cart count
  const [cartCount, setCartCount] = useState(0);

  const megaTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    setDeliveryLoc(getSavedDeliveryLocation());
    setCartCount(getCartCount());

    const onDeliveryChange = () => setDeliveryLoc(getSavedDeliveryLocation());
    const onCartChange = () => setCartCount(getCartCount());
    window.addEventListener('shree:delivery-change', onDeliveryChange);
    window.addEventListener('shree:cart-change', onCartChange);
    window.addEventListener('shree:cart-updated', onCartChange);
    window.addEventListener('storage', onCartChange);
    return () => {
      window.removeEventListener('shree:delivery-change', onDeliveryChange);
      window.removeEventListener('shree:cart-change', onCartChange);
      window.removeEventListener('shree:cart-updated', onCartChange);
      window.removeEventListener('storage', onCartChange);
    };
  }, []);

  const activeCategory = useMemo(
    () => SUPER_CATEGORIES.find((c) => c.id === activeCatId) ?? SUPER_CATEGORIES[0],
    [activeCatId],
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matches: Array<{ title: string; subtitle: string; href: string; price?: number }> = [];
    for (const cat of SUPER_CATEGORIES) {
      if (cat.label.toLowerCase().includes(q)) {
        matches.push({ title: cat.label, subtitle: 'Category', href: cat.href });
      }
      for (const col of cat.collections) {
        for (const item of col.items) {
          if (item.title.toLowerCase().includes(q)) {
            matches.push({
              title: item.title,
              subtitle: `${cat.shortLabel} · ${col.title}`,
              href: item.href,
              price: item.priceFrom,
            });
          }
        }
      }
    }
    return matches.slice(0, 8);
  }, [searchQuery]);

  async function handleSavePincode(e: React.FormEvent) {
    e.preventDefault();
    setPincodeError(null);
    const clean = pincodeInput.replace(/\D/g, '').slice(0, 6);
    if (clean.length !== 6) {
      setPincodeError('Enter a valid 6-digit Indian pincode.');
      return;
    }
    setPincodeBusy(true);
    try {
      const info = await lookupPincode(clean);
      setSavedDeliveryLocation({
        pincode: info.pincode,
        city: info.city,
        state: info.state,
        etaDays: info.etaDays,
      });
      setAddressModalOpen(false);
    } catch {
      // Fallback if API is offline
      setSavedDeliveryLocation({
        pincode: clean,
        city: clean.startsWith('302') ? 'Jaipur' : 'India',
        state: clean.startsWith('302') ? 'Rajasthan' : 'India',
        etaDays: '2–3 business days',
      });
      setAddressModalOpen(false);
    } finally {
      setPincodeBusy(false);
    }
  }

  function openMega() {
    if (megaTimeoutRef.current) window.clearTimeout(megaTimeoutRef.current);
    setMegaOpen(true);
  }

  function closeMegaDelayed() {
    if (megaTimeoutRef.current) window.clearTimeout(megaTimeoutRef.current);
    megaTimeoutRef.current = window.setTimeout(() => setMegaOpen(false), 140);
  }

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm font-sans">
      {/* Tier 1: Top Utility Bar */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Logo + Delivery Selector */}
        <div className="flex items-center gap-4 lg:gap-6 shrink-0">
          <a href="/" className="flex flex-col leading-none group">
            <div className="text-xl sm:text-2xl font-black tracking-tight">
              <span className="text-sky-500">SHREE</span>
              <span className="text-pink-600">91</span>
            </div>
            <span className="hidden sm:block text-[10px] font-medium text-slate-500 mt-0.5">
              Jaipur&apos;s Affordable Printing &amp; Gifting
            </span>
          </a>

          <button
            type="button"
            onClick={() => {
              setPincodeInput(deliveryLoc?.pincode ?? '');
              setPincodeError(null);
              setAddressModalOpen(true);
            }}
            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-sky-400 bg-slate-50/70 text-left transition-colors"
          >
            <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
            <div className="leading-tight">
              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                DELIVER TO:
              </div>
              <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                <span>
                  {deliveryLoc ? `${deliveryLoc.city} ${deliveryLoc.pincode}` : 'Select address'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </div>
            </div>
          </button>
        </div>

        {/* Center: Global Search Bar */}
        <div className="flex-1 max-w-xl relative hidden sm:block">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, categories & more..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-100/90 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
            />
          </div>

          {searchFocused && searchResults.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50">
              {searchResults.map((item, idx) => (
                <a
                  key={`${item.href}-${idx}`}
                  href={item.href}
                  className="flex items-center justify-between px-4 py-2.5 hover:bg-slate-50 transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{item.title}</div>
                    <div className="text-xs text-slate-500">{item.subtitle}</div>
                  </div>
                  {item.price !== undefined && (
                    <span className="text-xs font-bold text-orange-600">
                      From ₹{item.price}
                    </span>
                  )}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Right: Reviews, Help, Login, Cart */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <a
            href="/work/"
            className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-sky-600 px-2 py-1.5"
          >
            <Star className="w-3.5 h-3.5 text-amber-500" />
            <span>Reviews</span>
          </a>

          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setHelpOpen((p) => !p)}
              onBlur={() => setTimeout(() => setHelpOpen(false), 180)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-sky-600 px-2 py-1.5"
            >
              <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
              <span>Help</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            {helpOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs">
                <a href="/contact/" className="block px-4 py-2 text-slate-700 hover:bg-slate-50 font-medium">
                  Talk to Print Expert
                </a>
                <a href="/studio/" className="block px-4 py-2 text-slate-700 hover:bg-slate-50 font-medium">
                  Artwork &amp; File Guidelines
                </a>
                <a href="/account/" className="block px-4 py-2 text-slate-700 hover:bg-slate-50 font-medium">
                  Track My Order
                </a>
              </div>
            )}
          </div>

          <AuthNavButton />

          <a
            href="/contact/"
            className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold text-xs transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="px-1.5 py-0.5 rounded-full bg-sky-600 text-white text-[10px] font-black leading-none">
              {cartCount}
            </span>
          </a>
        </div>
      </div>

      {/* Tier 2: Horizontal Category Navigation Bar */}
      <div
        className="border-t border-slate-100 bg-white relative"
        onMouseLeave={closeMegaDelayed}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-2">
            {/* Mega-Menu Trigger: Categories */}
            <button
              type="button"
              onMouseEnter={openMega}
              onClick={() => setMegaOpen((p) => !p)}
              className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl hover:bg-slate-100 shrink-0 transition-colors group"
            >
              <span className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                <Grid className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-bold text-slate-900 whitespace-nowrap flex items-center gap-0.5">
                Categories
                <ChevronDown className="w-3 h-3 text-slate-500" />
              </span>
            </button>

            <div className="h-8 w-px bg-slate-200 mx-1 shrink-0" />

            {SUPER_CATEGORIES.map((cat) => (
              <a
                key={cat.id}
                href={cat.href}
                onMouseEnter={() => {
                  setActiveCatId(cat.id);
                  openMega();
                }}
                className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl hover:bg-sky-50/70 shrink-0 transition-colors group"
              >
                <span className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-sky-100 text-slate-700 group-hover:text-sky-600 flex items-center justify-center transition-colors">
                  <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-semibold text-slate-700 group-hover:text-sky-700 whitespace-nowrap">
                  {cat.shortLabel}
                </span>
              </a>
            ))}

            <a
              href="/services/"
              className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl hover:bg-sky-50/70 shrink-0 transition-colors group"
            >
              <span className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-sky-100 text-slate-700 group-hover:text-sky-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-semibold text-slate-700 group-hover:text-sky-700 whitespace-nowrap">
                All Services
              </span>
            </a>

            <a
              href="/account/"
              className="ml-auto flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-blue-50 shrink-0 transition-colors"
            >
              <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-bold text-blue-700 whitespace-nowrap">
                Track Order
              </span>
            </a>
          </nav>
        </div>

        {/* Full-Width Mega-Menu Panel */}
        {megaOpen && (
          <div
            onMouseEnter={openMega}
            onMouseLeave={closeMegaDelayed}
            className="hidden lg:block absolute left-0 right-0 top-full bg-white border-t border-b border-slate-200 shadow-2xl z-50"
          >
            <div className="max-w-[1400px] mx-auto grid grid-cols-12">
              {/* Left Sidebar: ALL CATEGORIES */}
              <div className="col-span-3 bg-slate-50 border-r border-slate-200 p-4 space-y-1 max-h-[440px] overflow-y-auto">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-3 pb-2">
                  ALL CATEGORIES
                </div>
                {SUPER_CATEGORIES.map((cat) => {
                  const isActive = cat.id === activeCategory.id;
                  return (
                    <a
                      key={cat.id}
                      href={cat.href}
                      onMouseEnter={() => setActiveCatId(cat.id)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-colors ${
                        isActive
                          ? 'bg-white text-sky-700 font-bold shadow-sm border border-slate-200/80'
                          : 'text-slate-700 hover:bg-white/70 font-medium'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <CategoryIcon name={cat.iconName} className="w-4 h-4 shrink-0" />
                        <span className="truncate">{cat.label}</span>
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0 ml-2">
                        {cat.collectionsCount} collections
                      </span>
                    </a>
                  );
                })}
              </div>

              {/* Center: Collections & Products */}
              <div className="col-span-6 p-6 max-h-[440px] overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-extrabold text-slate-900">
                    {activeCategory.label}
                  </h3>
                  <a
                    href={activeCategory.href}
                    className="text-xs font-bold text-sky-600 hover:underline"
                  >
                    Explore all →
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {activeCategory.collections.map((col) => (
                    <div key={col.id} className="space-y-2.5">
                      <a
                        href={col.href}
                        className="flex items-center gap-2.5 pb-2 border-b border-slate-100 group"
                      >
                        <img
                          src={col.headerImage}
                          alt={col.title}
                          className="w-9 h-9 rounded-lg object-cover border border-slate-200"
                        />
                        <div>
                          <div className="text-xs font-extrabold text-slate-900 group-hover:text-sky-600">
                            {col.title}
                          </div>
                          <div className="text-[10px] text-slate-400">{col.itemCount} items</div>
                        </div>
                      </a>

                      <div className="space-y-1.5">
                        {col.items.map((item) => (
                          <a
                            key={item.id}
                            href={item.href}
                            className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                          >
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-8 h-8 rounded object-cover border border-slate-100 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold text-slate-800 truncate">
                                {item.title}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-bold text-orange-600">
                                  From ₹{item.priceFrom}
                                </span>
                                {item.bestSeller && (
                                  <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                                    Best Seller
                                  </span>
                                )}
                              </div>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Promotional Card */}
              <div className="col-span-3 p-5 border-l border-slate-100 flex flex-col justify-between bg-gradient-to-b from-slate-50 to-white">
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
                  <img
                    src={activeCategory.promoCard.image}
                    alt={activeCategory.promoCard.title}
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-4 space-y-2">
                    <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-pink-100 text-pink-700">
                      {activeCategory.promoCard.badge}
                    </span>
                    <div className="text-sm font-extrabold text-slate-900">
                      {activeCategory.promoCard.title}
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {activeCategory.promoCard.subtitle}
                    </p>
                    <a
                      href={activeCategory.promoCard.href}
                      className="inline-flex items-center gap-1 mt-2 px-4 py-1.5 rounded-full bg-slate-900 hover:bg-sky-600 text-white text-xs font-bold transition-colors"
                    >
                      order now →
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Mega-Menu Trust Bar */}
            <div className="bg-slate-50 border-t border-slate-200">
              <div className="max-w-[1400px] mx-auto px-6 py-3 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex flex-wrap items-center gap-6 text-slate-600 font-semibold">
                  <span>✓ Free delivery ₹499+</span>
                  <span>✓ 2–3 day pan-India delivery</span>
                  <span>✓ 100% Quality Assurance</span>
                </div>
                <div className="flex items-center gap-4">
                  <a href="/contact/" className="text-slate-600 hover:text-sky-600 font-semibold">
                    Need help choosing? <span className="underline">Talk to an expert</span>
                  </a>
                  <a
                    href="/services/"
                    className="px-4 py-1.5 rounded-full bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors"
                  >
                    View all products ↗
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delivery Address / Pincode Modal */}
      {addressModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 relative space-y-4">
            <button
              type="button"
              onClick={() => setAddressModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
              aria-label="Close delivery location modal"
            >
              <X className="w-5 h-5" />
            </button>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Select Delivery Pincode</h3>
              <p className="text-xs text-slate-500 mt-1">
                Check express dispatch availability and delivery ETA for your area.
              </p>
            </div>
            {pincodeError && (
              <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-medium">
                {pincodeError}
              </div>
            )}
            <form onSubmit={handleSavePincode} className="space-y-3">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincodeInput}
                onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit pincode (e.g. 302001)"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                required
              />
              <button
                type="submit"
                disabled={pincodeBusy}
                className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm transition-colors"
              >
                {pincodeBusy ? 'Checking...' : 'Apply Delivery Location'}
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
