import { useEffect, useState } from 'react';
import { Check, LocateFixed, MapPin, X } from 'lucide-react';
import {
  getLocalSession,
  setSavedDeliveryLocation,
  type LocalUserProfile,
  type SavedDeliveryLocation,
} from '../../lib/auth';
import { lookupPincode } from '../../lib/authApi';

interface DeliveryLocationModalProps {
  open: boolean;
  onClose: () => void;
  currentLocation: SavedDeliveryLocation | null;
}

function inferLocalFallback(pincode: string): SavedDeliveryLocation {
  const prefix2 = pincode.slice(0, 2);
  const map: Record<string, { city: string; state: string; etaDays: string }> = {
    '11': { city: 'New Delhi', state: 'Delhi', etaDays: '2–3 business days' },
    '12': { city: 'Gurugram', state: 'Haryana', etaDays: '2–3 business days' },
    '20': { city: 'Noida', state: 'Uttar Pradesh', etaDays: '2–3 business days' },
    '30': { city: 'Jaipur', state: 'Rajasthan', etaDays: '1–2 business days' },
    '31': { city: 'Udaipur', state: 'Rajasthan', etaDays: '1–2 business days' },
    '32': { city: 'Kota', state: 'Rajasthan', etaDays: '1–2 business days' },
    '33': { city: 'Bikaner', state: 'Rajasthan', etaDays: '1–2 business days' },
    '34': { city: 'Jodhpur', state: 'Rajasthan', etaDays: '1–2 business days' },
    '38': { city: 'Ahmedabad', state: 'Gujarat', etaDays: '2–4 business days' },
    '40': { city: 'Mumbai', state: 'Maharashtra', etaDays: '2–4 business days' },
    '41': { city: 'Pune', state: 'Maharashtra', etaDays: '2–4 business days' },
    '50': { city: 'Hyderabad', state: 'Telangana', etaDays: '2–4 business days' },
    '56': { city: 'Bengaluru', state: 'Karnataka', etaDays: '2–4 business days' },
    '60': { city: 'Chennai', state: 'Tamil Nadu', etaDays: '3–4 business days' },
    '70': { city: 'Kolkata', state: 'West Bengal', etaDays: '3–4 business days' },
  };
  const match = map[prefix2];
  return {
    pincode,
    city: match?.city ?? 'India',
    state: match?.state ?? 'India',
    etaDays: match?.etaDays ?? '2–4 business days',
  };
}

