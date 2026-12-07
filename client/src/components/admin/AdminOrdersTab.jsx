import { useState } from 'react';
import { FileDown, MessageCircle } from 'lucide-react';
import api from '../../api/client.js';
import { buildWhatsAppUrl, formatINR } from '../../utils/whatsapp.js';
import { downloadGstInvoicePdf } from '../../utils/invoicePdf.js';

const ORDER_STATUSES = ['confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrdersTab({ orders, settings, onRefresh }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [trackingDrafts, setTrackingDrafts] = useState({});

  const updateOrder = async (orderId, payload) => {
    await api.put(`/orders/${orderId}/status`, payload);
    await onRefresh();
  };

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      o.orderNumber?.toLowerCase().includes(q) ||
      o.customerName?.toLowerCase().includes(q) ||
      o.customerPhone?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['all', ...ORDER_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize border ${
                statusFilter === st
                  ? 'bg-espresso text-ivory border-espresso'
                  : 'bg-ivory text-stone border-sand'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order ID, name, or phone..."
          className="w-full sm:w-72 px-3.5 py-2 rounded-btn bg-ivory border border-sand text-sm"
        />
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-ivory border border-sand rounded-card p-8 text-center text-stone">
            No orders match this filter.
          </div>
        ) : (
          filtered.map((order) => {
            const draft = trackingDrafts[order._id] ?? {
              trackingNumber: order.trackingNumber || '',
              trackingUrl: order.trackingUrl || '',
            };
            const whatsappUpdateMsg = `Hi ${order.customerName}! Update on your Novira order ${order.orderNumber}: Current status is *${order.status.toUpperCase()}*.${
              order.trackingUrl ? ` Track here: ${order.trackingUrl}` : ''
            }`;

            return (
              <div key={order._id} className="bg-ivory border border-sand rounded-card p-5 shadow-card space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-display text-base font-semibold text-charcoal">
                        {order.orderNumber}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-linen text-xs font-medium uppercase text-charcoal">
                        {order.status}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          order.paymentStatus === 'verified'
                            ? 'bg-emerald-50 text-sage-emerald'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        Payment: {order.paymentStatus}
                      </span>
                    </div>
                    <p className="text-sm text-charcoal mt-1">
                      {order.customerName} • {order.customerPhone}
                    </p>
                    {order.shippingAddress && (
                      <p className="text-xs text-stone">{order.shippingAddress}</p>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="font-display text-lg font-semibold text-charcoal">
                      {formatINR(order.totalAmount)}
                    </p>
                    <p className="text-xs text-stone">
                      {new Date(order.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="bg-alabaster rounded-btn p-3 space-y-1 text-sm">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="text-charcoal">
                        {item.title} {item.colorName ? `(${item.colorName})` : ''} × {item.quantity}
                      </span>
                      <span className="text-stone">{formatINR(item.lineTotal)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrder(order._id, { status: e.target.value })}
                      className="px-3 py-2 rounded-btn bg-linen border border-sand text-xs font-medium text-charcoal"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          Status: {st.toUpperCase()}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() =>
                        updateOrder(order._id, {
                          paymentStatus: order.paymentStatus === 'verified' ? 'pending' : 'verified',
                        })
                      }
                      className="px-3 py-2 rounded-btn border border-sand bg-ivory text-xs font-medium text-charcoal"
                    >
                      {order.paymentStatus === 'verified' ? 'Mark Unverified' : 'Verify Payment'}
                    </button>

                    <input
                      placeholder="Tracking URL"
                      value={draft.trackingUrl}
                      onChange={(e) =>
                        setTrackingDrafts((prev) => ({
                          ...prev,
                          [order._id]: { ...draft, trackingUrl: e.target.value },
                        }))
                      }
                      className="px-3 py-2 rounded-btn bg-linen border border-sand text-xs w-48"
                    />
                    <button
                      type="button"
                      onClick={() => updateOrder(order._id, draft)}
                      className="px-3 py-2 rounded-btn bg-espresso text-ivory text-xs font-medium"
                    >
                      Save Tracking
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadGstInvoicePdf(order, settings)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-btn border border-sand bg-ivory text-xs font-medium text-charcoal hover:bg-linen"
                    >
                      <FileDown className="w-3.5 h-3.5" /> GST Invoice PDF
                    </button>
                    <a
                      href={buildWhatsAppUrl(order.customerPhone, whatsappUpdateMsg)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-btn bg-sage-emerald text-ivory text-xs font-medium"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Notify Buyer
                    </a>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
