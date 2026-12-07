import { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { MessageCircle, SearchX, Users, TrendingUp, ShoppingBag, Video } from 'lucide-react';
import { buildWhatsAppUrl, formatINR } from '../../utils/whatsapp.js';

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function AdminAnalyticsTab({ analytics, days, onChangeDays }) {
  const heatmapGrid = useMemo(() => {
    const map = new Map();
    (analytics?.peakHours || []).forEach((item) => {
      map.set(`${item.dayOfWeek}-${item.hour}`, item.count);
    });
    const maxCount = Math.max(1, ...(analytics?.peakHours || []).map((p) => p.count));
    return { map, maxCount };
  }, [analytics]);

  if (!analytics) {
    return (
      <div className="bg-ivory border border-sand rounded-card p-8 text-center text-stone">
        Loading analytics insights...
      </div>
    );
  }

  const {
    summary,
    dailySeries,
    topProducts,
    funnel,
    trafficSources,
    topSearches,
    zeroResultSearches,
    abandonedCarts,
    segments,
  } = analytics;

  const kpis = [
    { label: 'Unique Visitors', value: summary.uniqueVisitors, icon: Users },
    { label: 'Page Views', value: summary.totalPageViews, icon: TrendingUp },
    { label: 'Confirmed Orders', value: summary.totalOrders, icon: ShoppingBag },
    { label: 'Total Revenue', value: formatINR(summary.totalRevenue), icon: ShoppingBag },
    { label: 'Video Calls Booked', value: summary.bookedCallsCount, icon: Video },
    { label: 'Abandoned Carts', value: summary.abandonedCartsCount, icon: SearchX },
  ];

  const maxFunnel = Math.max(1, funnel[0]?.count || 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-charcoal">
            Storefront Intelligence &amp; Funnel
          </h2>
          <p className="text-sm text-stone">
            Real-time traffic attribution, search gaps, and WhatsApp retention segments.
          </p>
        </div>
        <select
          value={days}
          onChange={(e) => onChangeDays(Number(e.target.value))}
          className="px-3 py-2 rounded-btn bg-ivory border border-sand text-sm text-charcoal"
        >
          <option value={7}>Last 7 Days</option>
          <option value={14}>Last 14 Days</option>
          <option value={30}>Last 30 Days</option>
        </select>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-ivory border border-sand rounded-card p-4 shadow-card">
              <div className="flex items-center justify-between text-stone mb-2">
                <span className="text-xs font-medium uppercase tracking-wider">{kpi.label}</span>
                <Icon className="w-4 h-4" />
              </div>
              <div className="font-display text-2xl font-semibold text-charcoal">{kpi.value}</div>
            </div>
          );
        })}
      </div>

      {/* Visits vs Sales & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-ivory border border-sand rounded-card p-5 shadow-card">
          <h3 className="font-display text-base font-semibold text-charcoal mb-4">
            Daily Visits vs. Confirmed Orders
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6E6A64' }} />
                <YAxis tick={{ fontSize: 11, fill: '#6E6A64' }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="visits" name="Visits" stroke="#2C2520" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="orders" name="Orders" stroke="#1F7A4C" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-ivory border border-sand rounded-card p-5 shadow-card">
          <h3 className="font-display text-base font-semibold text-charcoal mb-4">
            Top Viewed &amp; Selling Bags
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6E6A64' }} interval={0} angle={-12} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11, fill: '#6E6A64' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="views" name="3D Views" fill="#2C2520" radius={[4, 4, 0, 0]} />
                <Bar dataKey="orders" name="Orders" fill="#1F7A4C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Funnel & Traffic Attribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-ivory border border-sand rounded-card p-5 shadow-card">
          <h3 className="font-display text-base font-semibold text-charcoal mb-4">
            Conversion Funnel
          </h3>
          <div className="space-y-3">
            {funnel.map((step) => {
              const pct = Math.min(100, Math.round((step.count / maxFunnel) * 100));
              return (
                <div key={step.key} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-charcoal">{step.stage}</span>
                    <span className="text-stone">{step.count}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-linen overflow-hidden">
                    <div
                      className="h-full rounded-full bg-espresso transition-all"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-ivory border border-sand rounded-card p-5 shadow-card">
          <h3 className="font-display text-base font-semibold text-charcoal mb-4">
            Traffic Sources
          </h3>
          <div className="space-y-2.5">
            {trafficSources.length === 0 ? (
              <p className="text-sm text-stone">No visits recorded in this window yet.</p>
            ) : (
              trafficSources.map((src) => (
                <div
                  key={src.source}
                  className="flex items-center justify-between py-2 border-b border-sand last:border-0 text-sm"
                >
                  <span className="font-medium text-charcoal">{src.source}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-linen text-charcoal text-xs font-medium">
                    {src.count} visits
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Search Intelligence */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-ivory border border-sand rounded-card p-5 shadow-card">
          <h3 className="font-display text-base font-semibold text-charcoal mb-3">
            Zero-Result Searches (Inventory Opportunities)
          </h3>
          <p className="text-xs text-stone mb-3">
            Exact keywords shoppers searched for that returned 0 products.
          </p>
          {zeroResultSearches.length === 0 ? (
            <p className="text-sm text-stone">No zero-result searches recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {zeroResultSearches.map((item) => (
                <div key={item.keyword} className="flex items-center justify-between text-sm bg-linen px-3 py-2 rounded-btn">
                  <span className="font-medium text-charcoal">&ldquo;{item.keyword}&rdquo;</span>
                  <span className="text-xs text-stone">{item.count} searches</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-ivory border border-sand rounded-card p-5 shadow-card">
          <h3 className="font-display text-base font-semibold text-charcoal mb-3">
            Top Searched Keywords
          </h3>
          {topSearches.length === 0 ? (
            <p className="text-sm text-stone">No searches recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {topSearches.map((s) => (
                <div key={s.keyword} className="flex items-center justify-between text-sm py-1.5 border-b border-sand last:border-0">
                  <span className="text-charcoal">{s.keyword}</span>
                  <span className="text-xs text-stone">
                    {s.count}× ({s.avgResults} avg results)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Peak Hours Heatmap */}
      <div className="bg-ivory border border-sand rounded-card p-5 shadow-card overflow-x-auto">
        <h3 className="font-display text-base font-semibold text-charcoal mb-1">
          Peak Shopping Hours Heatmap (UTC)
        </h3>
        <p className="text-xs text-stone mb-4">
          Spot high-traffic windows to schedule Live Video Call slots and WhatsApp broadcasts.
        </p>
        <div className="min-w-[640px] space-y-1">
          {DAYS_OF_WEEK.map((dayLabel, dayIdx) => (
            <div key={dayLabel} className="flex items-center gap-1">
              <span className="w-10 text-xs text-stone">{dayLabel}</span>
              <div className="grid grid-cols-24 gap-1 flex-1" style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}>
                {Array.from({ length: 24 }, (_, hour) => {
                  const count = heatmapGrid.map.get(`${dayIdx + 1}-${hour}`) || 0;
                  const opacity = count === 0 ? 0.08 : Math.min(1, 0.25 + (count / heatmapGrid.maxCount) * 0.75);
                  return (
                    <div
                      key={hour}
                      title={`${dayLabel} ${hour}:00 — ${count} visits`}
                      className="h-4 rounded-sm"
                      style={{ backgroundColor: `rgba(44, 37, 32, ${opacity})` }}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Retention Segments & Abandoned Carts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-ivory border border-sand rounded-card p-5 shadow-card">
          <h3 className="font-display text-base font-semibold text-charcoal mb-3">
            Booked Video Call (Did Not Buy Yet)
          </h3>
          {segments.bookedNotBought.length === 0 ? (
            <p className="text-sm text-stone">All recent call leads have converted or none pending.</p>
          ) : (
            <div className="space-y-2.5">
              {segments.bookedNotBought.map((lead, idx) => {
                const msg = `Hi ${lead.customerName}, thanks for joining our live video look for ${lead.productTitle}! Would you like us to reserve one before this batch sells out?`;
                return (
                  <div key={`${lead.customerPhone}-${idx}`} className="flex items-center justify-between gap-3 bg-linen p-3 rounded-btn">
                    <div>
                      <p className="text-sm font-medium text-charcoal">{lead.customerName}</p>
                      <p className="text-xs text-stone">
                        {lead.productTitle} • {lead.date} ({lead.timeSlot})
                      </p>
                    </div>
                    {lead.customerPhone && (
                      <a
                        href={buildWhatsAppUrl(lead.customerPhone, msg)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-btn bg-sage-emerald text-ivory text-xs font-medium shrink-0"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> Follow Up
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-ivory border border-sand rounded-card p-5 shadow-card">
          <h3 className="font-display text-base font-semibold text-charcoal mb-3">
            High Spenders &amp; Repeat Buyers
          </h3>
          <div className="space-y-2.5">
            {segments.highSpenders.length === 0 && segments.repeatBuyers.length === 0 ? (
              <p className="text-sm text-stone">Customer segments will populate as orders grow.</p>
            ) : (
              segments.highSpenders.map((cust) => {
                const msg = `Hi ${cust.customerName}! As a valued Novira collector, here is early access to our newest studio arrivals.`;
                return (
                  <div key={cust.customerPhone} className="flex items-center justify-between gap-3 bg-linen p-3 rounded-btn">
                    <div>
                      <p className="text-sm font-medium text-charcoal">
                        {cust.customerName} ({cust.orderCount} orders)
                      </p>
                      <p className="text-xs text-stone">
                        Lifetime Spent: {formatINR(cust.totalSpent)} • {cust.customerPhone}
                      </p>
                    </div>
                    <a
                      href={buildWhatsAppUrl(cust.customerPhone, msg)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-btn bg-espresso text-ivory text-xs font-medium shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> VIP Note
                    </a>
                  </div>
                );
              })
            )}
          </div>
          {abandonedCarts.length > 0 && (
            <div className="mt-4 pt-4 border-t border-sand">
              <p className="text-xs font-medium uppercase tracking-wider text-stone mb-2">
                Recent Abandoned Cart Sessions ({abandonedCarts.length})
              </p>
              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                {abandonedCarts.slice(0, 5).map((cart) => (
                  <div key={cart.sessionId} className="flex justify-between text-xs text-charcoal bg-alabaster px-2.5 py-1.5 rounded">
                    <span>{cart.productTitle}</span>
                    <span className="text-stone">{formatINR(cart.productPrice)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
