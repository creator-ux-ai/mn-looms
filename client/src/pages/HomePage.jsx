import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, ChevronDown, Cog, Layers, ShieldCheck, Truck } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest } from '../utils/api';

export default function HomePage() {
  const { t, localizeCategory } = useLanguage();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  async function loadHomeData() {
    setLoading(true);
    setLoadError('');
    try {
      const [prodData, catData] = await Promise.all([
        apiRequest('/api/products?featured=true'),
        apiRequest('/api/categories'),
      ]);
      setFeaturedProducts((prodData.products || []).slice(0, 4));
      setCategories(catData.categories || []);
    } catch (err) {
      setLoadError(err.message || t.shop.loadError);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHomeData();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-loom-navy text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-loom-gold/40 bg-white/5 px-4 py-1.5 text-xs font-semibold tracking-wider text-loom-gold">
              {t.home.badge}
            </span>
            <h1 className="mt-5 font-serif text-3xl font-bold leading-snug text-white sm:text-5xl lg:text-5xl">
              {t.home.heroTitle}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {t.home.heroDesc}
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-loom-copper px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-loom-copper-dark"
              >
                {t.home.exploreBtn}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                {t.home.enquiryBtn}
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-3 border-t border-white/15 pt-7 sm:gap-6">
              <div>
                <p className="font-serif text-lg font-bold text-loom-gold sm:text-3xl">
                  {t.home.stat1Num}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-slate-300 sm:text-xs">
                  {t.home.stat1Label}
                </p>
              </div>
              <div>
                <p className="font-serif text-lg font-bold text-loom-gold sm:text-3xl">
                  {t.home.stat2Num}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-slate-300 sm:text-xs">
                  {t.home.stat2Label}
                </p>
              </div>
              <div>
                <p className="font-serif text-lg font-bold text-loom-gold sm:text-3xl">
                  {t.home.stat3Num}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-slate-300 sm:text-xs">
                  {t.home.stat3Label}
                </p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-white/15 bg-loom-navy-light shadow-2xl">
              <img
                src="/images/hero-powerloom.jpeg"
                alt="MN Looms powerloom weaving floor"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Manufacturing Pillars */}
      <section className="border-b border-loom-stone bg-white py-14">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="rounded-2xl border border-loom-stone bg-loom-ivory p-6">
            <Cog className="h-7 w-7 text-loom-copper" />
            <h3 className="mt-4 font-serif text-xl font-bold text-loom-navy">
              {t.home.pillar1Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.home.pillar1Desc}</p>
          </div>
          <div className="rounded-2xl border border-loom-stone bg-loom-ivory p-6">
            <ShieldCheck className="h-7 w-7 text-loom-copper" />
            <h3 className="mt-4 font-serif text-xl font-bold text-loom-navy">
              {t.home.pillar2Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.home.pillar2Desc}</p>
          </div>
          <div className="rounded-2xl border border-loom-stone bg-loom-ivory p-6">
            <Layers className="h-7 w-7 text-loom-copper" />
            <h3 className="mt-4 font-serif text-xl font-bold text-loom-navy">
              {t.home.pillar3Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.home.pillar3Desc}</p>
          </div>
          <div className="rounded-2xl border border-loom-stone bg-loom-ivory p-6">
            <Truck className="h-7 w-7 text-loom-copper" />
            <h3 className="mt-4 font-serif text-xl font-bold text-loom-navy">
              {t.home.pillar4Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.home.pillar4Desc}</p>
          </div>
        </div>
      </section>

      {/* Featured Sarees */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-loom-copper">
              {t.home.featuredTag}
            </p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-loom-navy sm:text-4xl">
              {t.home.featuredTitle}
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-loom-copper hover:underline"
          >
            {t.home.viewAll} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label={t.home.loadingFeatured} />
        ) : loadError ? (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
            <p>{loadError}</p>
            <button
              type="button"
              onClick={loadHomeData}
              className="mt-3 rounded-full bg-loom-navy px-5 py-2 text-xs font-semibold text-white"
            >
              {t.shop.retryBtn}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Categories Section */}
      {categories.length > 0 && (
        <section className="bg-loom-sand py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-loom-copper">
                {t.home.categoriesTag}
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-loom-navy sm:text-4xl">
                {t.home.categoriesTitle}
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => {
                const localized = localizeCategory(cat.name, cat.description);
                return (
                  <Link
                    key={cat._id || cat.slug}
                    to={`/shop?category=${encodeURIComponent(cat.name)}`}
                    className="group rounded-2xl border border-loom-stone bg-white p-6 shadow-sm transition hover:border-loom-copper hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-2xl font-bold text-loom-navy group-hover:text-loom-copper">
                        {localized.name}
                      </h3>
                      <ArrowRight className="h-5 w-5 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-loom-copper" />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {localized.description || t.home.exploreCategoryDefault}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* FAQs Section */}
      <section className="mx-auto max-w-4xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-loom-copper">
            {t.home.faqTag}
          </p>
          <h2 className="mt-1 font-serif text-3xl font-bold text-loom-navy sm:text-4xl">
            {t.home.faqTitle}
          </h2>
        </div>

        <div className="mt-8 space-y-3">
          {t.home.faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-loom-stone bg-white shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-sm font-bold text-loom-navy sm:text-base">{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-loom-copper transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-loom-stone/60 bg-loom-ivory/50 px-5 py-3.5 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* About Mill Callout */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 overflow-hidden rounded-3xl border border-loom-stone bg-white p-8 shadow-sm lg:grid-cols-2 lg:p-12">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-loom-copper">
              <Award className="h-4 w-4" />
              {t.home.aboutTag}
            </div>
            <h2 className="mt-3 font-serif text-3xl font-bold text-loom-navy sm:text-4xl">
              {t.home.aboutTitle}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              {t.home.aboutDesc}
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                to="/about"
                className="rounded-full bg-loom-navy px-6 py-3 text-sm font-semibold text-white transition hover:bg-loom-copper"
              >
                {t.home.readAboutBtn}
              </Link>
              <Link
                to="/contact"
                className="rounded-full border border-loom-stone px-6 py-3 text-sm font-semibold text-loom-navy transition hover:border-loom-navy"
              >
                {t.home.requestBulkBtn}
              </Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl bg-loom-sand">
            <img
              src="/images/about-mill.svg"
              alt="MN Looms powerloom weaving unit"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
