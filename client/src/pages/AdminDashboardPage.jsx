import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  FolderTree,
  LogOut,
  PackageCheck,
  Settings,
  Store,
  Video,
} from 'lucide-react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import AdminAnalyticsTab from '../components/admin/AdminAnalyticsTab.jsx';
import AdminProductsTab from '../components/admin/AdminProductsTab.jsx';
import AdminCategoriesTab from '../components/admin/AdminCategoriesTab.jsx';
import AdminOrdersTab from '../components/admin/AdminOrdersTab.jsx';
import AdminVideoCallsTab from '../components/admin/AdminVideoCallsTab.jsx';
import AdminStorefrontTab from '../components/admin/AdminStorefrontTab.jsx';

const TABS = [
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'products', label: 'Products & 3D', icon: Boxes },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'orders', label: 'Orders & GST', icon: PackageCheck },
  { id: 'videocalls', label: 'Video Calls', icon: Video },
  { id: 'storefront', label: 'Storefront & Coupons', icon: Settings },
];

export default function AdminDashboardPage() {
  const { adminUser, loading, logout } = useAuth();
  const { refreshStore } = useStore();
  const [activeTab, setActiveTab] = useState('analytics');
  const [days, setDays] = useState(14);

  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [slots, setSlots] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [settings, setSettings] = useState(null);

  const loadAdminData = useCallback(async () => {
    if (!adminUser) return;
    try {
      const [
        analyticsRes,
        productsRes,
        lowStockRes,
        categoriesRes,
        ordersRes,
        slotsRes,
        couponsRes,
        settingsRes,
      ] = await Promise.all([
        api.get(`/analytics/dashboard?days=${days}`),
        api.get('/products?status=all'),
        api.get('/products/low-stock'),
        api.get('/categories?includeHidden=true'),
        api.get('/orders'),
        api.get('/video-calls'),
        api.get('/coupons'),
        api.get('/settings'),
      ]);
      setAnalytics(analyticsRes.data);
      setProducts(productsRes.data.products || []);
      setLowStockProducts(lowStockRes.data.products || []);
      setCategories(categoriesRes.data.categories || []);
      setOrders(ordersRes.data.orders || []);
      setSlots(slotsRes.data.slots || []);
      setCoupons(couponsRes.data.coupons || []);
      setSettings(settingsRes.data.settings || null);
      await refreshStore();
    } catch (err) {
      console.error('Admin data load error:', err);
    }
  }, [adminUser, days, refreshStore]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-alabaster flex items-center justify-center text-stone">
        Verifying admin session...
      </div>
    );
  }

  if (!adminUser) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <div className="min-h-screen bg-alabaster text-charcoal flex flex-col">
      <header className="bg-ivory border-b border-sand sticky top-0 z-30">
        <div className="novira-container h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-display text-xl font-semibold tracking-tight text-charcoal">
              NOVIRA
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-linen text-xs font-medium text-stone">
              Self-Serve Admin
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-btn border border-sand text-xs font-medium text-charcoal hover:bg-linen"
            >
              <Store className="w-3.5 h-3.5" /> View Storefront
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-btn bg-espresso text-ivory text-xs font-medium"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="novira-container flex gap-1 overflow-x-auto pb-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-btn text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-espresso text-ivory'
                    : 'text-stone hover:text-charcoal hover:bg-linen'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.id === 'products' && lowStockProducts.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-charcoal text-[10px] font-bold">
                    {lowStockProducts.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      <main className="novira-container py-8 flex-1">
        {activeTab === 'analytics' && (
          <AdminAnalyticsTab analytics={analytics} days={days} onChangeDays={setDays} />
        )}
        {activeTab === 'products' && (
          <AdminProductsTab
            products={products}
            categories={categories}
            lowStockProducts={lowStockProducts}
            onRefresh={loadAdminData}
          />
        )}
        {activeTab === 'categories' && (
          <AdminCategoriesTab categories={categories} onRefresh={loadAdminData} />
        )}
        {activeTab === 'orders' && (
          <AdminOrdersTab orders={orders} settings={settings} onRefresh={loadAdminData} />
        )}
        {activeTab === 'videocalls' && (
          <AdminVideoCallsTab slots={slots} onRefresh={loadAdminData} />
        )}
        {activeTab === 'storefront' && (
          <AdminStorefrontTab
            settings={settings}
            products={products}
            coupons={coupons}
            onRefresh={loadAdminData}
          />
        )}
      </main>
    </div>
  );
}
