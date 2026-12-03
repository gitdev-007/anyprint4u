import { useMemo, useState } from 'react';
import { Download, Search, Users } from 'lucide-react';
import { downloadCsv, formatInr, type AdminCustomerDirectoryItem } from '../lib/api';

interface CustomersViewProps {
  customers: AdminCustomerDirectoryItem[];
}

export function CustomersView({ customers }: CustomersViewProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q),
    );
  }, [customers, query]);

  function handleExport() {
    downloadCsv(
      'shree-customers-directory.csv',
      ['Name', 'Email', 'Phone', 'Role', 'Enquiries', 'Orders', 'Total Quoted INR', 'Total Paid INR'],
      filtered.map((c) => [
        c.name,
        c.email,
        c.phone,
        c.role,
        c.enquiriesCount,
        c.ordersCount,
        c.totalQuotedInr,
        c.totalPaidInr,
      ]),
    );
  }

  return (
    <div className="rounded-2xl border border-[#272730] bg-[#131318] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Users className="w-5 h-5 text-[#E8501F]" />
          <div>
            <h2 className="text-lg font-bold text-[#F5F4F0]">Customer & Buyer Intelligence</h2>
            <p className="text-xs text-[#9A9AA6]">
              {filtered.length} of {customers.length} accounts · Lifetime spend & activity
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6E6E7A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, phone..."
              className="rounded-xl border border-[#272730] bg-[#0B0B0E] pl-8 pr-3 py-2 text-xs text-[#F5F4F0] placeholder-[#52525E] focus:border-[#E8501F] focus:outline-none w-60"
            />
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#272730] bg-[#0B0B0E] hover:bg-[#1B1B22] px-3.5 py-2 text-xs font-medium text-[#F5F4F0]"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-[#6E6E7A] text-center py-8">No matching customers found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#272730] text-[#9A9AA6] font-mono uppercase">
                <th className="pb-2.5 pr-4">Buyer</th>
                <th className="pb-2.5 px-2">Phone</th>
                <th className="pb-2.5 px-2 text-right">Enquiries</th>
                <th className="pb-2.5 px-2 text-right">Orders</th>
                <th className="pb-2.5 px-2 text-right">Quoted</th>
                <th className="pb-2.5 px-2 text-right">Paid Revenue</th>
                <th className="pb-2.5 pl-2 text-right">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272730]/60">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#1B1B22]/60">
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-[#F5F4F0]">{c.name}</div>
                    <div className="text-[11px] text-[#9A9AA6]">{c.email || '—'}</div>
                  </td>
                  <td className="py-3 px-2 font-mono text-[#9A9AA6]">{c.phone || '—'}</td>
                  <td className="py-3 px-2 text-right font-mono">{c.enquiriesCount}</td>
                  <td className="py-3 px-2 text-right font-mono">{c.ordersCount}</td>
                  <td className="py-3 px-2 text-right font-mono">{formatInr(c.totalQuotedInr)}</td>
                  <td className="py-3 px-2 text-right font-mono font-semibold text-emerald-400">
                    {formatInr(c.totalPaidInr)}
                  </td>
                  <td className="py-3 pl-2 text-right font-mono text-[#9A9AA6]">
                    {c.lastActivityAt
                      ? new Date(c.lastActivityAt).toLocaleDateString('en-IN')
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
