import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Banknote, CheckCircle2, Lock, MapPin, Pencil, Phone, QrCode, UploadCloud, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest, resolveImageUrl } from '../utils/api';
import { formatCurrency } from '../utils/formatCurrency';

const CUSTOMER_DETAILS_KEY = 'mn_looms_customer_details';
const BUY_NOW_STORAGE_KEY = 'mn_looms_buy_now';

function loadSavedCustomerDetails() {
  try {
    const saved = localStorage.getItem(CUSTOMER_DETAILS_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    if (parsed && parsed.mobile && parsed.customerName) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function loadBuyNowItem(locationState, isBuyNowMode) {
  if (locationState?.buyNowItem) {
    return locationState.buyNowItem;
  }
  if (!isBuyNowMode) return null;
  try {
    const raw = sessionStorage.getItem(BUY_NOW_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function CheckoutPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { items: cartItems, clearCart } = useCart();
  const { t, localizeProductField } = useLanguage();

  const isBuyNowMode = searchParams.get('mode') === 'buynow' || Boolean(location.state?.buyNowItem);
  const buyNowItem = loadBuyNowItem(location.state, isBuyNowMode);
  const checkoutItems = buyNowItem ? [buyNowItem] : cartItems;
  const totalAmount = checkoutItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const initialSaved = loadSavedCustomerDetails();

  const [mobile, setMobile] = useState(initialSaved?.mobile || '');
  const [customerName, setCustomerName] = useState(initialSaved?.customerName || '');
  const [address, setAddress] = useState(initialSaved?.address || '');
  const [note, setNote] = useState('');
  const [hasSavedDetails, setHasSavedDetails] = useState(Boolean(initialSaved));
  const [isEditingDetails, setIsEditingDetails] = useState(!initialSaved);
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('PHONEPE_QR');
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState('');
  const [qrSrc, setQrSrc] = useState('/images/phonepe-qr-placeholder.jpeg');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (checkoutItems.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold text-loom-navy">
          {t.checkout.noItemsTitle}
        </h1>
        <p className="mt-2 text-sm text-slate-600">{t.checkout.noItemsDesc}</p>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-full bg-loom-copper px-7 py-3 text-sm font-semibold text-white"
        >
          {t.checkout.goToShop}
        </Link>
      </div>
    );
  }

  function handleScreenshotChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotFile(file);
    setScreenshotPreview(URL.createObjectURL(file));
  }

  function handleSaveDetailsOnly() {
    setError('');
    const cleanMobile = mobile.replace(/\s+/g, '').trim();
    const cleanName = customerName.trim();
    if (!cleanMobile || cleanMobile.length < 10) {
      setError(t.checkout.errMobile);
      return;
    }
    if (!cleanName) {
      setError(t.checkout.errName);
      return;
    }
    localStorage.setItem(
      CUSTOMER_DETAILS_KEY,
      JSON.stringify({
        mobile: cleanMobile,
        customerName: cleanName,
        address: address.trim(),
      })
    );
    setHasSavedDetails(true);
    setIsEditingDetails(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const cleanMobile = mobile.replace(/\s+/g, '').trim();
    const cleanName = customerName.trim();

    if (!cleanMobile || cleanMobile.length < 10) {
      setIsEditingDetails(true);
      setError(t.checkout.errMobile);
      return;
    }

    if (!cleanName) {
      setIsEditingDetails(true);
      setError(t.checkout.errName);
      return;
    }

    if (paymentMethod === 'PHONEPE_QR' && !screenshotFile) {
      setError(t.checkout.errScreenshot);
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('mobile', cleanMobile);
      formData.append('customerName', cleanName);
      formData.append('address', address.trim());
      formData.append('note', note.trim());
      formData.append('paymentMethod', paymentMethod);
      formData.append(
        'items',
        JSON.stringify(
          checkoutItems.map((item) => ({
            productId: item.productId,
            name: item.name,
            quantity: item.quantity,
          }))
        )
      );

      if (paymentMethod === 'PHONEPE_QR' && screenshotFile) {
        formData.append('paymentScreenshot', screenshotFile);
      }

      const data = await apiRequest('/api/orders', {
        method: 'POST',
        body: formData,
        isFormData: true,
      });

      localStorage.setItem(
        CUSTOMER_DETAILS_KEY,
        JSON.stringify({
          mobile: cleanMobile,
          customerName: cleanName,
          address: address.trim(),
        })
      );

      if (buyNowItem) {
        try {
          sessionStorage.removeItem(BUY_NOW_STORAGE_KEY);
        } catch {
          // Ignore storage error
        }
      } else {
        clearCart();
      }

      navigate(`/order-confirmation/${data.order.orderNumber}`, {
        state: { order: data.order, previewMode: data.previewMode },
      });
    } catch (err) {
      setError(err.message || t.checkout.errGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-loom-copper">
          {t.checkout.tag}
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-loom-navy sm:text-4xl">
          {t.checkout.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {hasSavedDetails && !isEditingDetails
            ? t.checkout.savedSubtitle
            : t.checkout.newSubtitle}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
        {/* Left: Customer Details & Payment */}
        <div className="space-y-6 lg:col-span-2">
          {/* Customer Details Card */}
          <div className="rounded-2xl border border-loom-stone bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-bold text-loom-navy">
                {t.checkout.step1Title}
              </h2>
              {hasSavedDetails && !isEditingDetails && (
                <button
                  type="button"
                  onClick={() => setIsEditingDetails(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-loom-stone px-3.5 py-1.5 text-xs font-semibold text-loom-navy transition hover:border-loom-copper hover:text-loom-copper"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  {t.checkout.editDetails}
                </button>
              )}
            </div>

            {!isEditingDetails && hasSavedDetails ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    {t.checkout.usingSaved}
                  </div>
                  <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                    <div className="flex items-center gap-2 text-loom-navy">
                      <User className="h-4 w-4 text-loom-copper" />
                      <span className="font-semibold">{customerName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-loom-navy">
                      <Phone className="h-4 w-4 text-loom-copper" />
                      <span className="font-semibold">{mobile}</span>
                    </div>
                    {address && (
                      <div className="flex items-start gap-2 text-xs text-slate-600 sm:col-span-2">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-loom-copper" />
                        <span>{address}</span>
                      </div>
                    )}
                  </div>
                </div>

                {!showNoteInput ? (
                  <button
                    type="button"
                    onClick={() => setShowNoteInput(true)}
                    className="text-xs font-semibold text-loom-copper hover:underline"
                  >
                    {t.checkout.addNoteToggle}
                  </button>
                ) : (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      {t.checkout.noteLabel}{' '}
                      <span className="font-normal text-slate-400">{t.checkout.optional}</span>
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder={t.checkout.notePlaceholder}
                      className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    {t.checkout.mobileLabel} <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder={t.checkout.mobilePlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">{t.checkout.mobileHelp}</p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    {t.checkout.nameLabel} <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.checkout.namePlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">{t.checkout.nameHelp}</p>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    {t.checkout.addressLabel}{' '}
                    <span className="font-normal text-slate-400">{t.checkout.optional}</span>
                  </label>
                  <textarea
                    rows="2"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t.checkout.addressPlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    {t.checkout.noteLabel}{' '}
                    <span className="font-normal text-slate-400">{t.checkout.optional}</span>
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t.checkout.notePlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                  />
                </div>

                {hasSavedDetails && (
                  <div className="flex items-center gap-3 sm:col-span-2">
                    <button
                      type="button"
                      onClick={handleSaveDetailsOnly}
                      className="rounded-full bg-loom-navy px-5 py-2 text-xs font-semibold text-white transition hover:bg-loom-copper"
                    >
                      {t.checkout.saveDetailsBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const saved = loadSavedCustomerDetails();
                        if (saved) {
                          setMobile(saved.mobile);
                          setCustomerName(saved.customerName);
                          setAddress(saved.address || '');
                        }
                        setIsEditingDetails(false);
                      }}
                      className="text-xs font-semibold text-slate-500 hover:text-loom-navy"
                    >
                      {t.checkout.cancelBtn}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Payment Options Card */}
          <div className="rounded-2xl border border-loom-stone bg-white p-6 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-loom-navy">
              {t.checkout.step2Title}
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('PHONEPE_QR')}
                className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition ${
                  paymentMethod === 'PHONEPE_QR'
                    ? 'border-loom-copper bg-orange-50/40'
                    : 'border-loom-stone hover:border-loom-navy'
                }`}
              >
                <QrCode className="mt-0.5 h-6 w-6 shrink-0 text-purple-700" />
                <div>
                  <p className="font-semibold text-loom-navy">{t.checkout.phonepeTitle}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{t.checkout.phonepeDesc}</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition ${
                  paymentMethod === 'COD'
                    ? 'border-loom-copper bg-orange-50/40'
                    : 'border-loom-stone hover:border-loom-navy'
                }`}
              >
                <Banknote className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-semibold text-loom-navy">{t.checkout.codTitle}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{t.checkout.codDesc}</p>
                </div>
              </button>
            </div>

            {paymentMethod === 'PHONEPE_QR' ? (
              <div className="mt-6 rounded-2xl border border-purple-200 bg-purple-50/40 p-5">
                <div className="grid items-center gap-6 md:grid-cols-2">
                  <div className="mx-auto w-full max-w-[240px] overflow-hidden rounded-2xl border border-purple-200 bg-white p-2 shadow-sm">
                    <img
                      src={qrSrc}
                      onError={() => setQrSrc('/images/phonepe-qr-placeholder.svg')}
                      alt="MN Looms PhonePe QR Code"
                      className="w-full rounded-xl object-contain"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-purple-800">
                      {t.checkout.amountToPay}
                    </p>
                    <p className="mt-1 text-3xl font-bold text-loom-navy">
                      {formatCurrency(totalAmount)}
                    </p>

                    <ol className="mt-4 space-y-2 text-xs leading-relaxed text-slate-700">
                      {t.checkout.qrSteps.map((stepText, idx) => (
                        <li key={idx}>
                          {idx + 1}. {stepText.replace('{amount}', formatCurrency(totalAmount))}
                        </li>
                      ))}
                    </ol>

                    <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800">
                      {t.checkout.manualVerifyNote}
                    </p>
                  </div>
                </div>

                {/* Screenshot Upload */}
                <div className="mt-5 border-t border-purple-200 pt-5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    {t.checkout.uploadLabel} <span className="text-red-600">*</span>
                  </label>
                  <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center">
                    <label className="inline-flex max-w-full cursor-pointer items-center gap-2 overflow-hidden rounded-xl border border-dashed border-purple-400 bg-white px-4 py-3 text-sm font-medium text-purple-800 transition hover:bg-purple-50">
                      <UploadCloud className="h-5 w-5 shrink-0" />
                      <span className="truncate">
                        {screenshotFile ? screenshotFile.name : t.checkout.chooseScreenshot}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleScreenshotChange}
                        className="hidden"
                      />
                    </label>

                    {screenshotPreview && (
                      <div className="flex items-center gap-3">
                        <img
                          src={screenshotPreview}
                          alt="Payment screenshot preview"
                          className="h-16 w-16 rounded-lg border border-loom-stone object-cover"
                        />
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" />
                          {t.checkout.screenshotAttached}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 text-sm text-emerald-900">
                {t.checkout.codInfo}
              </div>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="h-fit rounded-2xl border border-loom-stone bg-white p-6 shadow-sm">
          <h2 className="font-serif text-2xl font-bold text-loom-navy">
            {t.checkout.summaryTitle}
          </h2>

          <div className="mt-4 divide-y divide-loom-stone">
            {checkoutItems.map((item) => (
              <div key={item.productId} className="flex items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3">
                  <img
                    src={resolveImageUrl(item.image)}
                    alt={localizeProductField(item, 'name')}
                    className="h-14 w-12 rounded-lg bg-loom-ivory object-contain p-0.5"
                  />
                  <div>
                    <p className="text-sm font-semibold text-loom-navy">
                      {localizeProductField(item, 'name')}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.quantity} × {formatCurrency(item.price)}
                    </p>
                  </div>
                </div>
                <p className="text-sm font-bold text-loom-navy">
                  {formatCurrency(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-between border-t border-loom-stone pt-4 text-lg font-bold text-loom-navy">
            <span>{t.checkout.totalPayable}</span>
            <span className="text-loom-copper">{formatCurrency(totalAmount)}</span>
          </div>

          {error && (
            <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-loom-copper px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-loom-copper-dark disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {submitting ? t.checkout.placingOrderBtn : t.checkout.placeOrderBtn}
          </button>
        </div>
      </form>
    </div>
  );
}
