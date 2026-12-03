import { useEffect, useState } from 'react';
import type { User } from '@auth0/auth0-spa-js';
import {
  getAccessToken,
  getAuthState,
  loginWithRedirect,
  logoutFromApp,
} from '../../lib/auth';
import {
  confirmMyOrder,
  createOrderPayment,
  fetchArtworkDownloadUrl,
  fetchMyArtwork,
  fetchMyEnquiries,
  fetchMyOrders,
  fetchMyProfile,
  updateMyProfile,
  verifyOrderPayment,
  type MyEnquiryItem,
  type MyProfile,
  type StoredArtworkFile,
  type StoredOrder,
} from '../../lib/api';

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function AccountDashboard() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [enquiries, setEnquiries] = useState<MyEnquiryItem[]>([]);
  const [artworkFiles, setArtworkFiles] = useState<StoredArtworkFile[]>([]);
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [confirmingOrderId, setConfirmingOrderId] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [profileNameInput, setProfileNameInput] = useState('');
  const [profilePhoneInput, setProfilePhoneInput] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const state = await getAuthState();
      if (!active) return;

      if (!state.isAuthenticated || !state.user) {
        setUser(null);
        setLoading(false);
        return;
      }

      setUser(state.user);

      try {
        const token = await getAccessToken();
        if (token) {
          const [p, list, files, orderList] = await Promise.all([
            fetchMyProfile(token),
            fetchMyEnquiries(token),
            fetchMyArtwork(token),
            fetchMyOrders(token),
          ]);
          if (active) {
            setProfile(p);
            setEnquiries(list);
            setArtworkFiles(files);
            setOrders(orderList);
          }
        }
      } catch (err) {
        if (active) {
          setApiError(
            err instanceof Error
              ? err.message
              : 'Signed in with Auth0, but backend API is currently offline.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="border border-rule bg-surface p-10 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">
          Checking session…
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        <div className="border border-rule bg-surface p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-orange font-bold mb-3">
              [ SECURED BY AUTH0 ]
            </p>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-ink mb-3">
              Sign in or create your print studio account.
            </h2>
            <p className="text-sm text-[#4f4d47] leading-relaxed mb-6">
              Track your submitted print briefs, view past specifications, and keep your business
              stationery, visiting cards, and packaging orders linked to one verified account.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => loginWithRedirect({ returnTo: '/account/', screenHint: 'login' })}
              className="pill-btn pill-btn--dark cursor-pointer"
            >
              <span>Sign In →</span>
            </button>
            <button
              type="button"
              onClick={() => loginWithRedirect({ returnTo: '/account/', screenHint: 'signup' })}
              className="pill-btn cursor-pointer"
            >
              <span>Create Free Account</span>
            </button>
          </div>
        </div>

        <div className="border border-rule bg-[#141413] text-[#F5F2EB] p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-orange font-bold mb-3">
              [ ACCOUNT SECURITY ]
            </p>
            <ul className="space-y-3 text-sm text-[#D6D2C9] list-none pl-0">
              <li className="flex items-start gap-2.5">
                <span className="text-orange font-bold">✓</span>
                <span>PKCE OAuth 2.0 + Rotating Refresh Tokens via Auth0 Universal Login</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-orange font-bold">✓</span>
                <span>Email/Password &amp; Google Sign-In with built-in brute-force protection</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-orange font-bold">✓</span>
                <span>RS256 JWT verification on Express API synced to Neon Postgres</span>
              </li>
            </ul>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#9E9A90] mt-6">
            NO PASSWORDS ARE STORED ON OUR SERVERS
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="border border-rule bg-surface p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {user.picture ? (
            <img
              src={user.picture}
              alt={user.name ?? 'User avatar'}
              className="w-14 h-14 rounded-full border border-rule object-cover"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-[#141413] text-white flex items-center justify-center font-black text-xl">
              {(user.name || user.email || 'U')[0].toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-orange font-bold">
              [ {profile?.role?.toUpperCase() ?? 'CUSTOMER'} ACCOUNT · VERIFIED ]
            </p>
            <h2 className="text-2xl font-black tracking-tight text-ink">
              {profile?.name || user.name || 'Customer'}
            </h2>
            <p className="text-sm text-muted">{profile?.email || user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {profile?.role === 'admin' && (
            <a href="/admin/" className="pill-btn pill-btn--orange">
              <span>Print-Desk Admin →</span>
            </a>
          )}
          <a href="/contact/" className="pill-btn pill-btn--dark">
            <span>+ New Print Brief</span>
          </a>
          <button
            type="button"
            onClick={() => logoutFromApp()}
            className="pill-btn cursor-pointer"
          >
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {apiError && (
        <div className="border border-amber-400/50 bg-amber-50 p-4 text-xs text-amber-900 font-mono">
          Backend note: {apiError}
        </div>
      )}

      {profile && (!profile.name || profile.name === profile.email) && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!profileNameInput.trim()) return;
            setSavingProfile(true);
            setApiError(null);
            try {
              const token = await getAccessToken();
              if (!token) return;
              const updated = await updateMyProfile(token, {
                name: profileNameInput.trim(),
                ...(profilePhoneInput.trim() ? { phone: profilePhoneInput.trim() } : {}),
              });
              setProfile(updated);
              setProfileNotice('Thank you — your studio profile has been updated.');
            } catch (err) {
              setApiError(err instanceof Error ? err.message : 'Unable to save profile.');
            } finally {
              setSavingProfile(false);
            }
          }}
          className="border border-orange/40 bg-ivory/60 p-6 sm:p-8 space-y-4"
        >
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-orange font-bold mb-1">
              [ COMPLETE YOUR STUDIO PROFILE ]
            </p>
            <h3 className="text-xl font-black text-ink">
              May we have your full name for invoices and print proofs?
            </h3>
            <p className="text-xs text-[#4f4d47] mt-1">
              Please provide your full name (and optional contact number) so our Jaipur print desk
              can address quotes, GST invoices, and dispatch updates properly.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-muted mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={120}
                placeholder="e.g. Aarav Sharma"
                value={profileNameInput}
                onChange={(e) => setProfileNameInput(e.target.value)}
                className="w-full border border-rule bg-white px-3 py-2 text-sm text-ink"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-muted mb-1">
                Phone / WhatsApp (Optional)
              </label>
              <input
                type="tel"
                maxLength={30}
                placeholder="10-digit mobile number"
                value={profilePhoneInput}
                onChange={(e) => setProfilePhoneInput(e.target.value)}
                className="w-full border border-rule bg-white px-3 py-2 text-sm text-ink"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="pill-btn pill-btn--orange cursor-pointer justify-center"
            >
              <span>{savingProfile ? 'Saving…' : 'Save Profile Details →'}</span>
            </button>
          </div>
        </form>
      )}

      {profileNotice && (
        <div className="border border-emerald-600/40 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
          ✓ {profileNotice}
        </div>
      )}

      <div className="border border-rule bg-surface p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-rule">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-orange font-bold">
              [ QUOTES &amp; PRODUCTION ]
            </p>
            <h3 className="text-xl font-black text-ink">My Quotes &amp; Print Orders</h3>
          </div>
          <span className="font-mono text-xs text-muted">{orders.length} Orders</span>
        </div>

        {orders.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-muted">
              No active quotes or orders yet. Once our Jaipur print desk reviews your brief, your
              official quote and live production status will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => {
              const totalInr = (ord.quoteAmountInr ?? 0) + (ord.gstAmountInr ?? 0);
              return (
                <div
                  key={ord.id}
                  className="border border-rule p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[#141413] text-white font-bold">
                        {ord.status.replace(/_/g, ' ')}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-orange">
                        {ord.orderNumber}
                      </span>
                      {ord.quantity && (
                        <span className="font-mono text-[11px] text-muted">
                          · Qty {ord.quantity.toLocaleString()}
                        </span>
                      )}
                      {ord.turnaroundDays && (
                        <span className="font-mono text-[11px] text-muted">
                          · {ord.turnaroundDays} days
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-ink">{ord.title}</p>
                    {ord.adminNotes && (
                      <p className="text-xs text-[#4f4d47]">Studio Note: {ord.adminNotes}</p>
                    )}
                    {ord.trackingCode && (
                      <p className="font-mono text-[11px] text-emerald-800">
                        Tracking: {ord.trackingCode}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:items-end gap-2 shrink-0">
                    {ord.quoteAmountInr !== null && (
                      <div className="text-left sm:text-right">
                        <p className="text-lg font-black text-ink">
                          ₹{totalInr.toLocaleString('en-IN')}
                        </p>
                        {ord.gstAmountInr ? (
                          <p className="font-mono text-[10px] text-muted">
                            (incl. ₹{ord.gstAmountInr.toLocaleString('en-IN')} GST)
                          </p>
                        ) : null}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {ord.status === 'quoted' && (
                        <button
                          type="button"
                          disabled={confirmingOrderId === ord.id}
                          onClick={async () => {
                            const token = await getAccessToken();
                            if (!token) return;
                            setConfirmingOrderId(ord.id);
                            try {
                              const updated = await confirmMyOrder(token, ord.id);
                              setOrders((prev) =>
                                prev.map((x) => (x.id === updated.id ? updated : x)),
                              );
                            } finally {
                              setConfirmingOrderId(null);
                            }
                          }}
                          className="pill-btn cursor-pointer"
                        >
                          <span>
                            {confirmingOrderId === ord.id ? 'Confirming…' : 'Confirm Order'}
                          </span>
                        </button>
                      )}
                      {(ord.status === 'quoted' || ord.status === 'confirmed') &&
                        totalInr > 0 && (
                          <button
                            type="button"
                            disabled={confirmingOrderId === ord.id}
                            onClick={async () => {
                              setApiError(null);
                              const token = await getAccessToken();
                              if (!token) return;
                              setConfirmingOrderId(ord.id);
                              try {
                                const [loaded, init] = await Promise.all([
                                  loadRazorpayScript(),
                                  createOrderPayment(token, ord.id),
                                ]);
                                if (!loaded) {
                                  throw new Error('Could not load Razorpay Checkout.');
                                }
                                const Rzp = (
                                  window as unknown as {
                                    Razorpay: new (opts: Record<string, unknown>) => {
                                      open: () => void;
                                    };
                                  }
                                ).Razorpay;
                                const rzp = new Rzp({
                                  key: init.keyId,
                                  amount: init.amountPaise,
                                  currency: init.currency,
                                  name: 'Shree Computers & Printers',
                                  description: `Order ${init.orderNumber}`,
                                  order_id: init.razorpayOrderId,
                                  prefill: {
                                    name: profile?.name || user?.name || '',
                                    email: profile?.email || user?.email || '',
                                  },
                                  handler: async (resp: {
                                    razorpay_order_id: string;
                                    razorpay_payment_id: string;
                                    razorpay_signature: string;
                                  }) => {
                                    const freshToken = await getAccessToken();
                                    if (!freshToken) return;
                                    const paidOrder = await verifyOrderPayment(freshToken, ord.id, {
                                      razorpayOrderId: resp.razorpay_order_id,
                                      razorpayPaymentId: resp.razorpay_payment_id,
                                      razorpaySignature: resp.razorpay_signature,
                                    });
                                    if (paidOrder) {
                                      setOrders((prev) =>
                                        prev.map((x) => (x.id === paidOrder.id ? paidOrder : x)),
                                      );
                                    }
                                  },
                                });
                                rzp.open();
                              } catch (err) {
                                setApiError(
                                  err instanceof Error
                                    ? err.message
                                    : 'Unable to start online payment.',
                                );
                              } finally {
                                setConfirmingOrderId(null);
                              }
                            }}
                            className="pill-btn pill-btn--orange cursor-pointer"
                          >
                            <span>Pay ₹{totalInr.toLocaleString('en-IN')} Now →</span>
                          </button>
                        )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="border border-rule bg-surface p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-rule">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-orange font-bold">
              [ MY PRINT BRIEFS ]
            </p>
            <h3 className="text-xl font-black text-ink">Submitted Enquiries</h3>
          </div>
          <span className="font-mono text-xs text-muted">{enquiries.length} Total</span>
        </div>

        {enquiries.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-muted mb-4">
              No print briefs linked to this account yet. Submit a quote brief while signed in to
              track it here.
            </p>
            <a href="/services/" className="pill-btn">
              <span>Explore Print Services →</span>
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {enquiries.map((item) => (
              <div
                key={item.id}
                className="border border-rule p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white"
              >
                <div>
                  <div className="flex items-center gap-2.5 mb-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[#141413] text-white font-bold">
                      {item.status}
                    </span>
                    <span className="font-mono text-[11px] text-orange font-bold">
                      {item.service}
                    </span>
                    {item.quantity && (
                      <span className="font-mono text-[11px] text-muted">
                        · Qty {item.quantity.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-ink font-medium line-clamp-2">{item.message}</p>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <p className="font-mono text-[10px] text-muted uppercase">
                    {new Date(item.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="border border-rule bg-surface p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-rule">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-orange font-bold">
              [ NEON OBJECT STORAGE ]
            </p>
            <h3 className="text-xl font-black text-ink">Uploaded Print Artwork</h3>
          </div>
          <span className="font-mono text-xs text-muted">{artworkFiles.length} Files</span>
        </div>

        {artworkFiles.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-muted">
              No artwork files uploaded yet. Upload a print-ready PDF, CDR, AI, or PNG on any
              product configurator while signed in.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {artworkFiles.map((file) => (
              <div
                key={file.id}
                className="border border-rule p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[#141413] text-white font-bold">
                      {file.status}
                    </span>
                    <span className="font-mono text-[11px] text-muted">
                      {(file.sizeBytes / (1024 * 1024) >= 1
                        ? `${(file.sizeBytes / (1024 * 1024)).toFixed(2)} MB`
                        : `${Math.max(1, Math.round(file.sizeBytes / 1024))} KB`)}
                    </span>
                    {file.productId && (
                      <span className="font-mono text-[11px] text-orange font-bold">
                        · {file.productId}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-ink font-semibold break-all">{file.originalFilename}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const token = await getAccessToken();
                    if (!token) return;
                    const url = await fetchArtworkDownloadUrl(token, file.id);
                    window.open(url, '_blank', 'noopener,noreferrer');
                  }}
                  className="pill-btn cursor-pointer shrink-0"
                >
                  <span>Download ↓</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
