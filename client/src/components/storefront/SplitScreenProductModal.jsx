import { lazy, Suspense, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Share2,
  ShoppingBag,
  Star,
  Video,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { shouldDefaultToPhotoFallback, supportsWebGL } from '../../utils/device.js';
import { buildProductWhatsAppMessage, buildWhatsAppUrl, formatINR } from '../../utils/whatsapp.js';
import { trackEvent } from '../../utils/analytics.js';

const LazyProductThreeStage = lazy(() => import('../three/ProductThreeStage.jsx'));

export default function SplitScreenProductModal({ product, onClose, onBookVideoCall }) {
  const { pickText, t } = useLanguage();
  const { addToCart, wishlist, toggleWishlist } = useCart();
  const { settings } = useStore();

  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [viewMode, setViewMode] = useState(() =>
    shouldDefaultToPhotoFallback() || !supportsWebGL() ? 'photos' : '3d'
  );
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedColorIdx(0);
    setSelectedSizeIdx(0);
    setActivePhotoIdx(0);
    setViewMode(shouldDefaultToPhotoFallback() || !supportsWebGL() ? 'photos' : '3d');

    trackEvent({
      eventType: 'product_click_3d',
      productId: product._id,
      categoryId: product.category?._id || null,
    });
  }, [product]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!product) return null;

  const colors = product.colorVariants || [];
  const sizes = product.sizeVariants || [];
  const selectedColor = colors[selectedColorIdx] || null;
  const selectedSize = sizes[selectedSizeIdx] || null;

  const basePrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const finalPrice = basePrice + (selectedSize?.priceDelta || 0);
  const isWishlisted = wishlist.includes(product._id);
  const photos = product.images?.length
    ? product.images
    : [{ url: 'https://placehold.co/800x900/F2EFE9/2C2520?text=NOVIRA', alt: pickText(product.title) }];

  const whatsappHref = buildWhatsAppUrl(
    settings?.whatsappBusinessNumber,
    buildProductWhatsAppMessage({
      productTitle: pickText(product.title),
      colorName: pickText(selectedColor?.name),
      sizeLabel: selectedSize?.label || '',
      price: finalPrice,
    })
  );

  const handleToggleView = (mode) => {
    setViewMode(mode);
    if (mode === 'photos') {
      trackEvent({ eventType: 'product_photo_toggle', productId: product._id });
    }
  };

  const handleSelectColor = (idx) => {
    setSelectedColorIdx(idx);
    const linkedImg = colors[idx]?.imageIndex;
    if (typeof linkedImg === 'number' && photos[linkedImg]) {
      setActivePhotoIdx(linkedImg);
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/?product=${product.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: pickText(product.title), url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const handleWhatsAppDirect = () => {
    trackEvent({
      eventType: 'whatsapp_order_initiated',
      productId: product._id,
      metadata: { productTitle: product.title?.en, totalAmount: finalPrice },
    });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 novira-modal-backdrop flex items-end md:items-center justify-center md:p-6"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ duration: 0.25, ease: [0.25, 1, 0.5, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-modal h-[90vh] md:h-[82vh] bg-ivory border border-sand rounded-t-2xl md:rounded-card shadow-studio overflow-hidden flex flex-col md:flex-row"
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
            className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-ivory/90 border border-sand flex items-center justify-center text-charcoal hover:bg-linen"
          >
            <X className="w-4 h-4" />
          </button>

          {/* LEFT PANEL: 55% Desktop / Top 45% Mobile — Interactive 3D Stage & 4-Photo Fallback */}
          <div className="relative w-full md:w-[55%] h-[45%] md:h-full bg-linen border-b md:border-b-0 md:border-r border-sand flex flex-col">
            {viewMode === '3d' ? (
              <Suspense
                fallback={
                  <div className="w-full h-full flex items-center justify-center text-sm text-stone">
                    Loading Interactive 3D Studio...
                  </div>
                }
              >
                <LazyProductThreeStage
                  modelUrl={product.model3d?.url || ''}
                  proceduralShape={product.model3d?.proceduralShape || 'tote'}
                  colorHex={selectedColor?.hex || '#C8B8A2'}
                />
              </Suspense>
            ) : (
              <div className="relative w-full h-full flex items-center justify-center bg-linen">
                <img
                  src={photos[activePhotoIdx]?.url}
                  alt={pickText(product.title)}
                  className="w-full h-full object-cover"
                />
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setActivePhotoIdx((i) => (i - 1 + photos.length) % photos.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-ivory/90 border border-sand flex items-center justify-center text-charcoal"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePhotoIdx((i) => (i + 1) % photos.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-ivory/90 border border-sand flex items-center justify-center text-charcoal"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Helper Pill & 3D | 4 Photos Toggle */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              {viewMode === '3d' ? (
                <span className="px-3 py-1.5 rounded-full bg-ivory/90 border border-sand text-[11px] font-medium text-charcoal shadow-sm">
                  {t.modal.helperPill}
                </span>
              ) : (
                <div className="flex gap-1.5 pointer-events-auto">
                  {photos.map((ph, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      className={`w-10 h-10 rounded-btn overflow-hidden border-2 ${
                        activePhotoIdx === idx ? 'border-espresso' : 'border-ivory/70'
                      }`}
                    >
                      <img src={ph.url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="inline-flex rounded-full bg-ivory/95 border border-sand p-0.5 shadow-sm pointer-events-auto">
                <button
                  type="button"
                  onClick={() => handleToggleView('3d')}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    viewMode === '3d' ? 'bg-espresso text-ivory' : 'text-charcoal'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" /> 3D View
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleView('photos')}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    viewMode === 'photos' ? 'bg-espresso text-ivory' : 'text-charcoal'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" /> {photos.length} Photos
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: 45% Desktop / Bottom 55% Mobile — Details & Actions */}
          <div className="w-full md:w-[45%] h-[55%] md:h-full overflow-y-auto p-5 md:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-stone">
                  {pickText(product.category?.name) || 'Novira Studio'}
                </p>
                <h2 className="font-display text-xl md:text-2xl font-semibold text-charcoal mt-1">
                  {pickText(product.title)}
                </h2>
                <div className="flex flex-wrap items-baseline gap-2.5 mt-2">
                  <span className="font-display text-xl font-semibold text-charcoal">
                    {formatINR(finalPrice)}
                  </span>
                  {product.discountPrice > 0 && product.discountPrice < product.price && (
                    <span className="text-sm text-stone line-through">{formatINR(product.price)}</span>
                  )}
                  <span className="text-xs text-stone">{t.modal.inclusiveTaxes}</span>
                </div>

                <div className="flex items-center gap-1.5 mt-2 text-xs text-charcoal">
                  <div className="flex text-amber-500">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="font-medium">{product.ratingAverage || 4.9}</span>
                  <span className="text-stone">
                    ({product.ratingCount || 42} {t.modal.verifiedBuyers})
                  </span>
                </div>
              </div>

              <p className="text-sm text-stone leading-relaxed">
                {pickText(product.description) || pickText(product.subtitle)}
              </p>

              {/* Color Swatches */}
              {colors.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-charcoal">
                    Color: <span className="text-stone">{pickText(selectedColor?.name)}</span>
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {colors.map((cv, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectColor(idx)}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${
                          selectedColorIdx === idx
                            ? 'border-espresso bg-linen text-charcoal'
                            : 'border-sand bg-ivory text-stone hover:border-stone'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-sand"
                          style={{ backgroundColor: cv.hex }}
                        />
                        {pickText(cv.name)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Variants if present */}
              {sizes.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-charcoal">Size</p>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((sv, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedSizeIdx(idx)}
                        className={`px-3 py-1.5 rounded-btn border text-xs font-medium ${
                          selectedSizeIdx === idx
                            ? 'border-espresso bg-espresso text-ivory'
                            : 'border-sand bg-ivory text-charcoal'
                        }`}
                      >
                        {sv.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Highlights */}
              {product.highlights?.length > 0 && (
                <ul className="space-y-1.5 pt-1 text-sm text-charcoal">
                  {product.highlights.map((h, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-sage-emerald shrink-0 mt-0.5" />
                      <span>{pickText(h)}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Customer Photo Reviews */}
              {product.reviews?.length > 0 && (
                <div className="pt-3 border-t border-sand space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone">
                    Verified Reviews
                  </p>
                  {product.reviews.slice(0, 2).map((rev, idx) => (
                    <div key={idx} className="p-3 rounded-btn bg-alabaster border border-sand text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-charcoal">{rev.customerName}</span>
                        <span className="text-amber-600">{'★'.repeat(rev.rating)}</span>
                      </div>
                      <p className="text-stone">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sticky Action Footer */}
            <div className="space-y-2.5 pt-4 border-t border-sand bg-ivory">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  onClick={handleWhatsAppDirect}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-btn bg-sage-emerald text-ivory text-sm font-medium hover:opacity-95"
                >
                  <MessageCircle className="w-4 h-4" /> {t.modal.orderWhatsApp}
                </a>
                <button
                  type="button"
                  disabled={product.status === 'out_of_stock'}
                  onClick={() => {
                    addToCart(product, { colorVariant: selectedColor, sizeVariant: selectedSize });
                    onClose();
                  }}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-btn border border-espresso text-espresso text-sm font-medium hover:bg-linen disabled:opacity-50"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {product.status === 'out_of_stock' ? t.modal.outOfStock : t.modal.addToCart}
                </button>
              </div>

              <button
                type="button"
                onClick={() => onBookVideoCall(product, pickText(selectedColor?.name))}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-btn bg-espresso text-ivory text-sm font-medium hover:opacity-95"
              >
                <Video className="w-4 h-4" /> {t.modal.bookVideoCall}
              </button>

              <div className="flex items-center justify-between pt-1 text-xs text-stone">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product._id)}
                  className="inline-flex items-center gap-1.5 hover:text-charcoal"
                >
                  <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-espresso text-espresso' : ''}`} />
                  {isWishlisted ? t.modal.savedWishlist : t.modal.saveWishlist}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 hover:text-charcoal"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  {copiedShare ? 'Link Copied!' : 'Share'}
                </button>
              </div>

              <div className="text-[11px] text-stone flex flex-wrap gap-x-3 gap-y-1 pt-1">
                <span>• {t.modal.dispatchNote}</span>
                <span>• {t.modal.exchangeNote}</span>
                <span>• {t.modal.helpNote}</span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
