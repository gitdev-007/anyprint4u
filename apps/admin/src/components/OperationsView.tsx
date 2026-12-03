import { useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, Download, FileText, Search, X } from 'lucide-react';
import {
  downloadCsv,
  formatInr,
  type AdminArtworkItem,
  type AdminEnquiryItem,
  type AdminOrderItem,
  type AdminOverviewData,
  type OrderStatus,
} from '../lib/api';

interface OperationsViewProps {
  overview: AdminOverviewData | null;
  initialSubTab?: 'enquiries' | 'orders' | 'artwork';
  onCreateQuote: (input: {
    enquiryId: string;
    quoteAmountInr: number;
    gstAmountInr?: number;
    turnaroundDays?: number;
    adminNotes?: string;
  }) => Promise<void>;
  onUpdateOrder: (
    orderId: string,
    patch: { status: OrderStatus; trackingCode?: string; adminNotes?: string },
  ) => Promise<void>;
  onReviewArtwork: (
    artworkId: string,
    patch: { status: 'uploaded' | 'approved' | 'needs_fix'; reviewNote?: string },
  ) => Promise<void>;
  onDownloadArtwork: (artworkId: string) => Promise<void>;
}

const ORDER_STATUSES: OrderStatus[] = [
  'quoted',
  'confirmed',
  'paid',
  'in_production',
  'ready_for_dispatch',
  'dispatched',
  'cancelled',
];

