import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, PackageCheck, Phone } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiRequest } from '../utils/api';
import { formatCurrency } from '../utils/formatCurrency';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const location = useLocation();

  const [order, setOrder] = useState(location.state?.order || null);
  const [previewMode, setPreviewMode] = useState(Boolean(location.state?.previewMode));
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (order) return;
    async function fetchOrder() {
      try {
        const data = await apiRequest(`/api/orders/track/${orderNumber}`);
        setOrder(data.order);
        setPreviewMode(Boolean(data.previewMode));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [order, orderNumber]);

  if (loading) return <LoadingSpinner label="Loading order confirmation..." />;

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold text-loom-navy">Order Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          We could not find details for order <strong>{orderNumber}</strong>.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-full bg-loom-navy px-7 py-3 text-sm font-semibold text-white"
        >
          Continue Shopping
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
            Order Received
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-loom-navy sm:text-4xl">
            Thank You for Ordering with MN Looms
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Order Reference: <strong className="text-loom-navy">{order.orderNumber}</strong>
          </p>
        </div>

        {previewMode && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
            <strong>Preview Mode Notice:</strong> MongoDB is not connected yet, so this order is
            temporarily stored in memory for testing. Connect your MongoDB Atlas URL in{' '}
            <code>server/.env</code> to save orders permanently.
          </div>
        )}

        {/* Payment Verification Banner */}
        <div className="mt-6 rounded-2xl border border-loom-stone bg-loom-ivory p-5">
          {order.paymentMethod === 'PHONEPE_QR' ? (
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 text-amber-600" />
              <div>
                <p className="text-sm font-bold text-loom-navy">
                  Payment Status: {order.paymentStatus}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Our team will manually verify your PhonePe payment{' '}
                  {order.paymentScreenshot ? 'screenshot ' : ''}and confirm your order on{' '}
                  <strong>{order.mobile}</strong>.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <PackageCheck className="mt-0.5 h-5 w-5 text-emerald-700" />
              <div>
                <p className="text-sm font-bold text-loom-navy">
                  Payment Method: Cash on Delivery
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Our dispatch desk will call you at <strong>{order.mobile}</strong> before
                  shipping your fabrics.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Customer Details */}
        <div className="mt-6 grid gap-4 border-b border-loom-stone pb-6 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Customer Mobile</p>
            <p className="mt-1 flex items-center gap-1.5 font-semibold text-loom-navy">
              <Phone className="h-3.5 w-3.5 text-loom-copper" />
              {order.mobile}
            </p>
          </div>
          {order.customerName && (
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">Name</p>
              <p className="mt-1 font-semibold text-loom-navy">{order.customerName}</p>
            </div>
          )}
          {order.address && (
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold uppercase text-slate-500">Delivery Address</p>
              <p className="mt-1 text-slate-700">{order.address}</p>
            </div>
          )}
          {order.note && (
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold uppercase text-slate-500">Order Note</p>
              <p className="mt-1 text-slate-700">{order.note}</p>
            </div>
          )}
        </div>

        {/* Ordered Fabrics */}
        <div className="mt-6">
          <h2 className="font-serif text-xl font-bold text-loom-navy">Ordered Fabrics</h2>
          <div className="mt-3 divide-y divide-loom-stone">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-semibold text-loom-navy">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    Qty: {item.quantity} × {formatCurrency(item.price)} ({item.unit})
                  </p>
                </div>
                <p className="font-bold text-loom-navy">
                  {formatCurrency(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-between border-t border-loom-stone pt-4 text-lg font-bold text-loom-navy">
            <span>Total Order Amount</span>
            <span className="text-loom-copper">{formatCurrency(order.totalAmount)}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/shop"
            className="rounded-full bg-loom-navy px-7 py-3 text-sm font-semibold text-white transition hover:bg-loom-copper"
          >
            Continue Shopping
          </Link>
          <Link
            to="/contact"
            className="rounded-full border border-loom-stone px-7 py-3 text-sm font-semibold text-loom-navy transition hover:border-loom-navy"
          >
            Have a Question? Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
