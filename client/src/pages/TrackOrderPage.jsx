import { useState } from 'react';
import { CheckCircle2, ExternalLink, Package, Search, Truck } from 'lucide-react';
import api from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { formatINR } from '../utils/whatsapp.js';
import Navbar from '../components/storefront/Navbar.jsx';
import Footer from '../components/storefront/Footer.jsx';
import CartDrawer from '../components/storefront/CartDrawer.jsx';

const STAGES = ['confirmed', 'packed', 'shipped', 'delivered'];

export default function TrackOrderPage() {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    setOrders([]);

    try {
      const res = await api.get(`/orders/track?query=${encodeURIComponent(query.trim())}`);
      setOrders(res.data.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'No order found matching that Order ID or WhatsApp number.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-alabaster text-charcoal flex flex-col">
      <Navbar />

      <main className="flex-1 novira-container py-12 md:py-16">
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h1 className="font-display text-2xl md:text-3xl font-semibold text-charcoal">
              {t.trackOrder.title}
            </h1>
            <p className="text-sm md:text-base text-stone">{t.trackOrder.subtitle}</p>
          </div>

          <form
            onSubmit={handleTrack}
            className="bg-ivory border border-sand rounded-card p-3 flex flex-col sm:flex-row gap-2.5 shadow-card"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.trackOrder.placeholder}
                className="w-full pl-10 pr-4 py-3 rounded-btn bg-linen border border-sand text-sm text-charcoal"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="min-h-[48px] px-6 rounded-btn bg-espresso text-ivory text-sm font-medium hover:opacity-95 disabled:opacity-60"
            >
              {loading ? 'Checking...' : t.trackOrder.cta}
            </button>
          </form>

          {error && (
            <div className="p-4 rounded-card bg-red-50 border border-red-200 text-sm text-red-700 text-center">
              {error}
            </div>
          )}

          {orders.map((order) => {
            const currentIdx = Math.max(0, STAGES.indexOf(order.status));
            return (
              <div
                key={order._id}
                className="bg-ivory border border-sand rounded-card p-6 shadow-card space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-stone">Order ID</p>
                    <h2 className="font-display text-xl font-semibold text-charcoal">
                      {order.orderNumber}
                    </h2>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-charcoal">
                      {formatINR(order.totalAmount)}
                    </p>
                    <p className="text-xs text-stone">
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                </div>

                {/* 4 Milestone Progress */}
                <div className="space-y-4">
                  {STAGES.map((stageKey, idx) => {
                    const done = idx <= currentIdx && order.status !== 'cancelled';
                    const stageMeta = t.trackOrder.stages[stageKey];
                    return (
                      <div key={stageKey} className="flex items-start gap-3.5">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            done
                              ? 'bg-sage-emerald text-ivory'
                              : 'bg-linen text-stone border border-sand'
                          }`}
                        >
                          {stageKey === 'shipped' ? (
                            <Truck className="w-3.5 h-3.5" />
                          ) : stageKey === 'packed' ? (
                            <Package className="w-3.5 h-3.5" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              done ? 'text-charcoal' : 'text-stone'
                            }`}
                          >
                            {stageMeta.title}
                          </p>
                          <p className="text-xs text-stone">{stageMeta.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {order.trackingUrl && (
                  <a
                    href={order.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-btn bg-linen border border-sand text-xs font-medium text-charcoal hover:bg-sand/40"
                  >
                    Courier Tracking Link <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                <div className="pt-3 border-t border-sand space-y-1.5 text-sm">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="text-charcoal">
                        {item.title} {item.colorName ? `(${item.colorName})` : ''} × {item.quantity}
                      </span>
                      <span className="text-stone">{formatINR(item.lineTotal)}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}
