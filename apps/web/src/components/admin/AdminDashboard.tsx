import { useEffect, useState } from 'react';
import { getAccessToken, getAuthState, loginWithRedirect } from '../../lib/auth';
import {
  createAdminOrder,
  fetchAdminArtworkDownloadUrl,
  fetchAdminOverview,
  fetchMyProfile,
  reviewAdminArtwork,
  updateAdminOrder,
  type AdminOverviewData,
  type MyProfile,
  type OrderStatus,
} from '../../lib/api';

const ORDER_STATUSES: OrderStatus[] = [
  'quoted',
  'confirmed',
  'paid',
  'in_production',
  'ready_for_dispatch',
  'dispatched',
  'cancelled',
];

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [tab, setTab] = useState<'enquiries' | 'artwork' | 'orders'>('enquiries');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [quoteDrafts, setQuoteDrafts] = useState<
    Record<string, { amount: string; gst: string; days: string; notes: string }>
  >({});

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    const state = await getAuthState();
    if (!state.isAuthenticated) {
      setSignedIn(false);
      setLoading(false);
      return;
    }
    setSignedIn(true);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Missing session token.');
      const me = await fetchMyProfile(token);
      setProfile(me);
      if (me.role !== 'admin') {
        setLoading(false);
        return;
      }
      const overview = await fetchAdminOverview(token);
      setData(overview);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Print-Desk overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  if (loading) {
    return (
      <div className="border border-rule bg-surface p-10 text-center font-mono text-xs uppercase tracking-widest text-muted">
        Loading Print-Desk Console…
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="border border-rule bg-surface p-8 text-center max-w-lg mx-auto">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-orange font-bold mb-2">
          [ ADMIN PRINT-DESK ]
        </p>
        <h2 className="text-2xl font-black text-ink mb-3">Sign in with an Admin account</h2>
        <button
          type="button"
          onClick={() => loginWithRedirect({ returnTo: '/admin/' })}
          className="pill-btn pill-btn--dark cursor-pointer"
        >
          <span>Sign In →</span>
        </button>
      </div>
    );
  }

  if (profile?.role !== 'admin') {
    return (
      <div className="border border-rule bg-surface p-8 max-w-2xl mx-auto space-y-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-orange font-bold">
          [ 403 · ADMIN ACCESS REQUIRED ]
        </p>
        <h2 className="text-2xl font-black text-ink">This account is currently a Customer</h2>
        <p className="text-sm text-[#4f4d47]">
          Signed in as <strong>{profile?.email || profile?.auth0Sub}</strong>. To grant Print-Desk
          Admin access, run this SQL once in your Neon Console:
        </p>
        <pre className="bg-[#141413] text-[#F5F2EB] p-4 text-xs overflow-x-auto font-mono">
          {`UPDATE users SET role = 'admin' WHERE auth0_sub = '${profile?.auth0Sub ?? ''}';`}
        </pre>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="border border-orange bg-orange/10 p-3 text-xs font-semibold text-ink">
          {error}
        </div>
      )}
      {notice && (
        <div className="border border-emerald-600/40 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
          ✓ {notice}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['enquiries', `Enquiries (${data?.enquiries.length ?? 0})`],
              ['artwork', `Artwork Review (${data?.artworkFiles.length ?? 0})`],
              ['orders', `Orders & Dispatch (${data?.orders.length ?? 0})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`font-mono text-[11px] uppercase tracking-wider px-4 py-2 border cursor-pointer ${
                tab === key
                  ? 'bg-[#141413] text-white border-[#141413] font-bold'
                  : 'bg-white text-ink border-rule hover:border-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => void loadAll()} className="pill-btn cursor-pointer">
          <span>Refresh ↻</span>
        </button>
      </div>

      {tab === 'enquiries' && (
        <div className="space-y-4">
          {(data?.enquiries ?? []).map((enq) => {
            const draft = quoteDrafts[enq.id] ?? {
              amount: '',
              gst: '',
              days: '3',
              notes: '',
            };
            const existingOrder = data?.orders.find((o) => o.enquiryId === enq.id);
            return (
              <div key={enq.id} className="border border-rule bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-[10px] uppercase px-2 py-0.5 bg-[#141413] text-white font-bold">
                        {enq.status}
                      </span>
                      <span className="font-mono text-xs font-bold text-orange">
                        {enq.service}
                      </span>
                      {enq.quantity && (
                        <span className="font-mono text-xs text-muted">
                          · Qty {enq.quantity.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-black text-ink">
                      {enq.name} · {enq.phone} {enq.email ? `(${enq.email})` : ''}
                    </h3>
                    <p className="text-sm text-[#4f4d47] mt-1">{enq.message}</p>
                  </div>
                  <span className="font-mono text-[10px] text-muted uppercase">
                    {new Date(enq.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>

                {existingOrder ? (
                  <div className="border-t border-rule pt-3 font-mono text-xs text-emerald-900">
                    ✓ Quoted as <strong>{existingOrder.orderNumber}</strong> (₹
                    {existingOrder.quoteAmountInr?.toLocaleString('en-IN')}) — Status:{' '}
                    {existingOrder.status}
                  </div>
                ) : (
                  <div className="border-t border-rule pt-3 grid grid-cols-1 sm:grid-cols-5 gap-2 items-end">
                    <input
                      type="number"
                      placeholder="Quote ₹"
                      value={draft.amount}
                      onChange={(e) =>
                        setQuoteDrafts((p) => ({
                          ...p,
                          [enq.id]: { ...draft, amount: e.target.value },
                        }))
                      }
                      className="border border-rule px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      placeholder="GST ₹ (opt)"
                      value={draft.gst}
                      onChange={(e) =>
                        setQuoteDrafts((p) => ({
                          ...p,
                          [enq.id]: { ...draft, gst: e.target.value },
                        }))
                      }
                      className="border border-rule px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Days"
                      value={draft.days}
                      onChange={(e) =>
                        setQuoteDrafts((p) => ({
                          ...p,
                          [enq.id]: { ...draft, days: e.target.value },
                        }))
                      }
                      className="border border-rule px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Studio note"
                      value={draft.notes}
                      onChange={(e) =>
                        setQuoteDrafts((p) => ({
                          ...p,
                          [enq.id]: { ...draft, notes: e.target.value },
                        }))
                      }
                      className="border border-rule px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const token = await getAccessToken();
                        if (!token || !draft.amount) return;
                        const order = await createAdminOrder(token, {
                          enquiryId: enq.id,
                          quoteAmountInr: Number(draft.amount),
                          ...(draft.gst ? { gstAmountInr: Number(draft.gst) } : {}),
                          ...(draft.days ? { turnaroundDays: Number(draft.days) } : {}),
                          ...(draft.notes ? { adminNotes: draft.notes } : {}),
                        });
                        setNotice(`Quote ${order.orderNumber} sent.`);
                        await loadAll();
                      }}
                      className="pill-btn pill-btn--orange cursor-pointer justify-center"
                    >
                      <span>Create Quote</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'artwork' && (
        <div className="space-y-3">
          {(data?.artworkFiles ?? []).map((file) => (
            <div
              key={file.id}
              className="border border-rule bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-[10px] uppercase px-2 py-0.5 bg-[#141413] text-white font-bold">
                    {file.status}
                  </span>
                  {file.productId && (
                    <span className="font-mono text-xs text-orange font-bold">{file.productId}</span>
                  )}
                </div>
                <p className="text-sm font-bold text-ink break-all">{file.originalFilename}</p>
                {file.reviewNote && (
                  <p className="text-xs text-muted mt-1">Note: {file.reviewNote}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    const token = await getAccessToken();
                    if (!token) return;
                    const url = await fetchAdminArtworkDownloadUrl(token, file.id);
                    window.open(url, '_blank', 'noopener,noreferrer');
                  }}
                  className="pill-btn cursor-pointer"
                >
                  <span>Download ↓</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const token = await getAccessToken();
                    if (!token) return;
                    await reviewAdminArtwork(token, file.id, {
                      status: 'approved',
                      reviewNote: 'Pre-press approved for production.',
                    });
                    setNotice(`Approved ${file.originalFilename}`);
                    await loadAll();
                  }}
                  className="pill-btn pill-btn--dark cursor-pointer"
                >
                  <span>Approve ✓</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const token = await getAccessToken();
                    if (!token) return;
                    await reviewAdminArtwork(token, file.id, {
                      status: 'needs_fix',
                      reviewNote: 'Please add 3mm bleed & convert fonts to curves.',
                    });
                    setNotice(`Marked ${file.originalFilename} as Needs Fix`);
                    await loadAll();
                  }}
                  className="pill-btn cursor-pointer"
                >
                  <span>Needs Fix</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {(data?.orders ?? []).map((ord) => (
            <div
              key={ord.id}
              className="border border-rule bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs font-bold text-orange">{ord.orderNumber}</span>
                  <span className="font-mono text-[10px] uppercase px-2 py-0.5 bg-[#141413] text-white font-bold">
                    {ord.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-base font-black text-ink">{ord.title}</p>
                <p className="font-mono text-xs text-muted">
                  Quote: ₹{ord.quoteAmountInr?.toLocaleString('en-IN') ?? 0}
                  {ord.trackingCode ? ` · Tracking: ${ord.trackingCode}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={ord.status}
                  onChange={async (e) => {
                    const token = await getAccessToken();
                    if (!token) return;
                    const nextStatus = e.target.value as OrderStatus;
                    await updateAdminOrder(token, ord.id, { status: nextStatus });
                    setNotice(`Updated ${ord.orderNumber} -> ${nextStatus}`);
                    await loadAll();
                  }}
                  className="border border-rule px-3 py-2 font-mono text-xs uppercase bg-ivory"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
