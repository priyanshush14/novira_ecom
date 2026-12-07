import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';

export default function Navbar({ onOpenSearch, onOpenVideoCall }) {
  const { lang, setLang, pickText, t } = useLanguage();
  const { totalCount, setIsCartOpen, wishlist } = useCart();
  const { settings } = useStore();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const banner = settings?.announcementBanner;

  return (
    <div className="sticky top-0 z-40">
      {/* Dynamic Announcement Banner from Admin Settings */}
      {banner?.enabled && (
        <div className="bg-espresso text-ivory text-xs py-2 px-4 text-center">
          <span>{pickText(banner.text)}</span>
          {banner.couponHint && (
            <span className="ml-2 px-2 py-0.5 rounded-full bg-ivory/15 font-mono text-[11px]">
              CODE: {banner.couponHint}
            </span>
          )}
        </div>
      )}

      <header className="bg-alabaster/95 backdrop-blur-md border-b border-sand">
        <div className="novira-container h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-1.5 rounded-btn text-charcoal"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link
              to="/"
              className="font-display text-xl md:text-2xl font-semibold tracking-[0.12em] text-charcoal"
            >
              {settings?.brandName || 'NOVIRA'}
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-charcoal">
            <a href="/#collection" className="hover:text-stone transition-colors">
              {t.nav.shopBags}
            </a>
            <a href="/#how-it-works" className="hover:text-stone transition-colors">
              {t.nav.howItWorks}
            </a>
            <button
              type="button"
              onClick={onOpenVideoCall}
              className="hover:text-stone transition-colors"
            >
              {t.nav.bookLiveLook}
            </button>
            <Link
              to="/track-order"
              className={`hover:text-stone transition-colors ${
                location.pathname === '/track-order' ? 'underline underline-offset-4' : ''
              }`}
            >
              {t.nav.trackOrder}
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Bilingual Toggle: English | हिंदी */}
            <div className="hidden sm:inline-flex items-center rounded-full border border-sand bg-ivory p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-full font-medium transition-colors ${
                  lang === 'en' ? 'bg-espresso text-ivory' : 'text-stone'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-2.5 py-1 rounded-full font-medium transition-colors ${
                  lang === 'hi' ? 'bg-espresso text-ivory' : 'text-stone'
                }`}
              >
                हिंदी
              </button>
            </div>

            {onOpenSearch && (
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Search"
                className="p-2 rounded-full hover:bg-linen text-charcoal"
              >
                <Search className="w-4 h-4" />
              </button>
            )}

            <a
              href="/#collection"
              title={`${t.nav.wishlist} (${wishlist.length})`}
              className="relative p-2 rounded-full hover:bg-linen text-charcoal"
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-espresso text-ivory text-[10px] flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </a>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ivory border border-sand text-xs font-medium text-charcoal hover:bg-linen"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {t.nav.cart} ({totalCount})
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-ivory border-t border-sand px-6 py-4 space-y-3 text-sm">
            <a
              href="/#collection"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-charcoal font-medium"
            >
              {t.nav.shopBags}
            </a>
            <a
              href="/#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-charcoal font-medium"
            >
              {t.nav.howItWorks}
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenVideoCall?.();
              }}
              className="block py-1.5 text-charcoal font-medium"
            >
              {t.nav.bookLiveLook}
            </button>
            <Link
              to="/track-order"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-charcoal font-medium"
            >
              {t.nav.trackOrder}
            </Link>
            <div className="flex items-center gap-2 pt-2 border-t border-sand">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-full text-xs border ${
                  lang === 'en' ? 'bg-espresso text-ivory border-espresso' : 'border-sand'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-3 py-1 rounded-full text-xs border ${
                  lang === 'hi' ? 'bg-espresso text-ivory border-espresso' : 'border-sand'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
