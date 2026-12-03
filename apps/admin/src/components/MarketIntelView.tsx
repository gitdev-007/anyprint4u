import { useState, type FormEvent } from 'react';
import { BarChart3, Megaphone, Plus, Scale, Trash2 } from 'lucide-react';
import {
  formatInr,
  type CampaignStatus,
  type MarketBenchmark,
  type MarketingCampaign,
  type QualityTier,
} from '../lib/api';

interface MarketIntelViewProps {
  benchmarks: MarketBenchmark[];
  campaigns: MarketingCampaign[];
  onCreateBenchmark: (input: Omit<MarketBenchmark, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onDeleteBenchmark: (id: string) => Promise<void>;
  onCreateCampaign: (input: Omit<MarketingCampaign, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateCampaignStatus: (id: string, status: CampaignStatus) => Promise<void>;
  onDeleteCampaign: (id: string) => Promise<void>;
}

export function MarketIntelView({
  benchmarks,
  campaigns,
  onCreateBenchmark,
  onDeleteBenchmark,
  onCreateCampaign,
  onUpdateCampaignStatus,
  onDeleteCampaign,
}: MarketIntelViewProps) {
  const [submittingBench, setSubmittingBench] = useState(false);
  const [submittingCamp, setSubmittingCamp] = useState(false);

  // Benchmark form
  const [competitorName, setCompetitorName] = useState('');
  const [serviceCategory, setServiceCategory] = useState('Visiting Cards');
  const [city, setCity] = useState('Jaipur');
  const [competitorPriceInr, setCompetitorPriceInr] = useState('');
  const [ourPriceInr, setOurPriceInr] = useState('');
  const [moq, setMoq] = useState('500');
  const [turnaroundDays, setTurnaroundDays] = useState('3');
  const [qualityTier, setQualityTier] = useState<QualityTier>('standard');
  const [benchNotes, setBenchNotes] = useState('');

  // Campaign form
  const [campName, setCampName] = useState('');
  const [channel, setChannel] = useState('Google Ads');
  const [spendInr, setSpendInr] = useState('');
  const [leadsCount, setLeadsCount] = useState('');
  const [conversionsCount, setConversionsCount] = useState('');
  const [revenueInr, setRevenueInr] = useState('');
  const [campStatus, setCampStatus] = useState<CampaignStatus>('active');
  const [campNotes, setCampNotes] = useState('');

  async function handleAddBenchmark(e: FormEvent) {
    e.preventDefault();
    if (!competitorName.trim() || !competitorPriceInr || !ourPriceInr) return;
    setSubmittingBench(true);
    try {
      await onCreateBenchmark({
        competitorName: competitorName.trim(),
        serviceCategory: serviceCategory.trim(),
        city: city.trim() || 'Jaipur',
        competitorPriceInr: Number(competitorPriceInr),
        ourPriceInr: Number(ourPriceInr),
        moq: moq ? Number(moq) : null,
        turnaroundDays: turnaroundDays ? Number(turnaroundDays) : null,
        qualityTier,
        notes: benchNotes.trim() || null,
      });
      setCompetitorName('');
      setCompetitorPriceInr('');
      setOurPriceInr('');
      setBenchNotes('');
    } finally {
      setSubmittingBench(false);
    }
  }

  async function handleAddCampaign(e: FormEvent) {
    e.preventDefault();
    if (!campName.trim()) return;
    setSubmittingCamp(true);
    try {
      await onCreateCampaign({
        name: campName.trim(),
        channel: channel.trim(),
        spendInr: Number(spendInr || 0),
        leadsCount: Number(leadsCount || 0),
        conversionsCount: Number(conversionsCount || 0),
        revenueInr: Number(revenueInr || 0),
        status: campStatus,
        startDate: null,
        endDate: null,
        notes: campNotes.trim() || null,
      });
      setCampName('');
      setSpendInr('');
      setLeadsCount('');
      setConversionsCount('');
      setRevenueInr('');
      setCampNotes('');
    } finally {
      setSubmittingCamp(false);
    }
  }

  const totalSpend = campaigns.reduce((s, c) => s + c.spendInr, 0);
  const totalCampRevenue = campaigns.reduce((s, c) => s + c.revenueInr, 0);
  const totalLeads = campaigns.reduce((s, c) => s + c.leadsCount, 0);
  const totalConv = campaigns.reduce((s, c) => s + c.conversionsCount, 0);
  const overallRoas = totalSpend > 0 ? (totalCampRevenue / totalSpend).toFixed(2) : '0.00';

  return (
    <div className="space-y-8">
      {/* Competitor Price & Market Benchmarks */}
      <section className="rounded-2xl border border-[#272730] bg-[#131318] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-[#E8501F]" />
            <div>
              <h2 className="text-lg font-bold text-[#F5F4F0]">
                Competitor & Market Price Benchmarks
              </h2>
              <p className="text-xs text-[#9A9AA6]">
                Compare Shree pricing, MOQ, and turnaround against local & online competitors
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-[#9A9AA6]">
            {benchmarks.length} tracked benchmarks
          </span>
        </div>

        <form
          onSubmit={handleAddBenchmark}
          className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-8 gap-3 rounded-xl border border-[#272730] bg-[#0B0B0E] p-4"
        >
          <input
            type="text"
            required
            placeholder="Competitor (e.g. Printo)"
            value={competitorName}
            onChange={(e) => setCompetitorName(e.target.value)}
            className="lg:col-span-2 rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] placeholder-[#52525E] focus:border-[#E8501F] focus:outline-none"
          />
          <select
            value={serviceCategory}
            onChange={(e) => setServiceCategory(e.target.value)}
            className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          >
            <option>Visiting Cards</option>
            <option>Flyers & Brochures</option>
            <option>Packaging & Labels</option>
            <option>Corporate Gifting</option>
            <option>Business Stationery</option>
            <option>Posters & Banners</option>
          </select>
          <input
            type="text"
            placeholder="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          />
          <input
            type="number"
            required
            min={0}
            placeholder="Their Price (₹)"
            value={competitorPriceInr}
            onChange={(e) => setCompetitorPriceInr(e.target.value)}
            className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          />
          <input
            type="number"
            required
            min={0}
            placeholder="Our Price (₹)"
            value={ourPriceInr}
            onChange={(e) => setOurPriceInr(e.target.value)}
            className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          />
          <select
            value={qualityTier}
            onChange={(e) => setQualityTier(e.target.value as QualityTier)}
            className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          >
            <option value="economy">Economy</option>
            <option value="standard">Standard</option>
            <option value="premium">Premium</option>
          </select>
          <button
            type="submit"
            disabled={submittingBench}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E8501F] hover:bg-[#d64517] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>

          <input
            type="number"
            min={1}
            placeholder="MOQ (qty)"
            value={moq}
            onChange={(e) => setMoq(e.target.value)}
            className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          />
          <input
            type="number"
            min={1}
            placeholder="Turnaround (days)"
            value={turnaroundDays}
            onChange={(e) => setTurnaroundDays(e.target.value)}
            className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          />
          <input
            type="text"
            placeholder="Notes (GSM, lamination, finishing...)"
            value={benchNotes}
            onChange={(e) => setBenchNotes(e.target.value)}
            className="md:col-span-2 lg:col-span-6 rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          />
        </form>

        {benchmarks.length === 0 ? (
          <p className="text-sm text-[#6E6E7A] text-center py-6">
            No competitor benchmarks added yet. Add your first market comparison above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#272730] text-[#9A9AA6] font-mono uppercase">
                  <th className="pb-2.5 pr-4">Competitor</th>
                  <th className="pb-2.5 px-2">Category</th>
                  <th className="pb-2.5 px-2">City</th>
                  <th className="pb-2.5 px-2">Tier</th>
                  <th className="pb-2.5 px-2 text-right">Their Price</th>
                  <th className="pb-2.5 px-2 text-right">Our Price</th>
                  <th className="pb-2.5 px-2 text-right">Position</th>
                  <th className="pb-2.5 px-2 text-right">MOQ / SLA</th>
                  <th className="pb-2.5 pl-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#272730]/60">
                {benchmarks.map((b) => {
                  const diff = b.competitorPriceInr - b.ourPriceInr;
                  const diffPct =
                    b.competitorPriceInr > 0
                      ? Math.round((diff / b.competitorPriceInr) * 100)
                      : 0;
                  return (
                    <tr key={b.id} className="hover:bg-[#1B1B22]/60">
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-[#F5F4F0]">{b.competitorName}</div>
                        {b.notes && <div className="text-[11px] text-[#9A9AA6]">{b.notes}</div>}
                      </td>
                      <td className="py-3 px-2">{b.serviceCategory}</td>
                      <td className="py-3 px-2 text-[#9A9AA6]">{b.city}</td>
                      <td className="py-3 px-2 capitalize font-mono text-[#9A9AA6]">
                        {b.qualityTier}
                      </td>
                      <td className="py-3 px-2 text-right font-mono">
                        {formatInr(b.competitorPriceInr)}
                      </td>
                      <td className="py-3 px-2 text-right font-mono font-semibold text-[#F5F4F0]">
                        {formatInr(b.ourPriceInr)}
                      </td>
                      <td className="py-3 px-2 text-right font-mono">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] ${
                            diff >= 0
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-amber-500/15 text-amber-400'
                          }`}
                        >
                          {diff >= 0 ? `${diffPct}% cheaper` : `${Math.abs(diffPct)}% premium`}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right font-mono text-[#9A9AA6]">
                        {b.moq ?? '—'} / {b.turnaroundDays ? `${b.turnaroundDays}d` : '—'}
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => void onDeleteBenchmark(b.id)}
                          aria-label="Delete benchmark"
                          className="p-1.5 rounded-lg text-[#9A9AA6] hover:text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Marketing Campaigns & Channel ROI */}
      <section className="rounded-2xl border border-[#272730] bg-[#131318] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Megaphone className="w-5 h-5 text-[#E8501F]" />
            <div>
              <h2 className="text-lg font-bold text-[#F5F4F0]">
                Marketing Campaigns & Acquisition ROI
              </h2>
              <p className="text-xs text-[#9A9AA6]">
                Track ad spend, lead volume, CAC, and ROAS across every market channel
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
            <span className="text-[#9A9AA6]">
              Spend: <strong className="text-[#F5F4F0]">{formatInr(totalSpend)}</strong>
            </span>
            <span className="text-[#9A9AA6]">
              Leads: <strong className="text-[#F5F4F0]">{totalLeads}</strong> ({totalConv} won)
            </span>
            <span className="text-[#9A9AA6]">
              Blended ROAS: <strong className="text-emerald-400">{overallRoas}x</strong>
            </span>
          </div>
        </div>

        <form
          onSubmit={handleAddCampaign}
          className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-8 gap-3 rounded-xl border border-[#272730] bg-[#0B0B0E] p-4"
        >
          <input
            type="text"
            required
            placeholder="Campaign name"
            value={campName}
            onChange={(e) => setCampName(e.target.value)}
            className="lg:col-span-2 rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] placeholder-[#52525E] focus:border-[#E8501F] focus:outline-none"
          />
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          >
            <option>Google Ads</option>
            <option>Instagram</option>
            <option>WhatsApp Broadcast</option>
            <option>B2B Outreach</option>
            <option>Referral</option>
            <option>Offline / Print</option>
          </select>
          <input
            type="number"
            min={0}
            placeholder="Spend (₹)"
            value={spendInr}
            onChange={(e) => setSpendInr(e.target.value)}
            className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          />
          <input
            type="number"
            min={0}
            placeholder="Leads"
            value={leadsCount}
            onChange={(e) => setLeadsCount(e.target.value)}
            className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          />
          <input
            type="number"
            min={0}
            placeholder="Won Orders"
            value={conversionsCount}
            onChange={(e) => setConversionsCount(e.target.value)}
            className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          />
          <input
            type="number"
            min={0}
            placeholder="Revenue (₹)"
            value={revenueInr}
            onChange={(e) => setRevenueInr(e.target.value)}
            className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          />
          <button
            type="submit"
            disabled={submittingCamp}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E8501F] hover:bg-[#d64517] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Track
          </button>

          <select
            value={campStatus}
            onChange={(e) => setCampStatus(e.target.value as CampaignStatus)}
            className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          >
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
          </select>
          <input
            type="text"
            placeholder="Campaign notes / target segment..."
            value={campNotes}
            onChange={(e) => setCampNotes(e.target.value)}
            className="md:col-span-3 lg:col-span-7 rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] focus:border-[#E8501F] focus:outline-none"
          />
        </form>

        {campaigns.length === 0 ? (
          <p className="text-sm text-[#6E6E7A] text-center py-6">
            No marketing campaigns tracked yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#272730] text-[#9A9AA6] font-mono uppercase">
                  <th className="pb-2.5 pr-4">Campaign</th>
                  <th className="pb-2.5 px-2">Channel</th>
                  <th className="pb-2.5 px-2">Status</th>
                  <th className="pb-2.5 px-2 text-right">Spend</th>
                  <th className="pb-2.5 px-2 text-right">Leads / Won</th>
                  <th className="pb-2.5 px-2 text-right">CPL / CAC</th>
                  <th className="pb-2.5 px-2 text-right">Revenue</th>
                  <th className="pb-2.5 px-2 text-right">ROAS</th>
                  <th className="pb-2.5 pl-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#272730]/60">
                {campaigns.map((c) => {
                  const cpl = c.leadsCount > 0 ? Math.round(c.spendInr / c.leadsCount) : 0;
                  const cac = c.conversionsCount > 0 ? Math.round(c.spendInr / c.conversionsCount) : 0;
                  const roas = c.spendInr > 0 ? (c.revenueInr / c.spendInr).toFixed(2) : '—';
                  return (
                    <tr key={c.id} className="hover:bg-[#1B1B22]/60">
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-[#F5F4F0]">{c.name}</div>
                        {c.notes && <div className="text-[11px] text-[#9A9AA6]">{c.notes}</div>}
                      </td>
                      <td className="py-3 px-2">{c.channel}</td>
                      <td className="py-3 px-2">
                        <select
                          value={c.status}
                          onChange={(e) =>
                            void onUpdateCampaignStatus(c.id, e.target.value as CampaignStatus)
                          }
                          className="rounded-lg border border-[#272730] bg-[#0B0B0E] px-2 py-1 text-[11px] font-mono text-[#F5F4F0]"
                        >
                          <option value="active">active</option>
                          <option value="paused">paused</option>
                          <option value="completed">completed</option>
                        </select>
                      </td>
                      <td className="py-3 px-2 text-right font-mono">{formatInr(c.spendInr)}</td>
                      <td className="py-3 px-2 text-right font-mono">
                        {c.leadsCount} / {c.conversionsCount}
                      </td>
                      <td className="py-3 px-2 text-right font-mono text-[#9A9AA6]">
                        {formatInr(cpl)} / {formatInr(cac)}
                      </td>
                      <td className="py-3 px-2 text-right font-mono font-semibold text-emerald-400">
                        {formatInr(c.revenueInr)}
                      </td>
                      <td className="py-3 px-2 text-right font-mono font-semibold">
                        {roas === '—' ? '—' : `${roas}x`}
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => void onDeleteCampaign(c.id)}
                          aria-label="Delete campaign"
                          className="p-1.5 rounded-lg text-[#9A9AA6] hover:text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
