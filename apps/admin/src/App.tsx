import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Compass,
  Globe2,
  History,
  Layers,
  LifeBuoy,
  LogOut,
  Package,
  Percent,
  Printer,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { ActivityView } from './components/ActivityView';
import { AnalyticsView } from './components/AnalyticsView';
import { CatalogView } from './components/CatalogView';
import { CustomersView } from './components/CustomersView';
import { DiscountsView } from './components/DiscountsView';
import { InventoryView } from './components/InventoryView';
import { LocationsView } from './components/LocationsView';
import { LoginGate } from './components/LoginGate';
import { MarketIntelView } from './components/MarketIntelView';
import { OperationsView } from './components/OperationsView';
import { ProductionQueueView } from './components/ProductionQueueView';
import { SettingsView } from './components/SettingsView';
import {
  clearStoredSession,
  createBenchmark,
  createCampaign,
  createCatalogProduct,
  createDiscount,
  createMaterial,
  createQuoteOrder,
  deleteBenchmark,
  deleteCampaign,
  deleteCatalogProduct,
  deleteDiscount,
  deleteMaterial,
  fetchActivityLogs,
  fetchAnalytics,
  fetchBenchmarks,
  fetchCampaigns,
  fetchCatalog,
  fetchCustomers,
  fetchDiscounts,
  fetchLocations,
  fetchMaterials,
  fetchOverview,
  getArtworkDownloadUrl,
  loadStoredSession,
  reviewArtwork,
  toggleDiscount,
  updateCampaignStatus,
  updateCatalogProduct,
  updateMaterial,
  updateOrderStatus,
  verifySession,
  type AdminActivityLog,
  type AdminCustomerDirectoryItem,
  type AdminOverviewData,
  type AdminSession,
  type CampaignStatus,
  type CatalogProduct,
  type DiscountCode,
  type LocationDemandItem,
  type MarketAnalyticsReport,
  type MarketBenchmark,
  type MarketingCampaign,
  type MaterialItem,
  type OrderStatus,
} from './lib/api';

type NavTab =
  | 'analytics'
  | 'orders'
  | 'locations'
  | 'production'
  | 'products'
  | 'inventory'
  | 'customers'
  | 'cases'
  | 'discounts'
  | 'market'
  | 'activity'
  | 'settings';

const VALID_TABS = new Set<NavTab>([
  'analytics',
  'orders',
  'locations',
  'production',
  'products',
  'inventory',
  'customers',
  'cases',
  'discounts',
  'market',
  'activity',
  'settings',
]);

