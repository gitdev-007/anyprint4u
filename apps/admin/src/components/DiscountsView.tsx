import { useState, type FormEvent } from 'react';
import { Percent, Plus, Trash2 } from 'lucide-react';
import { formatInr, type DiscountCode } from '../lib/api';

interface DiscountsViewProps {
  discounts: DiscountCode[];
  onCreate: (input: Omit<DiscountCode, 'id' | 'usedCount' | 'createdAt'>) => Promise<void>;
  onToggle: (id: string, active: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function DiscountsView({ discounts, onCreate, onToggle, onDelete }: DiscountsViewProps) {
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'flat_inr'>('percent');
  const [discountValue, setDiscountValue] = useState('');
  const [minOrderInr, setMinOrderInr] = useState('1000');
  const [maxUses, setMaxUses] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!code.trim() || !discountValue) return;
    setSaving(true);
    try {
      await onCreate({
        code: code.trim().toUpperCase(),
        discountType,
        discountValue: Number(discountValue),
        minOrderInr: Number(minOrderInr || 0),
        maxUses: maxUses ? Number(maxUses) : null,
        active: true,
        expiresAt: null,
      });
      setCode('');
      setDiscountValue('');
      setMaxUses('');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#272730] bg-[#131318] p-6 space-y-5">
      <div className="flex items-center gap-2.5">
        <Percent className="w-5 h-5 text-[#E8501F]" />
        <div>
          <h2 className="text-lg font-bold text-[#F5F4F0]">Discounts & Promo Codes</h2>
          <p className="text-xs text-[#9A9AA6]">
            Create B2B bulk codes, seasonal offers, and minimum-spend incentives
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-6 gap-3 rounded-xl border border-[#272730] bg-[#0B0B0E] p-4"
      >
        <input
          type="text"
          required
          placeholder="CODE (e.g. BULK15)"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs font-mono text-[#F5F4F0]"
        />
        <select
          value={discountType}
          onChange={(e) => setDiscountType(e.target.value as 'percent' | 'flat_inr')}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        >
          <option value="percent">% Percentage</option>
          <option value="flat_inr">₹ Flat INR</option>
        </select>
        <input
          type="number"
          required
          min={1}
          placeholder="Value"
          value={discountValue}
          onChange={(e) => setDiscountValue(e.target.value)}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        />
        <input
          type="number"
          min={0}
          placeholder="Min Order (₹)"
          value={minOrderInr}
          onChange={(e) => setMinOrderInr(e.target.value)}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        />
        <input
          type="number"
          min={1}
          placeholder="Max Uses (optional)"
          value={maxUses}
          onChange={(e) => setMaxUses(e.target.value)}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E8501F] hover:bg-[#d64517] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          <Plus className="w-3.5 h-3.5" />
          Create Code
        </button>
      </form>

      {discounts.length === 0 ? (
        <p className="text-sm text-[#6E6E7A] text-center py-6">No promo codes created yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#272730] text-[#9A9AA6] font-mono uppercase">
                <th className="pb-2.5 pr-4">Code</th>
                <th className="pb-2.5 px-2">Offer</th>
                <th className="pb-2.5 px-2 text-right">Min Order</th>
                <th className="pb-2.5 px-2 text-right">Uses</th>
                <th className="pb-2.5 px-2 text-center">Status</th>
                <th className="pb-2.5 pl-2 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272730]/60">
              {discounts.map((d) => (
                <tr key={d.id} className="hover:bg-[#1B1B22]/60">
                  <td className="py-3 pr-4 font-mono font-bold text-[#E8501F]">{d.code}</td>
                  <td className="py-3 px-2 font-mono">
                    {d.discountType === 'percent' ? `${d.discountValue}% OFF` : `${formatInr(d.discountValue)} OFF`}
                  </td>
                  <td className="py-3 px-2 text-right font-mono">{formatInr(d.minOrderInr)}</td>
                  <td className="py-3 px-2 text-right font-mono">
                    {d.usedCount} / {d.maxUses ?? '∞'}
                  </td>
                  <td className="py-3 px-2 text-center">
                    <button
                      type="button"
                      onClick={() => void onToggle(d.id, !d.active)}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono ${
                        d.active
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-[#272730] text-[#9A9AA6]'
                      }`}
                    >
                      {d.active ? 'ACTIVE' : 'PAUSED'}
                    </button>
                  </td>
                  <td className="py-3 pl-2 text-right">
                    <button
                      type="button"
                      onClick={() => void onDelete(d.id)}
                      className="p-1.5 rounded-lg text-[#9A9AA6] hover:text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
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
