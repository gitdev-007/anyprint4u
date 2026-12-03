import { Globe2, MapPin } from 'lucide-react';
import { formatInr, type LocationDemandItem } from '../lib/api';

interface LocationsViewProps {
  locations: LocationDemandItem[];
}

export function LocationsView({ locations }: LocationsViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2.5">
        <Globe2 className="w-5 h-5 text-[#E8501F]" />
        <div>
          <h2 className="text-lg font-bold text-[#F5F4F0]">Order & Market Locations</h2>
          <p className="text-xs text-[#9A9AA6]">
            Regional demand hubs, benchmarked cities, and price competitiveness by geography
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {locations.map((loc) => {
          const diff = loc.avgCompetitorPriceInr - loc.avgOurPriceInr;
          return (
            <div
              key={loc.city}
              className="rounded-2xl border border-[#272730] bg-[#131318] p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#E8501F]" />
                  <h3 className="text-sm font-bold text-[#F5F4F0]">{loc.city}</h3>
                </div>
                <span className="text-[11px] font-mono text-[#9A9AA6]">
                  {loc.benchmarksCount} benchmarks
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="rounded-xl bg-[#0B0B0E] border border-[#272730] p-3">
                  <p className="text-[10px] font-mono uppercase text-[#9A9AA6]">Avg Market Price</p>
                  <p className="text-sm font-mono font-semibold text-[#F5F4F0] mt-0.5">
                    {loc.avgCompetitorPriceInr > 0 ? formatInr(loc.avgCompetitorPriceInr) : '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-[#0B0B0E] border border-[#272730] p-3">
                  <p className="text-[10px] font-mono uppercase text-[#9A9AA6]">Our Avg Price</p>
                  <p className="text-sm font-mono font-semibold text-emerald-400 mt-0.5">
                    {loc.avgOurPriceInr > 0 ? formatInr(loc.avgOurPriceInr) : '—'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-[#9A9AA6]">
                <span>Tracked Leads: {loc.enquiriesCount}</span>
                {loc.avgCompetitorPriceInr > 0 && (
                  <span className={diff >= 0 ? 'text-emerald-400' : 'text-amber-400'}>
                    {diff >= 0 ? `${formatInr(diff)} below market` : `${formatInr(Math.abs(diff))} above`}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
