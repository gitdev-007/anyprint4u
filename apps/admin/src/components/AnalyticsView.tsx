import {
  Activity,
  ArrowUpRight,
  CreditCard,
  Download,
  FileCheck2,
  IndianRupee,
  Layers,
  Package,
  RefreshCw,
  Repeat,
  TrendingUp,
  Users,
} from 'lucide-react';
import { downloadCsv, formatInr, type MarketAnalyticsReport } from '../lib/api';

interface AnalyticsViewProps {
  report: MarketAnalyticsReport | null;
  loading: boolean;
  windowDays: number;
  onChangeWindowDays: (days: number) => void;
  onRefresh: () => void;
}

export function AnalyticsView({
  report,
  loading,
  windowDays,
  onChangeWindowDays,
  onRefresh,
}: AnalyticsViewProps) {
  if (loading && !report) {
    return (
      <div className="rounded-2xl border border-[#272730] bg-[#131318] p-12 text-center text-[#9A9AA6]">
        Loading live market telemetry…
      </div>
    );
  }

  if (!report) {
    return (
      <div className="rounded-2xl border border-[#272730] bg-[#131318] p-12 text-center text-[#9A9AA6]">
        No analytics data available yet.
      </div>
    );
  }

  const { summary } = report;
  const maxRevenue = Math.max(...report.dailySeries.map((d) => d.revenueInr), 1);
  const maxEnquiries = Math.max(...report.dailySeries.map((d) => d.enquiries), 1);
  const maxServiceEnq = Math.max(...report.serviceBreakdown.map((s) => s.enquiries), 1);

  function exportMarketReport() {
    if (!report) return;
    downloadCsv(
      `shree-market-analytics-${report.windowDays}d.csv`,
      [
        'Service',
        'Enquiries',
        'Orders',
        'Conversion %',
        'Total Qty',
        'Avg Qty',
        'Quoted INR',
        'Captured Revenue INR',
      ],
      report.serviceBreakdown.map((s) => [
        s.service,
        s.enquiries,
        s.orders,
        s.conversionRatePct,
        s.totalQuantity,
        s.avgQuantity,
        s.quotedInr,
        s.capturedRevenueInr,
      ]),
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#F5F4F0]">Market & Revenue Intelligence</h2>
          <p className="text-xs font-mono text-[#9A9AA6] mt-0.5">
            Snapshot generated {new Date(report.generatedAt).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#272730] bg-[#131318] p-1">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onChangeWindowDays(d)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                  windowDays === d
                    ? 'bg-[#E8501F] text-white font-semibold'
                    : 'text-[#9A9AA6] hover:text-[#F5F4F0]'
                }`}
              >
                {d}D
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={exportMarketReport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#272730] bg-[#131318] hover:bg-[#1B1B22] px-3.5 py-2 text-xs font-medium text-[#F5F4F0]"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#272730] bg-[#131318] hover:bg-[#1B1B22] px-3.5 py-2 text-xs font-medium text-[#F5F4F0] disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Executive KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Captured Revenue"
          value={formatInr(summary.totalRevenueInr)}
          sub={`${summary.paidOrdersCount} paid orders · GST ${formatInr(summary.totalGstInr)}`}
          icon={<IndianRupee className="w-4 h-4 text-emerald-400" />}
          accent="emerald"
        />
        <KpiCard
          label="Quoted Pipeline"
          value={formatInr(summary.totalQuotedInr)}
          sub={`Pending receivables: ${formatInr(summary.pendingReceivablesInr)}`}
          icon={<TrendingUp className="w-4 h-4 text-[#E8501F]" />}
          accent="orange"
        />
        <KpiCard
          label="Average Order Value"
          value={formatInr(summary.avgOrderValueInr)}
          sub={`Avg turnaround: ${summary.avgTurnaroundDays || 0} days`}
          icon={<Package className="w-4 h-4 text-sky-400" />}
          accent="sky"
        />
        <KpiCard
          label="Funnel Conversion"
          value={`${summary.enquiryToOrderRatePct}%`}
          sub={`${summary.totalEnquiries} leads → ${summary.totalOrders} quotes (${summary.orderToPaidRatePct}% paid)`}
          icon={<Activity className="w-4 h-4 text-amber-400" />}
          accent="amber"
        />
      </div>

      {/* Secondary KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MiniStat
          label="Registered Customers"
          value={String(summary.totalCustomers)}
          icon={<Users className="w-3.5 h-3.5 text-[#9A9AA6]" />}
        />
        <MiniStat
          label="Repeat Buyer Rate"
          value={`${summary.repeatCustomerRatePct}% (${summary.repeatCustomersCount})`}
          icon={<Repeat className="w-3.5 h-3.5 text-[#9A9AA6]" />}
        />
        <MiniStat
          label="Artwork Approval"
          value={`${report.artworkStats.approvalRatePct}% (${report.artworkStats.approved}/${report.artworkStats.total})`}
          icon={<FileCheck2 className="w-3.5 h-3.5 text-[#9A9AA6]" />}
        />
        <MiniStat
          label="Prepress Storage"
          value={`${report.artworkStats.totalSizeMb} MB`}
          icon={<Layers className="w-3.5 h-3.5 text-[#9A9AA6]" />}
        />
      </div>

      {/* Daily Trend Chart */}
      <div className="rounded-2xl border border-[#272730] bg-[#131318] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-[#F5F4F0]">
              {report.windowDays}-Day Demand & Revenue Velocity
            </h3>
            <p className="text-xs text-[#9A9AA6]">
              Daily enquiry volume (bars) vs captured revenue (orange highlight)
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono text-[#9A9AA6]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#3B82F6]" /> Enquiries
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#E8501F]" /> Revenue (INR)
            </span>
          </div>
        </div>

        <div className="h-48 flex items-end gap-1 pt-4 overflow-x-auto">
          {report.dailySeries.map((pt) => {
            const enqPct = Math.max((pt.enquiries / maxEnquiries) * 100, pt.enquiries > 0 ? 8 : 2);
            const revPct = Math.max((pt.revenueInr / maxRevenue) * 100, pt.revenueInr > 0 ? 8 : 0);
            return (
              <div
                key={pt.date}
                title={`${pt.date}\nEnquiries: ${pt.enquiries}\nOrders: ${pt.orders}\nRevenue: ${formatInr(pt.revenueInr)}`}
                className="flex-1 min-w-[10px] h-full flex flex-col justify-end items-center gap-0.5 group cursor-default"
              >
                <div className="w-full flex items-end justify-center gap-0.5 h-full">
                  <div
                    style={{ height: `${enqPct}%` }}
                    className="w-1/2 rounded-t bg-[#3B82F6]/60 group-hover:bg-[#3B82F6] transition-colors"
                  />
                  <div
                    style={{ height: `${revPct}%` }}
                    className="w-1/2 rounded-t bg-[#E8501F]/80 group-hover:bg-[#E8501F] transition-colors"
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-[10px] font-mono text-[#6E6E7A] mt-2">
          <span>{report.dailySeries[0]?.date}</span>
          <span>{report.dailySeries[Math.floor(report.dailySeries.length / 2)]?.date}</span>
          <span>{report.dailySeries[report.dailySeries.length - 1]?.date}</span>
        </div>
      </div>

      {/* Product / Service Demand & Lead Source Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-[#272730] bg-[#131318] p-5">
          <h3 className="text-sm font-semibold text-[#F5F4F0] mb-1">
            Product & Service Market Demand
          </h3>
          <p className="text-xs text-[#9A9AA6] mb-4">
            Which print categories drive the most enquiries, volume, and revenue
          </p>

          {report.serviceBreakdown.length === 0 ? (
            <p className="text-sm text-[#6E6E7A] py-8 text-center">
              No service enquiries recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#272730] text-[#9A9AA6] font-mono uppercase">
                    <th className="pb-2.5 pr-4">Service</th>
                    <th className="pb-2.5 px-2 text-right">Leads</th>
                    <th className="pb-2.5 px-2 text-right">Orders</th>
                    <th className="pb-2.5 px-2 text-right">Conv %</th>
                    <th className="pb-2.5 px-2 text-right">Avg Qty</th>
                    <th className="pb-2.5 px-2 text-right">Quoted</th>
                    <th className="pb-2.5 pl-2 text-right">Captured</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#272730]/60">
                  {report.serviceBreakdown.map((item) => {
                    const barWidth = Math.round((item.enquiries / maxServiceEnq) * 100);
                    return (
                      <tr key={item.service} className="hover:bg-[#1B1B22]/60">
                        <td className="py-3 pr-4">
                          <div className="font-medium text-[#F5F4F0]">{item.service}</div>
                          <div className="mt-1 h-1.5 w-32 rounded-full bg-[#272730] overflow-hidden">
                            <div
                              style={{ width: `${barWidth}%` }}
                              className="h-full bg-[#E8501F] rounded-full"
                            />
                          </div>
                        </td>
                        <td className="py-3 px-2 text-right font-mono">{item.enquiries}</td>
                        <td className="py-3 px-2 text-right font-mono">{item.orders}</td>
                        <td className="py-3 px-2 text-right font-mono text-emerald-400">
                          {item.conversionRatePct}%
                        </td>
                        <td className="py-3 px-2 text-right font-mono text-[#9A9AA6]">
                          {item.avgQuantity || '—'}
                        </td>
                        <td className="py-3 px-2 text-right font-mono">
                          {formatInr(item.quotedInr)}
                        </td>
                        <td className="py-3 pl-2 text-right font-mono font-semibold text-[#F5F4F0]">
                          {formatInr(item.capturedRevenueInr)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Lead Source Attribution + Order Size Tiers */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#272730] bg-[#131318] p-5">
            <h3 className="text-sm font-semibold text-[#F5F4F0] mb-1">Lead Source Attribution</h3>
            <p className="text-xs text-[#9A9AA6] mb-4">Acquisition channels & conversion</p>
            {report.sourceBreakdown.length === 0 ? (
              <p className="text-xs text-[#6E6E7A]">No source data yet.</p>
            ) : (
              <div className="space-y-3">
                {report.sourceBreakdown.map((src) => (
                  <div
                    key={src.source}
                    className="flex items-center justify-between rounded-xl bg-[#0B0B0E] border border-[#272730] px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-xs font-medium text-[#F5F4F0]">{src.source}</p>
                      <p className="text-[11px] font-mono text-[#9A9AA6]">
                        {src.enquiries} leads · {src.convertedOrders} orders ({src.conversionRatePct}
                        %)
                      </p>
                    </div>
                    <span className="text-xs font-mono font-semibold text-emerald-400">
                      {formatInr(src.revenueInr)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#272730] bg-[#131318] p-5">
            <h3 className="text-sm font-semibold text-[#F5F4F0] mb-1">Order Size Segmentation</h3>
            <p className="text-xs text-[#9A9AA6] mb-4">Buyer batch volume distribution</p>
            {report.quantityTiers.length === 0 ? (
              <p className="text-xs text-[#6E6E7A]">No quantity data yet.</p>
            ) : (
              <div className="space-y-2.5">
                {report.quantityTiers.map((tier) => (
                  <div key={tier.tier}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#F5F4F0]">{tier.tier}</span>
                      <span className="font-mono text-[#9A9AA6]">
                        {tier.count} ({tier.percentage}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#272730] overflow-hidden">
                      <div
                        style={{ width: `${tier.percentage}%` }}
                        className="h-full bg-sky-400 rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pipeline Health + Top Customers + Recent Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-[#272730] bg-[#131318] p-5">
          <h3 className="text-sm font-semibold text-[#F5F4F0] mb-3">
            Order & Enquiry Pipeline Health
          </h3>
          <div className="space-y-2">
            {report.orderStatusBreakdown.map((st) => (
              <div
                key={st.status}
                className="flex items-center justify-between rounded-lg bg-[#0B0B0E] px-3 py-2 text-xs"
              >
                <span className="font-mono uppercase text-[#9A9AA6]">
                  {st.status.replace(/_/g, ' ')}
                </span>
                <div className="flex items-center gap-3 font-mono">
                  <span className="text-[#F5F4F0] font-semibold">{st.count}</span>
                  <span className="text-[#6E6E7A]">{formatInr(st.valueInr)}</span>
                </div>
              </div>
            ))}
            {report.orderStatusBreakdown.length === 0 && (
              <p className="text-xs text-[#6E6E7A]">No orders created yet.</p>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-[#272730]">
            <p className="text-xs font-mono uppercase text-[#9A9AA6] mb-2">Enquiry Stages</p>
            <div className="grid grid-cols-2 gap-2">
              {report.enquiryStatusBreakdown.map((eq) => (
                <div
                  key={eq.status}
                  className="rounded-lg bg-[#0B0B0E] border border-[#272730] px-3 py-2 flex items-center justify-between text-xs"
                >
                  <span className="capitalize text-[#9A9AA6]">{eq.status}</span>
                  <span className="font-mono font-bold text-[#F5F4F0]">{eq.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#272730] bg-[#131318] p-5">
          <h3 className="text-sm font-semibold text-[#F5F4F0] mb-3">Top Buyers by Spend</h3>
          {report.topCustomers.length === 0 ? (
            <p className="text-xs text-[#6E6E7A]">No customer accounts recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {report.topCustomers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl bg-[#0B0B0E] border border-[#272730] px-3.5 py-2.5"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-xs font-semibold text-[#F5F4F0] truncate">{c.name}</p>
                    <p className="text-[11px] text-[#9A9AA6] truncate">{c.email || c.phone}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono font-semibold text-emerald-400">
                      {formatInr(c.totalSpentInr)}
                    </p>
                    <p className="text-[10px] font-mono text-[#6E6E7A]">
                      {c.ordersCount} orders · {c.enquiriesCount} leads
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#272730] bg-[#131318] p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#F5F4F0]">Recent Payments</h3>
            <CreditCard className="w-4 h-4 text-[#9A9AA6]" />
          </div>
          {report.recentPayments.length === 0 ? (
            <p className="text-xs text-[#6E6E7A]">No Razorpay transactions yet.</p>
          ) : (
            <div className="space-y-2.5">
              {report.recentPayments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl bg-[#0B0B0E] border border-[#272730] px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-xs font-mono font-semibold text-[#F5F4F0]">
                      {p.orderNumber}
                    </p>
                    <p className="text-[10px] font-mono text-[#6E6E7A]">
                      {new Date(p.createdAt).toLocaleDateString('en-IN')} · {p.status}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-mono font-semibold ${
                      p.status === 'captured' ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {formatInr(p.amountInr)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  accent: 'emerald' | 'orange' | 'sky' | 'amber';
}) {
  return (
    <div className="rounded-2xl border border-[#272730] bg-[#131318] p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono uppercase tracking-wider text-[#9A9AA6]">{label}</span>
        <span className="p-2 rounded-lg bg-[#0B0B0E] border border-[#272730]">{icon}</span>
      </div>
      <div>
        <div className="text-2xl font-bold tracking-tight text-[#F5F4F0] flex items-center gap-1.5">
          {value}
          <ArrowUpRight className="w-4 h-4 text-[#6E6E7A]" />
        </div>
        <p className="text-xs text-[#9A9AA6] mt-1">{sub}</p>
      </div>
    </div>
  );
}

function MiniStat({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[#272730] bg-[#131318] px-4 py-3 flex items-center gap-3">
      <div className="p-2 rounded-lg bg-[#0B0B0E] border border-[#272730]">{icon}</div>
      <div>
        <p className="text-[11px] font-mono uppercase text-[#9A9AA6]">{label}</p>
        <p className="text-sm font-semibold text-[#F5F4F0]">{value}</p>
      </div>
    </div>
  );
}
