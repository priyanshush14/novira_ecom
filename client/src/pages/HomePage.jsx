import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, MessageCircle, Search, Sparkles, Video, X } from 'lucide-react';
import api from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { trackEvent } from '../utils/analytics.js';
import { shouldDefaultToPhotoFallback, supportsWebGL } from '../utils/device.js';
import { formatINR } from '../utils/whatsapp.js';
import Navbar from '../components/storefront/Navbar.jsx';
import Footer from '../components/storefront/Footer.jsx';
import ProductCard from '../components/storefront/ProductCard.jsx';
import SplitScreenProductModal from '../components/storefront/SplitScreenProductModal.jsx';
import VideoCallModal from '../components/storefront/VideoCallModal.jsx';
import CartDrawer from '../components/storefront/CartDrawer.jsx';
import PrivacyBanner from '../components/storefront/PrivacyBanner.jsx';

const LazyProductThreeStage = lazy(() => import('../components/three/ProductThreeStage.jsx'));

export default function HomePage() {
  const { pickText, t } = useLanguage();
  const { settings, categories } = useStore();

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [showSearchBar, setShowSearchBar] = useState(false);

  const [activeModalProduct, setActiveModalProduct] = useState(null);
  const [videoModalState, setVideoModalState] = useState({
    open: false,
    product: null,
    colorSelected: '',
  });

  const [heroColorIdx, setHeroColorIdx] = useState(0);
  const [hero3dEnabled, setHero3dEnabled] = useState(
    () => !shouldDefaultToPhotoFallback() && supportsWebGL()
  );

  const searchLogTimerRef = useRef(null);

  useEffect(() => {
    trackEvent({ eventType: 'page_view' });
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      if (selectedColor) params.set('color', selectedColor);
      params.set('sort', sortBy);

      const res = await api.get(`/products?${params.toString()}`);
      const list = res.data.products || [];
      setProducts(list);

      if (searchQuery.trim()) {
        clearTimeout(searchLogTimerRef.current);
        searchLogTimerRef.current = setTimeout(() => {
          trackEvent({
            eventType: list.length === 0 ? 'zero_result_search' : 'search',
            searchQuery: searchQuery.trim(),
            searchResultsCount: list.length,
          });
        }, 600);
      }
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoadingProducts(false);
    }
  }, [selectedCategory, searchQuery, selectedColor, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Support deep-link ?product=slug
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get('product');
    if (!slug || products.length === 0) return;
    const match = products.find((p) => p.slug === slug);
    if (match) setActiveModalProduct(match);
  }, [products]);

  const heroProduct = useMemo(() => {
    if (settings?.heroProduct) return settings.heroProduct;
    return products.find((p) => p.isFeaturedHero) || products[0] || null;
  }, [settings, products]);

  const heroColor = heroProduct?.colorVariants?.[heroColorIdx] || heroProduct?.colorVariants?.[0];

  const availableColorFilters = useMemo(() => {
    const seen = new Set();
    products.forEach((p) => {
      (p.colorVariants || []).forEach((cv) => {
        if (cv.name?.en) seen.add(cv.name.en);
      });
    });
    return Array.from(seen);
  }, [products]);

  const comingSoonCategories = useMemo(
    () => categories.filter((c) => c.isComingSoon),
    [categories]
  );

  const openVideoCall = (product = null, colorSelected = '') => {
    setActiveModalProduct(null);
    setVideoModalState({ open: true, product, colorSelected });
  };

  return (
    <div className="min-h-screen bg-alabaster text-charcoal flex flex-col">
      <Navbar
        onOpenSearch={() => {
          setShowSearchBar((v) => !v);
          document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenVideoCall={() => openVideoCall(heroProduct, pickText(heroColor?.name))}
      />

      <main className="flex-1">
        {/* HERO SECTION (3D Showcase) */}
        <section className="novira-container py-10 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-stone">
                {t.hero.eyebrow}
              </p>
              <h1 className="font-display text-[28px] sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.02em] leading-[1.15] text-charcoal">
                {t.hero.headline}
              </h1>
              <p className="text-base text-stone leading-relaxed max-w-xl">
                {t.hero.subheadline}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#collection"
                  className="min-h-[48px] inline-flex items-center justify-center px-6 rounded-btn bg-espresso text-ivory text-[15px] font-medium hover:opacity-95 transition-opacity"
                >
                  {t.hero.primaryCta}
                </a>
                <button
                  type="button"
                  onClick={() => openVideoCall(heroProduct, pickText(heroColor?.name))}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 rounded-btn bg-ivory border border-sand text-charcoal text-[15px] font-medium hover:bg-linen transition-colors"
                >
                  <Video className="w-4 h-4" /> {t.hero.secondaryCta}
                </button>
              </div>

              <p className="text-xs text-stone pt-1">{t.hero.trustLine}</p>
            </div>

            {/* Interactive 3D Hero Stage */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] sm:aspect-[5/4] rounded-card overflow-hidden border border-sand bg-linen shadow-card">
                {hero3dEnabled ? (
                  <Suspense
                    fallback={
                      <div className="w-full h-full flex items-center justify-center text-sm text-stone">
                        Loading 3D Studio Stage...
                      </div>
                    }
                  >
                    <LazyProductThreeStage
                      modelUrl={heroProduct?.model3d?.url || ''}
                      proceduralShape={heroProduct?.model3d?.proceduralShape || 'tote'}
                      colorHex={heroColor?.hex || '#C8B8A2'}
                    />
                  </Suspense>
                ) : (
                  <div className="relative w-full h-full">
                    <img
                      src={
                        heroProduct?.images?.[0]?.url ||
                        'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=80'
                      }
                      alt={pickText(heroProduct?.title) || 'Novira Signature Bag'}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setHero3dEnabled(true)}
                      className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-ivory/95 border border-sand text-xs font-medium text-charcoal shadow-sm"
                    >
                      <Box className="w-3.5 h-3.5" /> {t.modal.switchTo3d}
                    </button>
                  </div>
                )}

                {heroProduct && (
                  <div className="absolute bottom-4 left-4 right-4 sm:right-auto bg-ivory/95 backdrop-blur-sm border border-sand rounded-card p-3.5 flex items-center justify-between gap-4 shadow-sm">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-stone">
                        Featured in 3D
                      </p>
                      <p className="font-display text-sm font-semibold text-charcoal">
                        {pickText(heroProduct.title)} •{' '}
                        {formatINR(
                          heroProduct.discountPrice > 0
                            ? heroProduct.discountPrice
                            : heroProduct.price
                        )}
                      </p>
                      {heroProduct.colorVariants?.length > 0 && (
                        <div className="flex items-center gap-1.5 mt-1.5">
                          {heroProduct.colorVariants.map((cv, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setHeroColorIdx(idx)}
                              title={pickText(cv.name)}
                              className={`w-4 h-4 rounded-full border ${
                                heroColorIdx === idx ? 'ring-2 ring-espresso ring-offset-1' : 'border-sand'
                              }`}
                              style={{ backgroundColor: cv.hex }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveModalProduct(heroProduct)}
                      className="px-3.5 py-2 rounded-btn bg-espresso text-ivory text-xs font-medium shrink-0"
                    >
                      Inspect
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* VALUE PROPOSITION STRIP */}
        <section id="how-it-works" className="bg-linen border-y border-sand py-10 md:py-12">
          <div className="novira-container grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {t.valueProps.map((prop, idx) => {
              const Icons = [Box, Video, MessageCircle];
              const Icon = Icons[idx % Icons.length];
              return (
                <div key={prop.title} className="bg-ivory border border-sand rounded-card p-6 space-y-2.5">
                  <div className="w-10 h-10 rounded-full bg-linen flex items-center justify-center text-espresso">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-charcoal">{prop.title}</h3>
                  <p className="text-sm text-stone leading-relaxed">{prop.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* FEATURED COLLECTION & DYNAMIC CATEGORY GRID */}
        <section id="collection" className="novira-container py-14 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-[22px] md:text-[28px] font-semibold text-charcoal">
                {t.collection.sectionTitle}
              </h2>
              <p className="text-stone text-sm md:text-base mt-1">
                {t.collection.sectionSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {showSearchBar || searchQuery ? (
                <div className="relative">
                  <Search className="w-4 h-4 text-stone absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.nav.searchPlaceholder}
                    className="pl-9 pr-8 py-2 rounded-btn bg-ivory border border-sand text-sm text-charcoal w-60"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSearchBar(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-btn bg-ivory border border-sand text-xs font-medium text-charcoal"
                >
                  <Search className="w-3.5 h-3.5" /> Search
                </button>
              )}

              {availableColorFilters.length > 0 && (
                <select
                  value={selectedColor}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="px-3 py-2 rounded-btn bg-ivory border border-sand text-xs text-charcoal"
                >
                  <option value="">{t.collection.allColors}</option>
                  {availableColorFilters.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 rounded-btn bg-ivory border border-sand text-xs text-charcoal"
              >
                <option value="newest">{t.collection.sortNewest}</option>
                <option value="popular">{t.collection.sortPopular}</option>
                <option value="price_asc">{t.collection.sortPriceAsc}</option>
                <option value="price_desc">{t.collection.sortPriceDesc}</option>
              </select>
            </div>
          </div>

          {/* Dynamic Category Pills from Admin */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-espresso text-ivory border-espresso'
                  : 'bg-ivory text-charcoal border-sand hover:bg-linen'
              }`}
            >
              {t.collection.allCategories}
            </button>
            {categories
              .filter((c) => !c.isComingSoon)
              .map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors ${
                    selectedCategory === cat.slug
                      ? 'bg-espresso text-ivory border-espresso'
                      : 'bg-ivory text-charcoal border-sand hover:bg-linen'
                  }`}
                >
                  {pickText(cat.name)}
                </button>
              ))}
          </div>

          {/* Product Grid: 3 cols desktop, 2 cols tablet, 1/2 mobile */}
          {loadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="aspect-[4/5] rounded-card bg-linen animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-ivory border border-sand rounded-card p-10 text-center space-y-3">
              <p className="text-stone text-sm">{t.collection.noResults}</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setSelectedColor('');
                }}
                className="px-4 py-2 rounded-btn bg-espresso text-ivory text-xs font-medium"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onSelect={(p) => setActiveModalProduct(p)}
                />
              ))}
            </div>
          )}
        </section>

        {/* THE TRUST BANNER (Video Call Feature Highlight) */}
        <section className="novira-container pb-14">
          <div className="bg-espresso text-ivory rounded-card p-8 md:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-ivory/75">
                <Video className="w-4 h-4" /> Live Founder Inspection
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-semibold">
                {t.trustBanner.headline}
              </h2>
              <p className="text-sm md:text-base text-ivory/80 leading-relaxed">
                {t.trustBanner.body}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openVideoCall(heroProduct, pickText(heroColor?.name))}
              className="min-h-[48px] px-6 py-3 rounded-btn bg-ivory text-charcoal text-sm font-semibold hover:bg-linen shrink-0"
            >
              {t.trustBanner.cta}
            </button>
          </div>
        </section>

        {/* FUTURE GROWTH TEASER */}
        <section id="coming-soon" className="novira-container pb-16">
          <div className="bg-ivory border border-sand rounded-card p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-stone inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> {t.futureTeaser.eyebrow}
              </p>
              <h3 className="font-display text-xl md:text-2xl font-semibold text-charcoal">
                {t.futureTeaser.headline}
              </h3>
              <p className="text-sm text-stone leading-relaxed">{t.futureTeaser.body}</p>
            </div>
            {comingSoonCategories.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {comingSoonCategories.map((c) => (
                  <span
                    key={c._id}
                    className="px-3.5 py-1.5 rounded-full bg-linen border border-sand text-xs font-medium text-charcoal"
                  >
                    {pickText(c.name)} • {t.collection.comingSoonBadge}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer onOpenVideoCall={() => openVideoCall(heroProduct, pickText(heroColor?.name))} />

      {/* Blurred Backdrop Split-Screen 3D Modal */}
      {activeModalProduct && (
        <SplitScreenProductModal
          product={activeModalProduct}
          onClose={() => setActiveModalProduct(null)}
          onBookVideoCall={(prod, colorName) => openVideoCall(prod, colorName)}
        />
      )}

      {/* Interactive Live Video-Call Booking Modal */}
      <VideoCallModal
        isOpen={videoModalState.open}
        onClose={() => setVideoModalState({ open: false, product: null, colorSelected: '' })}
        product={videoModalState.product}
        colorSelected={videoModalState.colorSelected}
      />

      <CartDrawer />
      <PrivacyBanner />
    </div>
  );
}
