import { Box } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { formatINR } from '../../utils/whatsapp.js';

export default function ProductCard({ product, onSelect }) {
  const { pickText, t } = useLanguage();
  const displayPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const primaryImage =
    product.images?.[0]?.url || 'https://placehold.co/600x720/F2EFE9/2C2520?text=NOVIRA';

  return (
    <article
      onClick={() => onSelect(product)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product);
        }
      }}
      className="group cursor-pointer flex flex-col focus:outline-none"
    >
      {/* Pure Minimalist Zoom Frame (scale 1.06, 400ms cubic-bezier(0.25,1,0.5,1), zero cluttered overlays) */}
      <div className="novira-card-image-wrap relative aspect-[4/5] border border-sand">
        <img
          src={primaryImage}
          alt={pickText(product.title)}
          loading="lazy"
          className="novira-card-image w-full h-full object-cover"
        />
        {product.badge && (
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-ivory/90 text-charcoal text-[11px] font-medium uppercase tracking-wider border border-sand">
            {product.badge}
          </span>
        )}
        {product.status === 'out_of_stock' && (
          <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-charcoal text-ivory text-[11px] font-medium uppercase tracking-wider">
            {t.modal.outOfStock}
          </span>
        )}
      </div>

      <div className="pt-3.5 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-base font-semibold text-charcoal leading-snug">
            {pickText(product.title)}
          </h3>
          <div className="text-right shrink-0">
            <span className="font-medium text-charcoal text-sm">{formatINR(displayPrice)}</span>
            {product.discountPrice > 0 && product.discountPrice < product.price && (
              <span className="block text-xs text-stone line-through">{formatINR(product.price)}</span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-center gap-1.5">
            {(product.colorVariants || []).slice(0, 4).map((cv, idx) => (
              <span
                key={idx}
                title={pickText(cv.name)}
                className="w-3.5 h-3.5 rounded-full border border-sand"
                style={{ backgroundColor: cv.hex }}
              />
            ))}
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-stone group-hover:text-charcoal transition-colors">
            <Box className="w-3.5 h-3.5" /> {t.collection.quickViewCta}
          </span>
        </div>
      </div>
    </article>
  );
}
