import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Images, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { resolveImageUrl } from '../utils/api';
import { formatCurrency } from '../utils/formatCurrency';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { t, localizeCategory, localizeUnit, localizeSpecValue, localizeProductField } =
    useLanguage();
  const [added, setAdded] = useState(false);

  const inStock = product.stock > 0;
  const lowStock = product.stock > 0 && product.stock <= 25;
  const extraViewsCount = Array.isArray(product.galleryImages) ? product.galleryImages.length : 0;

  const localizedCat = localizeCategory(product.category, '');
  const localizedTitle = localizeProductField(product, 'name');

  function handleQuickAdd(e) {
    e.preventDefault();
    if (!inStock) return;
    addToCart(product, product.minOrderQty || 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-loom-stone bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Tall portrait container with object-contain so the complete saree is visible without cropping */}
      <Link
        to={`/product/${product._id}`}
        className="relative flex aspect-[3/4] items-center justify-center overflow-hidden bg-loom-ivory p-2"
      >
        <img
          src={resolveImageUrl(product.image)}
          alt={localizedTitle}
          className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]"
        />

        <span className="absolute left-3 top-3 max-w-[60%] truncate rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-loom-navy shadow-sm">
          {localizedCat.name}
        </span>

        {!inStock ? (
          <span className="absolute right-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">
            {t.card.outOfStock}
          </span>
        ) : lowStock ? (
          <span className="absolute right-3 top-3 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white">
            {t.card.lowStock} ({product.stock})
          </span>
        ) : null}

        {extraViewsCount > 0 && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-loom-navy/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            <Images className="h-3 w-3 text-loom-gold" />
            {extraViewsCount + 1} {t.card.views}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <Link to={`/product/${product._id}`}>
            <h3 className="font-serif text-xl font-bold leading-snug text-loom-navy transition group-hover:text-loom-copper">
              {localizedTitle}
            </h3>
          </Link>

          <div className="mt-2.5 flex flex-wrap gap-1.5 text-xs text-slate-600">
            {product.width && (
              <span className="rounded-md bg-loom-sand px-2 py-0.5 font-medium">
                {localizeSpecValue(product.width)}
              </span>
            )}
            {product.composition && (
              <span className="rounded-md bg-loom-sand px-2 py-0.5 font-medium">
                {localizeSpecValue(product.composition)}
              </span>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 border-t border-loom-stone pt-4">
          <div>
            <span className="text-lg font-bold text-loom-navy">
              {formatCurrency(product.price)}
            </span>
            <span className="ml-1 text-xs text-slate-500">
              {localizeUnit(product.unit || 'For 1 saree')}
            </span>
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleQuickAdd}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold transition ${
              !inStock
                ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                : added
                ? 'bg-emerald-600 text-white'
                : 'bg-loom-navy text-white hover:bg-loom-copper'
            }`}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" />
                {t.card.added}
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                {t.card.add}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