export function OperationsView({
  overview,
  initialSubTab = 'enquiries',
  onCreateQuote,
  onUpdateOrder,
  onReviewArtwork,
  onDownloadArtwork,
}: OperationsViewProps) {
  const [subTab, setSubTab] = useState<'enquiries' | 'orders' | 'artwork'>(initialSubTab);
  const [search, setSearch] = useState('');
  const [quotingEnquiry, setQuotingEnquiry] = useState<AdminEnquiryItem | null>(null);
  const [quoteAmountInr, setQuoteAmountInr] = useState('');
  const [gstAmountInr, setGstAmountInr] = useState('');
  const [turnaroundDays, setTurnaroundDays] = useState('4');
  const [adminNotes, setAdminNotes] = useState('');
  const [savingQuote, setSavingQuote] = useState(false);

  const enquiries = overview?.enquiries ?? [];
  const orders = overview?.orders ?? [];
  const artworkFiles = overview?.artworkFiles ?? [];

  const filteredEnquiries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return enquiries;
    return enquiries.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.phone.toLowerCase().includes(q) ||
        e.service.toLowerCase().includes(q) ||
        (e.email || '').toLowerCase().includes(q),
    );
  }, [enquiries, search]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.title.toLowerCase().includes(q) ||
        o.status.toLowerCase().includes(q),
    );
  }, [orders, search]);

  const filteredArtwork = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return artworkFiles;
    return artworkFiles.filter(
      (a) =>
        a.originalFilename.toLowerCase().includes(q) ||
        a.status.toLowerCase().includes(q),
    );
  }, [artworkFiles, search]);

  function openQuoteModal(enq: AdminEnquiryItem) {
    setQuotingEnquiry(enq);
    setQuoteAmountInr('');
    setGstAmountInr('');
    setTurnaroundDays('4');
    setAdminNotes('');
  }

  function handleQuoteAmountChange(val: string) {
    setQuoteAmountInr(val);
    const num = Number(val);
    if (Number.isFinite(num) && num > 0) {
      setGstAmountInr(String(Math.round(num * 0.18)));
    } else {
      setGstAmountInr('');
    }
  }

  async function submitQuote(e: FormEvent) {
    e.preventDefault();
    if (!quotingEnquiry || !quoteAmountInr) return;
    setSavingQuote(true);
    try {
      await onCreateQuote({
        enquiryId: quotingEnquiry.id,
        quoteAmountInr: Number(quoteAmountInr),
        gstAmountInr: gstAmountInr ? Number(gstAmountInr) : undefined,
        turnaroundDays: turnaroundDays ? Number(turnaroundDays) : undefined,
        adminNotes: adminNotes.trim() || undefined,
      });
      setQuotingEnquiry(null);
    } finally {
      setSavingQuote(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-xl border border-[#272730] bg-[#131318] p-1">
          {(
            [
              { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
              { id: 'orders', label: `Orders (${orders.length})` },
              { id: 'artwork', label: `Artwork (${artworkFiles.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                subTab === t.id
                  ? 'bg-[#E8501F] text-white'
                  : 'text-[#9A9AA6] hover:text-[#F5F4F0]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6E6E7A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search enquiries, orders, files..."
              className="rounded-xl border border-[#272730] bg-[#131318] pl-8 pr-3 py-2 text-xs text-[#F5F4F0] placeholder-[#52525E] focus:border-[#E8501F] focus:outline-none w-64"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                `shree-${subTab}.csv`,
                subTab === 'enquiries'
                  ? ['Name', 'Phone', 'Email', 'Service', 'Quantity', 'Status', 'Created']
                  : subTab === 'orders'
                    ? ['Order #', 'Title', 'Qty', 'Quote INR', 'GST INR', 'Status', 'Tracking']
                    : ['Filename', 'Mime', 'Size Bytes', 'Status', 'Created'],
                subTab === 'enquiries'
                  ? filteredEnquiries.map((e) => [
                      e.name,
                      e.phone,
                      e.email,
                      e.service,
                      e.quantity,
                      e.status,
                      e.createdAt,
                    ])
                  : subTab === 'orders'
                    ? filteredOrders.map((o) => [
                        o.orderNumber,
                        o.title,
                        o.quantity,
                        o.quoteAmountInr,
                        o.gstAmountInr,
                        o.status,
                        o.trackingCode,
                      ])
                    : filteredArtwork.map((a) => [
                        a.originalFilename,
                        a.mimeType,
                        a.sizeBytes,
                        a.status,
                        a.createdAt,
                      ]),
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#272730] bg-[#131318] hover:bg-[#1B1B22] px-3.5 py-2 text-xs font-medium text-[#F5F4F0]"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {subTab === 'enquiries' && (
        <div className="space-y-3">
          {filteredEnquiries.length === 0 ? (
            <EmptyCard text="No enquiries match your filter." />
          ) : (
            filteredEnquiries.map((enq) => (
              <div
                key={enq.id}
                className="rounded-2xl border border-[#272730] bg-[#131318] p-5 flex flex-wrap items-start justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#F5F4F0]">{enq.name}</span>
                    <span className="text-xs font-mono text-[#9A9AA6]">{enq.phone}</span>
                    {enq.email && (
                      <span className="text-xs text-[#9A9AA6]">· {enq.email}</span>
                    )}
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-[#272730] text-[#F5F4F0]">
                      {enq.status}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#E8501F]">
                    {enq.service} {enq.quantity ? `· Qty: ${enq.quantity}` : ''}
                  </p>
                  <p className="text-xs text-[#9A9AA6] leading-relaxed">{enq.message}</p>
                  <p className="text-[10px] font-mono text-[#6E6E7A]">
                    {new Date(enq.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openQuoteModal(enq)}
                  className="rounded-xl bg-[#E8501F] hover:bg-[#d64517] px-4 py-2 text-xs font-semibold text-white shrink-0"
                >
                  Create Quote →
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {subTab === 'orders' && (
        <div className="space-y-3">
          {filteredOrders.length === 0 ? (
            <EmptyCard text="No orders match your filter." />
          ) : (
            filteredOrders.map((order) => (
              <OrderRowCard key={order.id} order={order} onUpdateOrder={onUpdateOrder} />
            ))
          )}
        </div>
      )}

      {subTab === 'artwork' && (
        <div className="space-y-3">
          {filteredArtwork.length === 0 ? (
            <EmptyCard text="No artwork files uploaded yet." />
          ) : (
            filteredArtwork.map((art) => (
              <ArtworkRowCard
                key={art.id}
                art={art}
                onReview={onReviewArtwork}
                onDownload={onDownloadArtwork}
              />
            ))
          )}
        </div>
      )}

      {/* Quote Creation Modal */}
      {quotingEnquiry && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#272730] bg-[#131318] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#F5F4F0]">
                Quote for {quotingEnquiry.name}
              </h3>
              <button
                type="button"
                onClick={() => setQuotingEnquiry(null)}
                className="p-1 text-[#9A9AA6] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#9A9AA6]">
              {quotingEnquiry.service}
              {quotingEnquiry.quantity ? ` · Qty ${quotingEnquiry.quantity}` : ''}
            </p>
            <form onSubmit={submitQuote} className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono uppercase text-[#9A9AA6] mb-1">
                  Base Quote Amount (INR)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={quoteAmountInr}
                  onChange={(e) => handleQuoteAmountChange(e.target.value)}
                  placeholder="e.g. 2500"
                  className="w-full rounded-xl border border-[#272730] bg-[#0B0B0E] px-3 py-2 text-sm text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#9A9AA6] mb-1">
                    GST 18% (INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={gstAmountInr}
                    onChange={(e) => setGstAmountInr(e.target.value)}
                    className="w-full rounded-xl border border-[#272730] bg-[#0B0B0E] px-3 py-2 text-sm text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#9A9AA6] mb-1">
                    Turnaround (Days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={turnaroundDays}
                    onChange={(e) => setTurnaroundDays(e.target.value)}
                    className="w-full rounded-xl border border-[#272730] bg-[#0B0B0E] px-3 py-2 text-sm text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase text-[#9A9AA6] mb-1">
                  Studio Notes
                </label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Paper stock, lamination, delivery timeline..."
                  className="w-full rounded-xl border border-[#272730] bg-[#0B0B0E] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setQuotingEnquiry(null)}
                  className="rounded-xl border border-[#272730] px-4 py-2 text-xs text-[#9A9AA6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingQuote}
                  className="rounded-xl bg-[#E8501F] hover:bg-[#d64517] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {savingQuote ? 'Creating…' : 'Issue Quote'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderRowCard({
  order,
  onUpdateOrder,
}: {
  order: AdminOrderItem;
  onUpdateOrder: OperationsViewProps['onUpdateOrder'];
}) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [trackingCode, setTrackingCode] = useState(order.trackingCode || '');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await onUpdateOrder(order.id, {
        status,
        trackingCode: trackingCode.trim() || undefined,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#272730] bg-[#131318] p-5 flex flex-wrap items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs font-bold text-[#E8501F]">{order.orderNumber}</span>
          <span className="text-sm font-semibold text-[#F5F4F0]">{order.title}</span>
        </div>
        <p className="text-xs text-[#9A9AA6] mt-1 font-mono">
          Total: {formatInr((order.quoteAmountInr ?? 0) + (order.gstAmountInr ?? 0))} · Qty:{' '}
          {order.quantity ?? '—'} · SLA: {order.turnaroundDays ?? '—'}d
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={trackingCode}
          onChange={(e) => setTrackingCode(e.target.value)}
          placeholder="Tracking / AWB"
          className="rounded-xl border border-[#272730] bg-[#0B0B0E] px-3 py-1.5 text-xs text-[#F5F4F0] w-36"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as OrderStatus)}
          className="rounded-xl border border-[#272730] bg-[#0B0B0E] px-3 py-1.5 text-xs font-mono text-[#F5F4F0]"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          className="inline-flex items-center gap-1 rounded-xl bg-[#E8501F] hover:bg-[#d64517] px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Save
        </button>
      </div>
    </div>
  );
}

function ArtworkRowCard({
  art,
  onReview,
  onDownload,
}: {
  art: AdminArtworkItem;
  onReview: OperationsViewProps['onReviewArtwork'];
  onDownload: OperationsViewProps['onDownloadArtwork'];
}) {
  return (
    <div className="rounded-2xl border border-[#272730] bg-[#131318] p-5 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-[#0B0B0E] border border-[#272730]">
          <FileText className="w-4 h-4 text-[#E8501F]" />
        </div>
        <div>
          <p className="text-sm font-semibold text-[#F5F4F0]">{art.originalFilename}</p>
          <p className="text-xs font-mono text-[#9A9AA6]">
            {art.mimeType} · {(art.sizeBytes / 1024 / 1024).toFixed(2)} MB · Status:{' '}
            <span className="text-[#F5F4F0]">{art.status}</span>
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void onDownload(art.id)}
          className="rounded-xl border border-[#272730] bg-[#0B0B0E] hover:bg-[#1B1B22] px-3 py-1.5 text-xs text-[#F5F4F0]"
        >
          Download
        </button>
        <button
          type="button"
          onClick={() => void onReview(art.id, { status: 'approved' })}
          className="rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30 px-3 py-1.5 text-xs font-medium"
        >
          Approve
        </button>
        <button
          type="button"
          onClick={() =>
            void onReview(art.id, {
              status: 'needs_fix',
              reviewNote: 'Please re-export at 300 DPI CMYK with 3mm bleed.',
            })
          }
          className="rounded-xl bg-amber-600/20 border border-amber-500/40 text-amber-300 hover:bg-amber-600/30 px-3 py-1.5 text-xs font-medium"
        >
          Needs Fix
        </button>
      </div>
    </div>
  );
}

function EmptyCard({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-[#272730] bg-[#131318] p-10 text-center text-sm text-[#6E6E7A]">
      {text}
    </div>
  );
}
