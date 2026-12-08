import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiRequest } from '../utils/api';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'All';
    setSelectedCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await apiRequest('/api/categories');
        setCategories(data.categories || []);
      } catch (err) {
        console.error(err);
      }
    }
    loadCategories();
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (selectedCategory && selectedCategory !== 'All') {
          params.set('category', selectedCategory);
        }
        if (sort) params.set('sort', sort);

        const data = await apiRequest(`/api/products?${params.toString()}`);
        setProducts(data.products || []);
        setPreviewMode(Boolean(data.previewMode));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [search, selectedCategory, sort]);

  function handleCategoryChange(catName) {
    setSelectedCategory(catName);
    const nextParams = new URLSearchParams(searchParams);
    if (catName === 'All') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', catName);
    }
    setSearchParams(nextParams);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-loom-stone pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-loom-copper">
            MN Looms Catalog
          </p>
          <h1 className="mt-1 font-serif text-4xl font-bold text-loom-navy">
            Shop Powerloom Sarees
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Browse Pure Cotton, Polyester, and Cotton-Polyester Blend sarees direct from our mill.
          </p>
        </div>

        {/* Search and Sort */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search cotton, polyester, saree..."
              className="w-full rounded-full border border-loom-stone bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none focus:border-loom-copper sm:w-64"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-500" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-full border border-loom-stone bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-loom-copper"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {previewMode && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Showing realistic sample fabrics in Preview Mode. Add your <code>MONGODB_URI</code> in{' '}
          <code>server/.env</code> to load and manage live products from MongoDB.
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleCategoryChange('All')}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            selectedCategory === 'All'
              ? 'bg-loom-navy text-white'
              : 'border border-loom-stone bg-white text-slate-700 hover:border-loom-navy'
          }`}
        >
          All Sarees
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id || cat.slug}
            type="button"
            onClick={() => handleCategoryChange(cat.name)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              selectedCategory === cat.name
                ? 'bg-loom-navy text-white'
                : 'border border-loom-stone bg-white text-slate-700 hover:border-loom-navy'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {loading ? (
        <LoadingSpinner label="Loading fabrics..." />
      ) : products.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-loom-stone bg-white p-12 text-center">
          <h3 className="font-serif text-2xl font-bold text-loom-navy">No matching fabrics found</h3>
          <p className="mt-2 text-sm text-slate-600">
            Try clearing your search or selecting a different fabric category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              handleCategoryChange('All');
            }}
            className="mt-5 rounded-full bg-loom-copper px-6 py-2.5 text-sm font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
