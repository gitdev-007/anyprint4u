import { ArrowRight, CheckCircle2, Clock, Printer } from 'lucide-react';
import { formatInr, type AdminOrderItem, type OrderStatus } from '../lib/api';

interface ProductionQueueViewProps {
  orders: AdminOrderItem[];
  onAdvanceOrder: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
}

const STAGES: Array<{ status: OrderStatus; label: string; next?: OrderStatus; nextLabel?: string }> = [
  { status: 'paid', label: 'Paid · Ready for Press', next: 'in_production', nextLabel: 'Start Press' },
  { status: 'in_production', label: 'In Production', next: 'ready_for_dispatch', nextLabel: 'Mark Ready' },
  { status: 'ready_for_dispatch', label: 'Ready for Dispatch', next: 'dispatched', nextLabel: 'Dispatch' },
  { status: 'dispatched', label: 'Dispatched' },
];

export function ProductionQueueView({ orders, onAdvanceOrder }: ProductionQueueViewProps) {
  const activeCount = orders.filter((o) =>
    ['paid', 'in_production', 'ready_for_dispatch'].includes(o.status),
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Printer className="w-5 h-5 text-[#E8501F]" />
          <div>
            <h2 className="text-lg font-bold text-[#F5F4F0]">Print Queue & Production Floor</h2>
            <p className="text-xs text-[#9A9AA6]">
              {activeCount} active jobs on press · Live stage progression
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {STAGES.map((stage) => {
          const items = orders.filter((o) => o.status === stage.status);
          return (
            <div
              key={stage.status}
              className="rounded-2xl border border-[#272730] bg-[#131318] p-4 flex flex-col gap-3 min-h-[320px]"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#272730]">
                <span className="text-xs font-mono uppercase tracking-wider text-[#F5F4F0]">
                  {stage.label}
                </span>
                <span className="rounded-full bg-[#272730] px-2 py-0.5 text-[11px] font-mono text-[#F5F4F0]">
                  {items.length}
                </span>
              </div>

              {items.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-xs text-[#6E6E7A] py-8">
                  Queue empty
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((job) => (
                    <div
                      key={job.id}
                      className="rounded-xl border border-[#272730] bg-[#0B0B0E] p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-[#E8501F]">
                          {job.orderNumber}
                        </span>
                        {job.turnaroundDays && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#9A9AA6]">
                            <Clock className="w-3 h-3" />
                            {job.turnaroundDays}d SLA
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-[#F5F4F0]">{job.title}</p>
                      <p className="text-[11px] font-mono text-[#9A9AA6]">
                        Qty: {job.quantity ?? '—'} ·{' '}
                        {formatInr((job.quoteAmountInr ?? 0) + (job.gstAmountInr ?? 0))}
                      </p>
                      {job.trackingCode && (
                        <p className="text-[10px] font-mono text-emerald-400">
                          AWB: {job.trackingCode}
                        </p>
                      )}
                      {stage.next ? (
                        <button
                          type="button"
                          onClick={() => void onAdvanceOrder(job.id, stage.next!)}
                          className="w-full mt-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1B1B22] hover:bg-[#E8501F] border border-[#272730] hover:border-[#E8501F] px-3 py-1.5 text-[11px] font-semibold text-[#F5F4F0] transition-colors"
                        >
                          {stage.nextLabel}
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-mono">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Completed
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
