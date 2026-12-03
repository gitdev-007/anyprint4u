import { useState, type FormEvent } from 'react';
import { AlertTriangle, Layers, Minus, Plus, Trash2 } from 'lucide-react';
import { formatInr, type MaterialItem } from '../lib/api';

interface InventoryViewProps {
  materials: MaterialItem[];
  onCreate: (input: Omit<MaterialItem, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onAdjustStock: (id: string, nextQty: number) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function InventoryView({
  materials,
  onCreate,
  onAdjustStock,
  onDelete,
}: InventoryViewProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Paper Stock');
  const [unit, setUnit] = useState('sheets');
  const [stockQty, setStockQty] = useState('');
  const [reorderLevel, setReorderLevel] = useState('200');
  const [unitCostInr, setUnitCostInr] = useState('');
  const [supplier, setSupplier] = useState('');
  const [saving, setSaving] = useState(false);

  const lowStockCount = materials.filter((m) => m.stockQty <= m.reorderLevel).length;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onCreate({
        name: name.trim(),
        category,
        unit: unit.trim() || 'sheets',
        stockQty: Number(stockQty || 0),
        reorderLevel: Number(reorderLevel || 100),
        unitCostInr: Number(unitCostInr || 0),
        supplier: supplier.trim() || null,
      });
      setName('');
      setStockQty('');
      setUnitCostInr('');
      setSupplier('');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#272730] bg-[#131318] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Layers className="w-5 h-5 text-[#E8501F]" />
          <div>
            <h2 className="text-lg font-bold text-[#F5F4F0]">Materials & Paper Stock Inventory</h2>
            <p className="text-xs text-[#9A9AA6]">
              Track GSM paper stocks, inks, foils, laminations, and packaging boxes
            </p>
          </div>
        </div>
        {lowStockCount > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-3 py-1 text-xs font-mono text-amber-300">
            <AlertTriangle className="w-3.5 h-3.5" />
            {lowStockCount} low-stock alert{lowStockCount > 1 ? 's' : ''}
          </span>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-8 gap-3 rounded-xl border border-[#272730] bg-[#0B0B0E] p-4"
      >
        <input
          type="text"
          required
          placeholder="Material (e.g. 350GSM Art Card)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="lg:col-span-2 rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0] placeholder-[#52525E]"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        >
          <option>Paper Stock</option>
          <option>Foil & Lamination</option>
          <option>Inks & Toner</option>
          <option>Packaging & Boxes</option>
          <option>Gifting Blanks</option>
        </select>
        <input
          type="number"
          min={0}
          required
          placeholder="Stock Qty"
          value={stockQty}
          onChange={(e) => setStockQty(e.target.value)}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        />
        <input
          type="text"
          placeholder="Unit (sheets)"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        />
        <input
          type="number"
          min={0}
          placeholder="Reorder at"
          value={reorderLevel}
          onChange={(e) => setReorderLevel(e.target.value)}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        />
        <input
          type="number"
          min={0}
          placeholder="Unit Cost (₹)"
          value={unitCostInr}
          onChange={(e) => setUnitCostInr(e.target.value)}
          className="rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E8501F] hover:bg-[#d64517] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Stock
        </button>
        <input
          type="text"
          placeholder="Supplier name / contact..."
          value={supplier}
          onChange={(e) => setSupplier(e.target.value)}
          className="md:col-span-4 lg:col-span-8 rounded-lg border border-[#272730] bg-[#131318] px-3 py-2 text-xs text-[#F5F4F0]"
        />
      </form>

      {materials.length === 0 ? (
        <p className="text-sm text-[#6E6E7A] text-center py-6">No materials tracked yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#272730] text-[#9A9AA6] font-mono uppercase">
                <th className="pb-2.5 pr-4">Material</th>
                <th className="pb-2.5 px-2">Category</th>
                <th className="pb-2.5 px-2 text-right">Stock</th>
                <th className="pb-2.5 px-2 text-right">Reorder At</th>
                <th className="pb-2.5 px-2 text-right">Unit Cost</th>
                <th className="pb-2.5 px-2 text-center">Adjust</th>
                <th className="pb-2.5 pl-2 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272730]/60">
              {materials.map((m) => {
                const isLow = m.stockQty <= m.reorderLevel;
                return (
                  <tr key={m.id} className="hover:bg-[#1B1B22]/60">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-[#F5F4F0] flex items-center gap-2">
                        {m.name}
                        {isLow && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-mono">
                            LOW
                          </span>
                        )}
                      </div>
                      {m.supplier && <div className="text-[11px] text-[#9A9AA6]">{m.supplier}</div>}
                    </td>
                    <td className="py-3 px-2">{m.category}</td>
                    <td className="py-3 px-2 text-right font-mono font-semibold">
                      {m.stockQty} {m.unit}
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-[#9A9AA6]">
                      {m.reorderLevel}
                    </td>
                    <td className="py-3 px-2 text-right font-mono">{formatInr(m.unitCostInr)}</td>
                    <td className="py-3 px-2">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => void onAdjustStock(m.id, Math.max(0, m.stockQty - 50))}
                          className="p-1 rounded bg-[#0B0B0E] border border-[#272730] hover:border-[#E8501F]"
                          title="-50"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void onAdjustStock(m.id, m.stockQty + 50)}
                          className="p-1 rounded bg-[#0B0B0E] border border-[#272730] hover:border-[#E8501F]"
                          title="+50"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 pl-2 text-right">
                      <button
                        type="button"
                        onClick={() => void onDelete(m.id)}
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
