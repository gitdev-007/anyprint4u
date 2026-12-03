import { useState, type FormEvent } from 'react';
import { Package, Plus, Trash2 } from 'lucide-react';
import { formatInr, type CatalogProduct } from '../lib/api';

interface CatalogViewProps {
  products: CatalogProduct[];
  onCreate: (input: Omit<CatalogProduct, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onToggleActive: (id: string, active: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function CatalogView({ products, onCreate, onToggleActive, onDelete }: CatalogViewProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Visiting Cards');
  const [baseCostInr, setBaseCostInr] = useState('');
  const [sellingPriceInr, setSellingPriceInr] = useState('');
  const [moq, setMoq] = useState('500');
  const [turnaroundDays, setTurnaroundDays] = useState('3');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onCreate({
        name: name.trim(),
        category,
        baseCostInr: Number(baseCostInr || 0),
        sellingPriceInr: Number(sellingPriceInr || 0),
        moq: Number(moq || 100),
        turnaroundDays: Number(turnaroundDays || 3),
        active: true,
        notes: notes.trim() || null,
      });
      setName('');
      setBaseCostInr('');
      setSellingPriceInr('');
      setNotes('');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#272730] bg-[#131318] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Package className="w-5 h-5 text-[#E8501F]" />
          <div>
            <h2 className="text-lg font-bold text-[#F5F4F0]">Print Catalog & Margin Pricing</h2>
            <p className="text-xs text-[#9A9AA6]">
              Manage SKUs, base production costs, selling prices, MOQs, and profit margins
            </p>
          </div>
        </div>
        <span className="text-xs font-mono text-[#9A9AA6]">{products.length} SKUs</span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-8 gap-3 rounded-xl border border-[#272730] bg-[#0B0B0E] p-4"
      >
        <input
          type="text"
          required
          placeholder="Product name (e.g. 400GSM Velvet Card)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="lg:col-span-2 rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] placeholder-[#52525E] focus:border-[#E8501F] focus:outline-none"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        >
          <option>Visiting Cards</option>
          <option>Flyers & Brochures</option>
          <option>Packaging & Labels</option>
          <option>Corporate Gifting</option>
          <option>Business Stationery</option>
          <option>Posters & Banners</option>
        </select>
        <input
          type="number"
          min={0}
          required
          placeholder="Cost (₹)"
          value={baseCostInr}
          onChange={(e) => setBaseCostInr(e.target.value)}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        />
        <input
          type="number"
          min={0}
          required
          placeholder="Sell Price (₹)"
          value={sellingPriceInr}
          onChange={(e) => setSellingPriceInr(e.target.value)}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        />
        <input
          type="number"
          min={1}
          placeholder="MOQ"
          value={moq}
          onChange={(e) => setMoq(e.target.value)}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        />
        <input
          type="number"
          min={1}
          placeholder="SLA (days)"
          value={turnaroundDays}
          onChange={(e) => setTurnaroundDays(e.target.value)}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E8501F] hover:bg-[#d64517] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          <Plus className="w-3.5 h-3.5" />
          Add SKU
        </button>
        <input
          type="text"
          placeholder="Specs / finishing notes..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="md:col-span-4 lg:col-span-8 rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        />
      </form>

      {products.length === 0 ? (
        <p className="text-sm text-[#6E6E7A] text-center py-6">No catalog SKUs added yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#272730] text-[#9A9AA6] font-mono uppercase">
                <th className="pb-2.5 pr-4">Product</th>
                <th className="pb-2.5 px-2">Category</th>
                <th className="pb-2.5 px-2 text-right">Base Cost</th>
                <th className="pb-2.5 px-2 text-right">Sell Price</th>
                <th className="pb-2.5 px-2 text-right">Margin</th>
                <th className="pb-2.5 px-2 text-right">MOQ / SLA</th>
                <th className="pb-2.5 px-2 text-center">Active</th>
                <th className="pb-2.5 pl-2 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272730]/60">
              {products.map((p) => {
                const margin = p.sellingPriceInr - p.baseCostInr;
                const marginPct =
                  p.sellingPriceInr > 0 ? Math.round((margin / p.sellingPriceInr) * 100) : 0;
                return (
                  <tr key={p.id} className="hover:bg-[#1B1B22]/60">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-[#F5F4F0]">{p.name}</div>
                      {p.notes && <div className="text-[11px] text-[#9A9AA6]">{p.notes}</div>}
                    </td>
                    <td className="py-3 px-2">{p.category}</td>
                    <td className="py-3 px-2 text-right font-mono">{formatInr(p.baseCostInr)}</td>
                    <td className="py-3 px-2 text-right font-mono font-semibold">
                      {formatInr(p.sellingPriceInr)}
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-emerald-400">
                      {formatInr(margin)} ({marginPct}%)
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-[#9A9AA6]">
                      {p.moq} / {p.turnaroundDays}d
                    </td>
                    <td className="py-3 px-2 text-center">
                      <button
                        type="button"
                        onClick={() => void onToggleActive(p.id, !p.active)}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono ${
                          p.active
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-[#272730] text-[#9A9AA6]'
                        }`}
                      >
                        {p.active ? 'LIVE' : 'HIDDEN'}
                      </button>
                    </td>
                    <td className="py-3 pl-2 text-right">
                      <button
                        type="button"
                        onClick={() => void onDelete(p.id)}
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
    </div>
  );
}
