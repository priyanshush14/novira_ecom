import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { buildWhatsAppUrl } from '../../utils/whatsapp.js';

export default function Footer({ onOpenVideoCall }) {
  const { t } = useLanguage();
  const { settings } = useStore();

  const whatsappDirectUrl = buildWhatsAppUrl(
    settings?.whatsappBusinessNumber,
    'Hi Novira! 👋 I have a quick question about your bags.'
  );

  return (
    <footer className="bg-linen border-t border-sand text-charcoal">
      <div className="novira-container py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <span className="font-display text-lg font-semibold tracking-[0.12em]">
            {settings?.brandName || 'NOVIRA'}
          </span>
          <p className="text-sm text-stone leading-relaxed">{t.footer.brandDesc}</p>
        </div>

        <div className="space-y-2.5 text-sm">
          <h4 className="font-display font-semibold">{t.footer.shopHeading}</h4>
          <ul className="space-y-1.5 text-stone">
            <li>
              <a href="/#collection" className="hover:text-charcoal">
                All Bags
              </a>
            </li>
            <li>
              <a href="/#collection" className="hover:text-charcoal">
                Best Sellers
              </a>
            </li>
            <li>
              <a href="/#coming-soon" className="hover:text-charcoal">
                Coming Soon (Apparel &amp; Custom)
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <h4 className="font-display font-semibold">{t.footer.supportHeading}</h4>
          <ul className="space-y-1.5 text-stone">
            <li>
              <button type="button" onClick={onOpenVideoCall} className="hover:text-charcoal">
                Book a Video Call
              </button>
            </li>
            <li>
              <Link to="/track-order" className="hover:text-charcoal">
                Track Your Order
              </Link>
            </li>
            <li>
              <a href={whatsappDirectUrl} target="_blank" rel="noreferrer" className="hover:text-charcoal">
                Shipping &amp; Exchanges
              </a>
            </li>
            <li>
              <a href={whatsappDirectUrl} target="_blank" rel="noreferrer" className="hover:text-charcoal">
                Contact on WhatsApp
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <h4 className="font-display font-semibold">{t.footer.connectHeading}</h4>
          <ul className="space-y-1.5 text-stone">
            <li>Instagram ({settings?.instagramHandle || '@novira.official'})</li>
            <li>
              <a href={whatsappDirectUrl} target="_blank" rel="noreferrer" className="hover:text-charcoal underline">
                WhatsApp Direct
              </a>
            </li>
            <li className="pt-2">
              <Link to="/admin" className="text-xs text-stone/80 hover:text-charcoal">
                Studio Admin Login
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-sand py-4 text-center text-xs text-stone">
        © {new Date().getFullYear()} {settings?.brandName || 'NOVIRA'}. Thoughtfully crafted for everyday elegance.
      </div>
    </footer>
  );
}
