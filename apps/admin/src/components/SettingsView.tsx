import { useEffect, useState } from 'react';
import { CheckCircle2, Server, Settings, ShieldCheck } from 'lucide-react';
import { checkApiHealth, getApiBaseUrl, type AdminSession } from '../lib/api';

interface SettingsViewProps {
  session: AdminSession;
}

export function SettingsView({ session }: SettingsViewProps) {
  const [health, setHealth] = useState<{ ok: boolean; status: string } | null>(null);

  useEffect(() => {
    void checkApiHealth().then(setHealth);
  }, []);

  const shortcuts = [
    { label: 'Overview & Analytics', hash: '#analytics' },
    { label: 'Orders', hash: '#orders' },
    { label: 'Order Locations', hash: '#locations' },
    { label: 'Print Queue', hash: '#production' },
    { label: 'Catalog', hash: '#products' },
    { label: 'Materials', hash: '#inventory' },
    { label: 'Customers', hash: '#customers' },
    { label: 'Support Cases & Leads', hash: '#cases' },
    { label: 'Discounts', hash: '#discounts' },
    { label: 'Competitors & ROI', hash: '#market' },
    { label: 'Activity', hash: '#activity' },
    { label: 'Settings', hash: '#settings' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl border border-[#272730] bg-[#131318] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Settings className="w-5 h-5 text-[#E8501F]" />
          <h2 className="text-lg font-bold text-[#F5F4F0]">Console & Security Status</h2>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between rounded-xl bg-[#0B0B0E] border border-[#272730] px-4 py-3">
            <span className="text-[#9A9AA6] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Signed-In Operator
            </span>
            <span className="font-mono font-semibold text-[#F5F4F0]">{session.username}</span>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[#0B0B0E] border border-[#272730] px-4 py-3">
            <span className="text-[#9A9AA6]">Session Expires</span>
            <span className="font-mono text-[#F5F4F0]">
              {new Date(session.expiresAt).toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[#0B0B0E] border border-[#272730] px-4 py-3">
            <span className="text-[#9A9AA6] flex items-center gap-2">
              <Server className="w-4 h-4 text-sky-400" />
              API Endpoint
            </span>
            <span className="font-mono text-[#F5F4F0]">{getApiBaseUrl()}</span>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[#0B0B0E] border border-[#272730] px-4 py-3">
            <span className="text-[#9A9AA6]">Service Health</span>
            <span
              className={`inline-flex items-center gap-1.5 font-mono ${
                health?.ok ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {health ? health.status : 'checking…'}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#272730] bg-[#131318] p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#F5F4F0]">Admin Hash Shortcuts</h2>
        <p className="text-xs text-[#9A9AA6]">
          Direct URL shortcuts for every command center section:
        </p>
        <div className="grid grid-cols-2 gap-2">
          {shortcuts.map((s) => (
            <a
              key={s.hash}
              href={s.hash}
              className="rounded-xl bg-[#0B0B0E] border border-[#272730] hover:border-[#E8501F] px-3 py-2 text-xs flex items-center justify-between transition-colors"
            >
              <span className="text-[#F5F4F0]">{s.label}</span>
              <span className="font-mono text-[10px] text-[#E8501F]">{s.hash}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