export default function DeliveryLocationModal({
  open,
  onClose,
  currentLocation,
}: DeliveryLocationModalProps) {
  const [pincodeInput, setPincodeInput] = useState(currentLocation?.pincode ?? '');
  const [busy, setBusy] = useState(false);
  const [geoBusy, setGeoBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<LocalUserProfile | null>(null);

  useEffect(() => {
    if (!open) return;
    setPincodeInput(currentLocation?.pincode ?? '');
    setError(null);
    const snap = getLocalSession();
    setAuthUser(snap.user);
  }, [open, currentLocation]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const cleanPincode = pincodeInput.replace(/\D/g, '').slice(0, 6);
  const isPincodeReady = cleanPincode.length === 6 && !busy && !geoBusy;

  async function applyPincode(code: string) {
    setError(null);
    setBusy(true);
    try {
      const info = await lookupPincode(code);
      setSavedDeliveryLocation({
        pincode: info.pincode,
        city: info.city,
        state: info.state,
        etaDays: info.etaDays,
      });
      onClose();
    } catch {
      const fallback = inferLocalFallback(code);
      setSavedDeliveryLocation(fallback);
      onClose();
    } finally {
      setBusy(false);
    }
  }

  function handleSubmitPincode(e: React.FormEvent) {
    e.preventDefault();
    if (cleanPincode.length !== 6) {
      setError('Enter a valid 6-digit Indian pincode.');
      return;
    }
    void applyPincode(cleanPincode);
  }

  function handleUseCurrentLocation() {
    setError(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setError('Location detection is not supported in this browser.');
      return;
    }

    setGeoBusy(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
              latitude,
            )}&lon=${encodeURIComponent(longitude)}`,
            { headers: { Accept: 'application/json' } },
          );
          if (!res.ok) throw new Error('Reverse geocode failed');
          const data = (await res.json()) as {
            address?: {
              postcode?: string;
              city?: string;
              town?: string;
              village?: string;
              state_district?: string;
              state?: string;
            };
          };
          const addr = data.address ?? {};
          const postcode = (addr.postcode ?? '').replace(/\D/g, '').slice(0, 6);
          const city =
            addr.city || addr.town || addr.village || addr.state_district || 'Jaipur';
          const state = addr.state || 'India';

          if (postcode.length === 6) {
            setSavedDeliveryLocation({
              pincode: postcode,
              city,
              state,
              etaDays: state.toLowerCase().includes('rajasthan')
                ? '1–2 business days'
                : '2–4 business days',
            });
            onClose();
          } else {
            setError('Could not detect a 6-digit pincode for your location. Please enter it manually.');
          }
        } catch {
          setError('Unable to resolve your location right now. Please enter your 6-digit pincode.');
        } finally {
          setGeoBusy(false);
        }
      },
      (geoErr) => {
        setGeoBusy(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setError('Location access was denied. Please allow location permission or enter your pincode.');
        } else {
          setError('Unable to detect your current location. Please enter your 6-digit pincode.');
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 },
    );
  }

  function handleSelectSavedAddress() {
    if (!authUser?.deliveryPincode) return;
    setSavedDeliveryLocation({
      pincode: authUser.deliveryPincode,
      city: authUser.deliveryCity || 'India',
      state: authUser.deliveryState || 'India',
      etaDays: (authUser.deliveryState || '').toLowerCase().includes('rajasthan')
        ? '1–2 business days'
        : '2–4 business days',
    });
    onClose();
  }

  const hasSavedAddress = Boolean(authUser?.deliveryPincode && authUser?.deliveryAddress);
  const isSavedSelected =
    hasSavedAddress && currentLocation?.pincode === authUser?.deliveryPincode;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4 font-sans"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delivery-modal-title"
        className="bg-white rounded-2xl shadow-2xl max-w-[460px] w-full p-6 relative space-y-5"
      >
        {/* Header Row */}
        <div className="flex items-center justify-between gap-4">
          <h3 id="delivery-modal-title" className="text-lg font-extrabold text-slate-900 m-0">
            Select Delivery Location
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold"
          >
            {error}
          </div>
        )}

        {/* Section 1: Enter Pincode + Check Button */}
        <form onSubmit={handleSubmitPincode} className="space-y-2">
          <label
            htmlFor="delivery-pincode-input"
            className="block text-xs font-semibold text-slate-500"
          >
            Enter Pincode
          </label>
          <div className="flex items-center gap-2.5">
            <input
              id="delivery-pincode-input"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pincodeInput}
              onChange={(e) => {
                setError(null);
                setPincodeInput(e.target.value.replace(/\D/g, '').slice(0, 6));
              }}
              placeholder="Enter 6-digit pincode"
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              autoFocus
            />
            <button
              type="submit"
              disabled={!isPincodeReady}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors shrink-0 ${
                isPincodeReady
                  ? 'bg-sky-600 hover:bg-sky-700 text-white cursor-pointer shadow-sm'
                  : 'bg-sky-200 text-white cursor-not-allowed'
              }`}
            >
              {busy ? 'Checking...' : 'Check'}
            </button>
          </div>
        </form>

        {/* Section 2: Use My Current Location */}
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={geoBusy || busy}
          className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:border-sky-300 hover:bg-slate-50 bg-white text-slate-800 text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
        >
          <LocateFixed className="w-4 h-4 text-sky-600 shrink-0" />
          <span>{geoBusy ? 'Detecting location...' : 'Use my current location'}</span>
        </button>

        {/* Section 3: SAVED ADDRESSES */}
        <div className="space-y-2.5 pt-1">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            SAVED ADDRESSES
          </div>

          {authUser ? (
            hasSavedAddress ? (
              <button
                type="button"
                onClick={handleSelectSavedAddress}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                  isSavedSelected
                    ? 'border-sky-500 bg-sky-50/70 ring-1 ring-sky-500'
                    : 'border-slate-200 bg-white hover:border-sky-300'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900">
                      {authUser.name || authUser.companyName || 'Saved Address'}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                      {authUser.deliveryAddress}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500 mt-1">
                      {authUser.deliveryCity}, {authUser.deliveryState} · {authUser.deliveryPincode}
                    </div>
                  </div>
                </div>
                {isSavedSelected && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-600 text-white text-[10px] font-bold shrink-0">
                    <Check className="w-3 h-3" />
                    Active
                  </span>
                )}
              </button>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-center space-y-2">
                <div className="text-sm font-bold text-slate-900">No saved addresses yet</div>
                <p className="text-xs text-slate-500 m-0">
                  Add a default delivery address in your account profile.
                </p>
                <a
                  href="/account/"
                  className="inline-block mt-1 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold transition-colors"
                >
                  Manage Account
                </a>
              </div>
            )
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 text-center space-y-2.5">
              <div className="text-sm font-extrabold text-slate-900">
                Sign in to view your saved addresses
              </div>
              <p className="text-xs text-slate-500 m-0">
                Saved delivery addresses will be available across all your orders.
              </p>
              <div className="pt-1">
                <a
                  href="/login/"
                  className="inline-flex items-center justify-center px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold transition-colors shadow-sm"
                >
                  Sign In
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