function readTabFromHash(): NavTab {
  const hash = window.location.hash.replace(/^#/, '') as NavTab;
  return VALID_TABS.has(hash) ? hash : 'analytics';
}

export default function App() {
  const [session, setSession] = useState<AdminSession | null>(() => loadStoredSession());
  const [verifying, setVerifying] = useState<boolean>(() => Boolean(loadStoredSession()));
  const [activeTab, setActiveTab] = useState<NavTab>(() => readTabFromHash());
  const [windowDays, setWindowDays] = useState(30);
  const [loading, setLoading] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const [analytics, setAnalytics] = useState<MarketAnalyticsReport | null>(null);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [customers, setCustomers] = useState<AdminCustomerDirectoryItem[]>([]);
  const [benchmarks, setBenchmarks] = useState<MarketBenchmark[]>([]);
  const [campaigns, setCampaigns] = useState<MarketingCampaign[]>([]);
  const [catalog, setCatalog] = useState<CatalogProduct[]>([]);
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [discounts, setDiscounts] = useState<DiscountCode[]>([]);
  const [activityLogs, setActivityLogs] = useState<AdminActivityLog[]>([]);
  const [locations, setLocations] = useState<LocationDemandItem[]>([]);

  useEffect(() => {
    const onHashChange = () => setActiveTab(readTabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selectTab = (tab: NavTab) => {
    setActiveTab(tab);
    if (window.location.hash !== `#${tab}`) {
      window.location.hash = tab;
    }
  };

  const handleLogout = useCallback(() => {
    clearStoredSession();
    setSession(null);
    setAnalytics(null);
    setOverview(null);
    setCustomers([]);
    setBenchmarks([]);
    setCampaigns([]);
    setCatalog([]);
    setMaterials([]);
    setDiscounts([]);
    setActivityLogs([]);
    setLocations([]);
  }, []);

  useEffect(() => {
    if (!session) {
      setVerifying(false);
      return;
    }
    let cancelled = false;
    verifySession(session.token)
      .then(() => {
        if (!cancelled) setVerifying(false);
      })
      .catch(() => {
        if (!cancelled) {
          handleLogout();
          setVerifying(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [session, handleLogout]);

  const loadAllData = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setBannerError(null);
    try {
      const [
        analyticsRes,
        overviewRes,
        customersRes,
        benchmarksRes,
        campaignsRes,
        catalogRes,
        materialsRes,
        discountsRes,
        activityRes,
        locationsRes,
      ] = await Promise.all([
        fetchAnalytics(session.token, windowDays, handleLogout),
        fetchOverview(session.token, handleLogout),
        fetchCustomers(session.token, handleLogout),
        fetchBenchmarks(session.token, handleLogout),
        fetchCampaigns(session.token, handleLogout),
        fetchCatalog(session.token, handleLogout).catch(() => [] as CatalogProduct[]),
        fetchMaterials(session.token, handleLogout).catch(() => [] as MaterialItem[]),
        fetchDiscounts(session.token, handleLogout).catch(() => [] as DiscountCode[]),
        fetchActivityLogs(session.token, handleLogout).catch(() => [] as AdminActivityLog[]),
        fetchLocations(session.token, handleLogout).catch(() => [] as LocationDemandItem[]),
      ]);
      setAnalytics(analyticsRes);
      setOverview(overviewRes);
      setCustomers(customersRes);
      setBenchmarks(benchmarksRes);
      setCampaigns(campaignsRes);
      setCatalog(catalogRes);
      setMaterials(materialsRes);
      setDiscounts(discountsRes);
      setActivityLogs(activityRes);
      setLocations(locationsRes);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to load admin telemetry.');
    } finally {
      setLoading(false);
    }
  }, [session, windowDays, handleLogout]);

  useEffect(() => {
    if (session && !verifying) {
      void loadAllData();
    }
  }, [session, verifying, loadAllData]);

  if (verifying) {
    return (
      <div className="min-h-screen bg-[#0B0B0E] flex items-center justify-center text-sm font-mono text-[#9A9AA6]">
        Verifying admin session…
      </div>
    );
  }

  if (!session) {
    return <LoginGate onSuccess={(s) => setSession(s)} />;
  }

  const navGroups: Array<{
    title: string;
    items: Array<{ id: NavTab; label: string; icon: React.ReactNode }>;
  }> = [
    {
      title: 'Market Intelligence',
      items: [
        { id: 'analytics', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
        { id: 'locations', label: 'Order Locations', icon: <Globe2 className="w-4 h-4" /> },
        { id: 'market', label: 'Competitors & ROI', icon: <Compass className="w-4 h-4" /> },
      ],
    },
    {
      title: 'Operations',
      items: [
        { id: 'orders', label: 'Orders', icon: <ShoppingBag className="w-4 h-4" /> },
        { id: 'production', label: 'Print Queue', icon: <Printer className="w-4 h-4" /> },
        { id: 'cases', label: 'Support & Leads', icon: <LifeBuoy className="w-4 h-4" /> },
      ],
    },
    {
      title: 'Catalog & Stock',
      items: [
        { id: 'products', label: 'Catalog', icon: <Package className="w-4 h-4" /> },
        { id: 'inventory', label: 'Materials', icon: <Layers className="w-4 h-4" /> },
        { id: 'discounts', label: 'Discounts', icon: <Percent className="w-4 h-4" /> },
      ],
    },
    {
      title: 'Accounts & System',
      items: [
        { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
        { id: 'activity', label: 'Activity', icon: <History className="w-4 h-4" /> },
        { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0E] text-[#F5F4F0] flex flex-col lg:flex-row">
      {/* Left Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#272730] bg-[#0F0F14]">
        <div className="h-16 px-5 border-b border-[#272730] flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-[#E8501F] flex items-center justify-center font-black text-white text-sm">
            S
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-tight truncate">Shree Admin</p>
            <p className="text-[10px] font-mono text-[#6E6E7A] truncate">Market Command Center</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="px-3 mb-1.5 text-[10px] font-mono uppercase tracking-[0.15em] text-[#6E6E7A]">
                {group.title}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                      activeTab === item.id
                        ? 'bg-[#E8501F] text-white'
                        : 'text-[#9A9AA6] hover:bg-[#1B1B22] hover:text-[#F5F4F0]'
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-[#272730] space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span className="truncate">{session.username}</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#272730] bg-[#131318] hover:bg-[#1B1B22] px-3 py-2 text-xs font-medium text-[#9A9AA6] hover:text-[#F5F4F0]"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 border-b border-[#272730] bg-[#0B0B0E]/95 backdrop-blur-md">
        <div className="px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-[#E8501F] flex items-center justify-center font-black text-white text-xs">
              S
            </div>
            <span className="text-sm font-bold">Shree Admin</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 rounded-lg border border-[#272730] px-2.5 py-1.5 text-xs text-[#9A9AA6]"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
        <div className="px-4 py-2 border-t border-[#272730] flex items-center gap-1.5 overflow-x-auto">
          {navGroups.flatMap((g) => g.items).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs whitespace-nowrap ${
                activeTab === item.id ? 'bg-[#E8501F] text-white font-semibold' : 'text-[#9A9AA6]'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 lg:pl-64">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {bannerError && (
            <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
              {bannerError}
            </div>
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              report={analytics}
              loading={loading}
              windowDays={windowDays}
              onChangeWindowDays={setWindowDays}
              onRefresh={() => void loadAllData()}
            />
          )}

          {activeTab === 'locations' && <LocationsView locations={locations} />}

          {activeTab === 'market' && (
            <MarketIntelView
              benchmarks={benchmarks}
              campaigns={campaigns}
              onCreateBenchmark={async (input) => {
                const created = await createBenchmark(session.token, input, handleLogout);
                setBenchmarks((prev) => [created, ...prev]);
              }}
              onDeleteBenchmark={async (id) => {
                await deleteBenchmark(session.token, id, handleLogout);
                setBenchmarks((prev) => prev.filter((b) => b.id !== id));
              }}
              onCreateCampaign={async (input) => {
                const created = await createCampaign(session.token, input, handleLogout);
                setCampaigns((prev) => [created, ...prev]);
              }}
              onUpdateCampaignStatus={async (id, status: CampaignStatus) => {
                const updated = await updateCampaignStatus(session.token, id, status, handleLogout);
                setCampaigns((prev) => prev.map((c) => (c.id === id ? updated : c)));
              }}
              onDeleteCampaign={async (id) => {
                await deleteCampaign(session.token, id, handleLogout);
                setCampaigns((prev) => prev.filter((c) => c.id !== id));
              }}
            />
          )}

          {activeTab === 'orders' && (
            <OperationsView
              key="orders"
              overview={overview}
              initialSubTab="orders"
              onCreateQuote={async (input) => {
                await createQuoteOrder(session.token, input, handleLogout);
                await loadAllData();
              }}
              onUpdateOrder={async (orderId, patch: { status: OrderStatus; trackingCode?: string }) => {
                await updateOrderStatus(session.token, orderId, patch, handleLogout);
                await loadAllData();
              }}
              onReviewArtwork={async (artworkId, patch) => {
                await reviewArtwork(session.token, artworkId, patch, handleLogout);
                await loadAllData();
              }}
              onDownloadArtwork={async (artworkId) => {
                const url = await getArtworkDownloadUrl(session.token, artworkId, handleLogout);
                window.open(url, '_blank', 'noopener,noreferrer');
              }}
            />
          )}

          {activeTab === 'production' && (
            <ProductionQueueView
              orders={overview?.orders ?? []}
              onAdvanceOrder={async (orderId, nextStatus) => {
                await updateOrderStatus(session.token, orderId, { status: nextStatus }, handleLogout);
                await loadAllData();
              }}
            />
          )}

          {activeTab === 'cases' && (
            <OperationsView
              key="cases"
              overview={overview}
              initialSubTab="enquiries"
              onCreateQuote={async (input) => {
                await createQuoteOrder(session.token, input, handleLogout);
                await loadAllData();
              }}
              onUpdateOrder={async (orderId, patch: { status: OrderStatus; trackingCode?: string }) => {
                await updateOrderStatus(session.token, orderId, patch, handleLogout);
                await loadAllData();
              }}
              onReviewArtwork={async (artworkId, patch) => {
                await reviewArtwork(session.token, artworkId, patch, handleLogout);
                await loadAllData();
              }}
              onDownloadArtwork={async (artworkId) => {
                const url = await getArtworkDownloadUrl(session.token, artworkId, handleLogout);
                window.open(url, '_blank', 'noopener,noreferrer');
              }}
            />
          )}

          {activeTab === 'products' && (
            <CatalogView
              products={catalog}
              onCreate={async (input) => {
                const created = await createCatalogProduct(session.token, input, handleLogout);
                setCatalog((prev) => [...prev, created]);
              }}
              onToggleActive={async (id, active) => {
                const updated = await updateCatalogProduct(session.token, id, { active }, handleLogout);
                setCatalog((prev) => prev.map((p) => (p.id === id ? updated : p)));
              }}
              onDelete={async (id) => {
                await deleteCatalogProduct(session.token, id, handleLogout);
                setCatalog((prev) => prev.filter((p) => p.id !== id));
              }}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryView
              materials={materials}
              onCreate={async (input) => {
                const created = await createMaterial(session.token, input, handleLogout);
                setMaterials((prev) => [...prev, created]);
              }}
              onAdjustStock={async (id, nextQty) => {
                const updated = await updateMaterial(session.token, id, { stockQty: nextQty }, handleLogout);
                setMaterials((prev) => prev.map((m) => (m.id === id ? updated : m)));
              }}
              onDelete={async (id) => {
                await deleteMaterial(session.token, id, handleLogout);
                setMaterials((prev) => prev.filter((m) => m.id !== id));
              }}
            />
          )}

          {activeTab === 'discounts' && (
            <DiscountsView
              discounts={discounts}
              onCreate={async (input) => {
                const created = await createDiscount(session.token, input, handleLogout);
                setDiscounts((prev) => [created, ...prev]);
              }}
              onToggle={async (id, active) => {
                const updated = await toggleDiscount(session.token, id, active, handleLogout);
                setDiscounts((prev) => prev.map((d) => (d.id === id ? updated : d)));
              }}
              onDelete={async (id) => {
                await deleteDiscount(session.token, id, handleLogout);
                setDiscounts((prev) => prev.filter((d) => d.id !== id));
              }}
            />
          )}

          {activeTab === 'customers' && <CustomersView customers={customers} />}

          {activeTab === 'activity' && <ActivityView logs={activityLogs} />}

          {activeTab === 'settings' && <SettingsView session={session} />}
        </div>
      </main>
    </div>
  );
}
