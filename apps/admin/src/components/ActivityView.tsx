import { History } from 'lucide-react';
import type { AdminActivityLog } from '../lib/api';

interface ActivityViewProps {
  logs: AdminActivityLog[];
}

export function ActivityView({ logs }: ActivityViewProps) {
  return (
    <div className="rounded-2xl border border-[#272730] bg-[#131318] p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <History className="w-5 h-5 text-[#E8501F]" />
          <div>
            <h2 className="text-lg font-bold text-[#F5F4F0]">Admin Activity & Audit Trail</h2>
            <p className="text-xs text-[#9A9AA6]">
              Chronological log of authenticated operator logins and mutations
            </p>
          </div>
        </div>
        <span className="text-xs font-mono text-[#9A9AA6]">{logs.length} events</span>
      </div>

      {logs.length === 0 ? (
        <p className="text-sm text-[#6E6E7A] text-center py-8">No activity logged yet.</p>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#272730] bg-[#0B0B0E] px-4 py-3 text-xs"
            >
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded bg-[#1B1B22] border border-[#272730] font-mono text-[11px] text-[#E8501F]">
                  {log.action}
                </span>
                <span className="font-semibold text-[#F5F4F0]">{log.actor}</span>
                {log.details && <span className="text-[#9A9AA6]">· {log.details}</span>}
              </div>
              <span className="font-mono text-[11px] text-[#6E6E7A]">
                {new Date(log.createdAt).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
