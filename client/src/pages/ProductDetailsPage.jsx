import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  MessageCircle,
  MessageSquare,
  Minus,
  Plus,
  ShoppingBag,
  X,
  Zap,
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest, resolveImageUrl } from '../utils/api';
import { formatCurrency } from '../utils/formatCurrency';

const BUY_NOW_STORAGE_KEY = 'mn_looms_buy_now';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { t, localizeCategory, localizeUnit, localizeSpecValue, localizeProductField } =
    useLanguage();

  const [product, setProduct] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest(`/api/products/${id}`);
        setProduct(data.product);
        setActiveImageIndex(0);
        setQuantity(data.product?.minOrderQty || 1);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [id]);

  if (loading) return <LoadingSpinner label={t.product.loading} />;

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="font-serif text-3xl font-bold text-loom-navy">{t.product.notFoundTitle}</h2>
        <p className="mt-2 text-sm text-slate-600">{error || t.product.notFoundDesc}</p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-loom-navy px-6 py-3 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.product.backToShop}
        </Link>
      </div>
    );
  }

  const allImages = [product.image, ...(product.galleryImages || [])].filter(Boolean);
  const activeImage = allImages[activeImageIndex] || product.image;
  const inStock = product.stock > 0;
  const minQty = product.minOrderQty || 1;

  const localizedTitle = localizeProductField(product, 'name');
  const localizedDesc = localizeProductField(product, 'description');
  const localizedCat = localizeCategory(product.category, '');
  const localizedUnit = localizeUnit(product.unit || 'For 1 saree');

  function handlePrevImage() {
    setActiveImageIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  }

  function handleNextImage() {
    setActiveImageIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  }

  function handleAddToCart() {
    if (!inStock) return;
    addToCart(product, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  }

  function handleBuyNow() {
    if (!inStock) return;
    const buyNowItem = {
      productId: product._id,
      name: product.name,
      price: product.price,
      unit: product.unit || 'For 1 saree',
      image: product.image,
      stock: product.stock,
      quantity,
    };
    try {
      sessionStorage.setItem(BUY_NOW_STORAGE_KEY, JSON.stringify(buyNowItem));
    } catch {
      // Ignore storage error
    }
    navigate('/checkout?mode=buynow', { state: { buyNowItem } });
  }

  const whatsappText = t.product.whatsappMsg
    .replace('{name}', localizedTitle)
    .replace('{price}', formatCurrency(product.price));
  const whatsappUrl = `https://wa.me/919743380815?text=${encodeURIComponent(whatsappText)}`;

  const specs = [
    { label: t.product.specLength, value: localizeSpecValue(product.width) },
    { label: t.product.specComposition, value: localizeSpecValue(product.composition) },
    { label: t.product.specMinOrder, value: `${minQty}` },
    {
      label: t.product.specStock,
      value: inStock ? `${product.stock} ${t.product.availableCount}` : t.card.outOfStock,
    },
  ].filter((item) => item.value);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-loom-navy"
      >
        <ArrowLeft className="h-4 w-4" />
        {t.product.backToShop}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Multi-View Image Showcase */}
        <div className="space-y-4">
          <div className="relative flex aspect-[3/4] max-h-[540px] w-full items-center justify-center overflow-hidden rounded-3xl border border-loom-stone bg-white p-3 shadow-sm">
            <img
              src={resolveImageUrl(activeImage)}
              alt={`${localizedTitle} - ${t.product.viewLabel} ${activeImageIndex + 1}`}
              className="h-full w-full object-contain transition duration-300"
            />

            {allImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  aria-label="Previous view"
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-loom-stone bg-white/90 p-2 text-loom-navy shadow-sm transition hover:bg-loom-navy hover:text-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label="Next view"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-loom-stone bg-white/90 p-2 text-loom-navy shadow-sm transition hover:bg-loom-navy hover:text-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>

                <span className="absolute bottom-3 left-3 rounded-full bg-loom-navy/85 px-3 py-1 text-xs font-semibold text-white">
                  {t.product.viewLabel} {activeImageIndex + 1} {t.product.of} {allImages.length}
                </span>
              </>
            )}

            <button
              type="button"
              onClick={() => setGalleryModalOpen(true)}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-loom-stone bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-loom-navy shadow-sm transition hover:border-loom-copper hover:text-loom-copper"
            >
              <Expand className="h-3.5 w-3.5" />
              {allImages.length > 1
                ? `${t.product.viewMore} (${allImages.length})`
                : t.product.fullView}
            </button>
          </div>

          {allImages.length > 1 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  {t.product.viewsCount} ({allImages.length})
                </p>
                <button
                  type="button"
                  onClick={() => setGalleryModalOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-loom-copper hover:underline"
                >
                  <Images className="h-3.5 w-3.5" />
                  {t.product.viewAllPhotos}
                </button>
              </div>

              <div className="flex flex-wrap gap-3">
                {allImages.map((imgSrc, idx) => (
                  <button
                    key={`${imgSrc}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    onMouseEnter={() => setActiveImageIndex(idx)}
                    className={`h-20 w-16 overflow-hidden rounded-xl border-2 bg-white p-1 transition ${
                      activeImageIndex === idx
                        ? 'border-loom-copper ring-2 ring-loom-copper/25'
                        : 'border-loom-stone opacity-80 hover:border-loom-navy hover:opacity-100'
                    }`}
                  >
                    <img
                      src={resolveImageUrl(imgSrc)}
                      alt={`${localizedTitle} ${idx + 1}`}
                      className="h-full w-full object-contain"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-loom-sand px-3 py-1 text-xs font-semibold text-loom-navy">
                {localizedCat.name}
              </span>
              {inStock ? (
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                  {t.product.inStock} ({product.stock} {t.product.availableCount})
                </span>
              ) : (
                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                  {t.product.outOfStock}
                </span>
              )}
            </div>

            <h1 className="mt-4 font-serif text-3xl font-bold text-loom-navy sm:text-4xl">
              {localizedTitle}
            </h1>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-loom-copper">
                {formatCurrency(product.price)}
              </span>
              <span className="text-sm font-medium text-slate-500">{localizedUnit}</span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-600 sm:text-base">
              {localizedDesc}
            </p>

            {/* Specifications Grid */}
            <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-loom-stone bg-white p-5">
              {specs.map((spec) => (
                <div key={spec.label}>
                  <p className="text-xs font-medium text-slate-500">{spec.label}</p>
                  <p className="mt-0.5 text-sm font-semibold text-loom-navy">{spec.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="mt-8 space-y-4 border-t border-loom-stone pt-6">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-sm font-semibold text-loom-navy">{t.product.qty}</span>
              <div className="inline-flex items-center rounded-full border border-loom-stone bg-white">
                <button
                  type="button"
                  disabled={!inStock || quantity <= minQty}
                  onClick={() => setQuantity((q) => Math.max(minQty, q - 1))}
                  className="p-3 text-slate-600 hover:text-loom-navy disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min={minQty}
                  max={product.stock}
                  value={quantity}
                  onChange={(e) => {
                    const val = Math.max(
                      minQty,
                      Math.min(product.stock, Number(e.target.value) || minQty)
                    );
                    setQuantity(val);
                  }}
                  className="w-16 bg-transparent text-center text-sm font-bold text-loom-navy outline-none"
                />
                <button
                  type="button"
                  disabled={!inStock || quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="p-3 text-slate-600 hover:text-loom-navy disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <span className="text-sm font-semibold text-slate-600">
                {t.product.total} {formatCurrency(product.price * quantity)}
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={!inStock}
                onClick={handleBuyNow}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-loom-copper px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-loom-copper-dark disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <Zap className="h-4 w-4" />
                {t.product.buyNow}
              </button>

              <button
                type="button"
                disabled={!inStock}
                onClick={handleAddToCart}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-loom-navy px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-loom-navy-light disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <ShoppingBag className="h-4 w-4" />
                {t.product.addToCart}
              </button>
            </div>

            {addedFeedback && (
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
                <span className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="h-4 w-4" />
                  {t.product.addedMsg}
                </span>
                <Link to="/cart" className="font-bold underline">
                  {t.product.viewCart}
                </Link>
              </div>
            )}

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <Link
                to={`/contact?subject=${encodeURIComponent(localizedTitle)}`}
                className="inline-flex items-center gap-2 text-xs font-semibold text-loom-copper hover:underline"
              >
                <MessageSquare className="h-4 w-4 shrink-0" />
                {t.product.bulkEnquiryLink}
              </Link>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-600 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-600 hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                {t.product.whatsappBtn}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Screen Lightbox Gallery Modal */}
      {galleryModalOpen && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4">
          <button
            type="button"
            onClick={() => setGalleryModalOpen(false)}
            className="absolute right-5 top-5 rounded-full bg-white p-2.5 text-slate-800 shadow-lg hover:text-red-600"
            aria-label="Close gallery"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="relative flex max-h-[75vh] w-full max-w-3xl items-center justify-center">
            <img
              src={resolveImageUrl(activeImage)}
              alt={`${localizedTitle} ${activeImageIndex + 1}`}
              className="max-h-[75vh] w-auto rounded-2xl bg-white object-contain p-2"
            />

            {allImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  className="absolute left-2 rounded-full bg-white/90 p-2.5 text-loom-navy shadow-md hover:bg-white"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  className="absolute right-2 rounded-full bg-white/90 p-2.5 text-loom-navy shadow-md hover:bg-white"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          {allImages.length > 1 && (
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              {allImages.map((imgSrc, idx) => (
                <button
                  key={`modal-thumb-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`h-16 w-14 overflow-hidden rounded-lg border-2 bg-white p-0.5 transition ${
                    activeImageIndex === idx
                      ? 'border-loom-copper'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={resolveImageUrl(imgSrc)}
                    alt={`Thumbnail ${idx + 1}`}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
