import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Cog, Layers, ShieldCheck, Truck } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiRequest } from '../utils/api';

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [prodData, catData] = await Promise.all([
          apiRequest('/api/products?featured=true'),
          apiRequest('/api/categories'),
        ]);
        setFeaturedProducts((prodData.products || []).slice(0, 4));
        setCategories(catData.categories || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadHomeData();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-loom-navy text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-loom-gold/40 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-loom-gold">
              Direct Powerloom Textile Mill
            </span>
            <h1 className="mt-5 font-serif text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              Precision Woven Fabrics for Modern Apparel & Industry
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              MN Looms manufactures high-consistency cotton poplin, twill, greige cloth, sateen,
              and linen blends on high-speed rapier and air-jet powerlooms. Order sample meters or
              mill-direct bulk rolls with zero account hassle.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-loom-copper px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-loom-copper-dark"
              >
                Explore Fabric Catalog
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Bulk & Custom Enquiry
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/15 pt-7">
              <div>
                <p className="font-serif text-2xl font-bold text-loom-gold sm:text-3xl">100%</p>
                <p className="mt-1 text-xs text-slate-300">Powerloom Consistency</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-loom-gold sm:text-3xl">40+ GSM</p>
                <p className="mt-1 text-xs text-slate-300">Wide Range of Weights</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-loom-gold sm:text-3xl">Direct</p>
                <p className="mt-1 text-xs text-slate-300">Mill-to-Buyer Pricing</p>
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
              Air-Jet & Rapier Looms
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Uniform warp tension and clean selvedges engineered for reliable garment cutting.
            </p>
          </div>
          <div className="rounded-2xl border border-loom-stone bg-loom-ivory p-6">
            <ShieldCheck className="h-7 w-7 text-loom-copper" />
            <h3 className="mt-4 font-serif text-xl font-bold text-loom-navy">
              4-Point Quality Check
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Every fabric batch is inspected for GSM accuracy, pick density, and weave clarity.
            </p>
          </div>
          <div className="rounded-2xl border border-loom-stone bg-loom-ivory p-6">
            <Layers className="h-7 w-7 text-loom-copper" />
            <h3 className="mt-4 font-serif text-xl font-bold text-loom-navy">
              Flexible Order Quantities
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Buy single sample meters for tailoring or place wholesale roll enquiries anytime.
            </p>
          </div>
          <div className="rounded-2xl border border-loom-stone bg-loom-ivory p-6">
            <Truck className="h-7 w-7 text-loom-copper" />
            <h3 className="mt-4 font-serif text-xl font-bold text-loom-navy">
              Simple Guest Checkout
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              No account needed. Order in seconds with your mobile number via PhonePe QR or COD.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Fabrics */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-loom-copper">
              Mill Selections
            </p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-loom-navy sm:text-4xl">
              Featured Powerloom Fabrics
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-loom-copper hover:underline"
          >
            View All Fabrics <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading featured fabrics..." />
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
                Woven Categories
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-loom-navy sm:text-4xl">
                Browse by Weave & Construction
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => (
                <Link
                  key={cat._id || cat.slug}
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="group rounded-2xl border border-loom-stone bg-white p-6 shadow-sm transition hover:border-loom-copper hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-2xl font-bold text-loom-navy group-hover:text-loom-copper">
                      {cat.name}
                    </h3>
                    <ArrowRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-1 group-hover:text-loom-copper" />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {cat.description || 'Explore mill-woven fabrics in this category.'}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About Mill Callout */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 overflow-hidden rounded-3xl border border-loom-stone bg-white p-8 shadow-sm lg:grid-cols-2 lg:p-12">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-loom-copper">
              <Award className="h-4 w-4" />
              Engineered for Textile Buyers
            </div>
            <h2 className="mt-3 font-serif text-3xl font-bold text-loom-navy sm:text-4xl">
              Built on Powerloom Precision, Not Guesswork
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Unlike fragmented marketplaces, MN Looms controls every stage of yarn sizing, beam
              warping, weaving, and roll inspection under one roof. Whether you need 10 meters for
              sampling or 5,000 meters for garment production, our mill delivers repeatable quality.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                to="/about"
                className="rounded-full bg-loom-navy px-6 py-3 text-sm font-semibold text-white transition hover:bg-loom-copper"
              >
                Read About Our Mill
              </Link>
              <Link
                to="/contact"
                className="rounded-full border border-loom-stone px-6 py-3 text-sm font-semibold text-loom-navy transition hover:border-loom-navy"
              >
                Request Custom GSM
              </Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl bg-loom-sand">
            <img
              src="/images/about-mill.svg"
              alt="MN Looms fabric rolls and weave engineering"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
