import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import api from '../../api/client.js';
import { useCart } from '../../context/CartContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { detectTrafficAttribution, getSessionId, trackEvent } from '../../utils/analytics.js';
import { buildCartWhatsAppMessage, buildWhatsAppUrl, formatINR } from '../../utils/whatsapp.js';

export default function CartDrawer() {
  const {
    items,
    totalCount,
    subtotal,
    discountAmount,
    totalPayable,
    coupon,
    couponError,
    setCoupon,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCouponCode,
  } = useCart();
  const { t } = useLanguage();
  const { settings } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    try {
      await applyCouponCode(couponInput.trim());
    } catch {
      // couponError is displayed from context
    }
  };

  const handleCompleteWhatsAppOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    let createdOrderNumber = '';

    try {
      const attribution = detectTrafficAttribution();
      trackEvent({
        eventType: 'whatsapp_order_initiated',
        metadata: { itemsCount: totalCount, totalAmount: totalPayable, customerName, customerPhone },
      });

      // Persist order to backend when customer details are entered so Admin & Order Tracking work seamlessly
      if (customerName.trim() && customerPhone.trim()) {
        const res = await api.post('/orders', {
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          shippingAddress: shippingAddress.trim(),
          items: items.map((i) => ({
            productId: i.productId,
            title: i.title,
            colorName: i.colorName,
            colorHex: i.colorHex,
            sizeLabel: i.sizeLabel,
            quantity: i.quantity,
          })),
          couponCode: coupon?.code || '',
          campaignUtm: attribution.utm,
          source: 'whatsapp_checkout',
          sessionId: getSessionId(),
        });
        createdOrderNumber = res.data.order?.orderNumber || '';
      }

      const msg = buildCartWhatsAppMessage({
        items,
        subtotal,
        discountAmount,
        couponCode: coupon?.code || '',
        total: totalPayable,
        orderNumber: createdOrderNumber,
      });

      const waUrl = buildWhatsAppUrl(settings?.whatsappBusinessNumber, msg);
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      if (createdOrderNumber) {
        clearCart();
        setIsCartOpen(false);
      }
    } catch (err) {
      console.error('Order checkout error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsCartOpen(false)}
          className="fixed inset-0 z-50 novira-modal-backdrop flex justify-end"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: [0.25, 1, 0.5, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-ivory border-l border-sand flex flex-col shadow-studio"
          >
            <div className="p-5 border-b border-sand flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-charcoal">
                {t.cart.header} ({totalCount})
              </h2>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 rounded-full hover:bg-linen text-stone"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-linen flex items-center justify-center text-stone">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-display text-lg font-semibold text-charcoal">
                    {t.cart.emptyHeadline}
                  </p>
                  <p className="text-sm text-stone mt-1">{t.cart.emptySubtext}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="px-5 py-2.5 rounded-btn bg-espresso text-ivory text-sm font-medium"
                >
                  {t.cart.emptyCta}
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex gap-3.5 p-3 rounded-card bg-alabaster border border-sand"
                    >
                      <img
                        src={item.imageUrl || 'https://placehold.co/120x140/F2EFE9/2C2520?text=NOVIRA'}
                        alt={item.title}
                        className="w-18 h-20 rounded-btn object-cover bg-linen shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-medium text-sm text-charcoal truncate">{item.title}</h4>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            className="text-stone hover:text-red-700"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {(item.colorName || item.sizeLabel) && (
                          <p className="text-xs text-stone mt-0.5">
                            {[item.colorName, item.sizeLabel].filter(Boolean).join(' • ')}
                          </p>
                        )}
                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center border border-sand rounded-btn bg-ivory">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, -1)}
                              className="p-1.5 text-charcoal"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-medium">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, 1)}
                              className="p-1.5 text-charcoal"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-charcoal">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Coupon Box */}
                  <div className="pt-2">
                    <p className="text-xs text-stone mb-1.5">{t.cart.couponPrompt}</p>
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder={t.cart.enterCode}
                        className="flex-1 px-3 py-2 rounded-btn bg-linen border border-sand text-xs uppercase"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-btn bg-espresso text-ivory text-xs font-medium"
                      >
                        {t.cart.apply}
                      </button>
                    </form>
                    {couponError && <p className="text-xs text-red-700 mt-1">{couponError}</p>}
                    {coupon && (
                      <div className="flex items-center justify-between text-xs text-sage-emerald mt-1.5">
                        <span>Coupon {coupon.code} applied!</span>
                        <button type="button" onClick={() => setCoupon(null)} className="underline">
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Checkout Details & Summary */}
                <form
                  onSubmit={handleCompleteWhatsAppOrder}
                  className="p-5 border-t border-sand bg-alabaster space-y-3"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      placeholder={t.cart.customerName}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="px-3 py-2 rounded-btn bg-ivory border border-sand text-xs"
                    />
                    <input
                      required
                      type="tel"
                      placeholder={t.cart.customerPhone}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="px-3 py-2 rounded-btn bg-ivory border border-sand text-xs"
                    />
                  </div>
                  <input
                    placeholder={t.cart.shippingAddress}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full px-3 py-2 rounded-btn bg-ivory border border-sand text-xs"
                  />

                  <div className="space-y-1 text-xs pt-1">
                    <div className="flex justify-between text-stone">
                      <span>{t.cart.itemsTotal}</span>
                      <span>{formatINR(subtotal)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-sage-emerald">
                        <span>{t.cart.discount}</span>
                        <span>-{formatINR(discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-stone">
                      <span>{t.cart.shipping}</span>
                      <span>{t.cart.free}</span>
                    </div>
                    <div className="flex justify-between text-sm font-semibold text-charcoal pt-1.5 border-t border-sand">
                      <span>{t.cart.totalPayable}</span>
                      <span>{formatINR(totalPayable)}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-btn bg-sage-emerald text-ivory text-sm font-medium hover:opacity-95 disabled:opacity-60"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {submitting ? 'Preparing Order...' : t.cart.checkoutBtn}
                  </button>
                </form>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
