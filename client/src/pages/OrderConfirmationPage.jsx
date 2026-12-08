import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, PackageCheck, Phone } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest } from '../utils/api';
import { formatCurrency } from '../utils/formatCurrency';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const { t, localizeStatus, localizeUnit, localizeProductField } = useLanguage();

  const [order, setOrder] = useState(location.state?.order || null);
  const [previewMode, setPreviewMode] = useState(Boolean(location.state?.previewMode));
  const [loading, setLoading] = useState(!location.state?.order);
  const [fetchError, setFetchError] = useState('');

  useEffect(() => {
    if (order) return;
    async function fetchOrder() {
      setLoading(true);
      setFetchError('');
      try {
        const data = await apiRequest(`/api/orders/track/${orderNumber}`);
        setOrder(data.order);
        setPreviewMode(Boolean(data.previewMode));
      } catch (err) {
        setFetchError(err.message || '');
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [order, orderNumber]);

  if (loading) return <LoadingSpinner label={t.confirmation.loading} />;

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold text-loom-navy">
          {t.confirmation.notFoundTitle}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {fetchError || t.confirmation.notFoundDesc.replace('{orderNumber}', orderNumber)}
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-full bg-loom-navy px-7 py-3 text-sm font-semibold text-white"
        >
          {t.confirmation.continueShopping}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-loom-stone bg-white p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-loom-copper">
            {t.confirmation.badge}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-loom-navy sm:text-4xl">
            {t.confirmation.title}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {t.confirmation.refLabel} <strong className="text-loom-navy">{order.orderNumber}</strong>
          </p>
        </div>

        {previewMode && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
            {t.confirmation.previewNotice}
          </div>
        )}

        {/* Payment Verification Banner */}
        <div className="mt-6 rounded-2xl border border-loom-stone bg-loom-ivory p-5">
          {order.paymentMethod === 'PHONEPE_QR' ? (
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="text-sm font-bold text-loom-navy">
                  {t.confirmation.paymentStatusLabel} {localizeStatus(order.paymentStatus)}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {t.confirmation.phonepeFollowup
                    .replace(
                      '{screenshot}',
                      order.paymentScreenshot ? t.confirmation.screenshotWord : ''
                    )
                    .replace('{mobile}', order.mobile)}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <PackageCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div>
                <p className="text-sm font-bold text-loom-navy">{t.confirmation.codLabel}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {t.confirmation.codFollowup.replace('{mobile}', order.mobile)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Customer Details */}
        <div className="mt-6 grid gap-4 border-b border-loom-stone pb-6 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">
              {t.confirmation.customerMobile}
            </p>
            <p className="mt-1 flex items-center gap-1.5 font-semibold text-loom-navy">
              <Phone className="h-3.5 w-3.5 text-loom-copper" />
              {order.mobile}
            </p>
          </div>
          {order.customerName && (
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">
                {t.confirmation.customerName}
              </p>
              <p className="mt-1 font-semibold text-loom-navy">{order.customerName}</p>
            </div>
          )}
          {order.address && (
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold uppercase text-slate-500">
                {t.confirmation.deliveryAddress}
              </p>
              <p className="mt-1 text-slate-700">{order.address}</p>
            </div>
          )}
          {order.note && (
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold uppercase text-slate-500">
                {t.confirmation.orderNote}
              </p>
              <p className="mt-1 text-slate-700">{order.note}</p>
            </div>
          )}
        </div>

        {/* Ordered Sarees */}
        <div className="mt-6">
          <h2 className="font-serif text-xl font-bold text-loom-navy">
            {t.confirmation.orderedItems}
          </h2>
          <div className="mt-3 divide-y divide-loom-stone">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-semibold text-loom-navy">
                    {localizeProductField(item, 'name')}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t.confirmation.qtyLabel} {item.quantity} × {formatCurrency(item.price)} (
                    {localizeUnit(item.unit)})
                  </p>
                </div>
                <p className="font-bold text-loom-navy">
                  {formatCurrency(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-between border-t border-loom-stone pt-4 text-lg font-bold text-loom-navy">
            <span>{t.confirmation.totalAmount}</span>
            <span className="text-loom-copper">{formatCurrency(order.totalAmount)}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/shop"
            className="rounded-full bg-loom-navy px-7 py-3 text-sm font-semibold text-white transition hover:bg-loom-copper"
          >
            {t.confirmation.continueShopping}
          </Link>
          <Link
            to="/contact"
            className="rounded-full border border-loom-stone px-7 py-3 text-sm font-semibold text-loom-navy transition hover:border-loom-navy"
          >
            {t.confirmation.haveQuestion}
          </Link>
        </div>
      </div>
    </div>
  );
}
