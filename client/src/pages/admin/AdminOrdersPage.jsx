import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, Phone, X, XCircle } from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import { apiRequest, resolveImageUrl } from '../../utils/api';
import { formatCurrency } from '../../utils/formatCurrency';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Dispatched', 'Delivered', 'Cancelled'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterPayment, setFilterPayment] = useState('');
  const [previewScreenshot, setPreviewScreenshot] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  async function loadOrders() {
    setLoading(true);
    try {
      const query = filterPayment ? `?paymentStatus=${encodeURIComponent(filterPayment)}` : '';
      const data = await apiRequest(`/api/orders${query}`, { auth: true });
      setOrders(data.orders || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, [filterPayment]);

  async function handleVerifyPayment(orderId, paymentStatus) {
    setUpdatingId(orderId);
    try {
      const data = await apiRequest(`/api/orders/${orderId}/verify-payment`, {
        method: 'PUT',
        body: { paymentStatus },
        auth: true,
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId('');
    }
  }

  async function handleOrderStatusChange(orderId, orderStatus) {
    setUpdatingId(orderId);
    try {
      const data = await apiRequest(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        body: { orderStatus },
        auth: true,
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId('');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-loom-navy">
            Orders & PhonePe Verification
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review customer mobile numbers, inspect PhonePe screenshots, verify payments, and
            update fulfillment status.
          </p>
        </div>

        <select
          value={filterPayment}
          onChange={(e) => setFilterPayment(e.target.value)}
          className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 outline-none focus:border-loom-copper"
        >
          <option value="">All Payment Statuses</option>
          <option value="Pending Verification">Pending Verification</option>
          <option value="Verified">Verified</option>
          <option value="Rejected">Rejected</option>
          <option value="Cash on Delivery">Cash on Delivery</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading customer orders..." />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No orders found matching this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-serif text-xl font-bold text-loom-navy">
                      {order.orderNumber}
                    </span>
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                        order.paymentStatus === 'Verified'
                          ? 'bg-emerald-100 text-emerald-800'
                          : order.paymentStatus === 'Pending Verification'
                          ? 'bg-amber-100 text-amber-800'
                          : order.paymentStatus === 'Rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                    <span className="rounded-full bg-loom-sand px-3 py-0.5 text-xs font-semibold text-loom-navy">
                      {order.paymentMethod === 'PHONEPE_QR' ? 'PhonePe QR' : 'Cash on Delivery'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Placed on {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs uppercase text-slate-500">Total Amount</p>
                  <p className="text-xl font-bold text-loom-copper">
                    {formatCurrency(order.totalAmount)}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-6 lg:grid-cols-3">
                {/* Customer Contact */}
                <div className="space-y-1.5 text-sm">
                  <p className="text-xs font-bold uppercase text-slate-500">Customer Details</p>
                  <p className="flex items-center gap-1.5 font-bold text-loom-navy">
                    <Phone className="h-4 w-4 text-loom-copper" />
                    {order.mobile}
                  </p>
                  {order.customerName && <p className="text-slate-700">Name: {order.customerName}</p>}
                  {order.address && (
                    <p className="text-xs text-slate-600">Address: {order.address}</p>
                  )}
                  {order.note && (
                    <p className="rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
                      Note: {order.note}
                    </p>
                  )}
                </div>

                {/* Items */}
                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">Ordered Fabrics</p>
                  <ul className="mt-1.5 space-y-1.5 text-xs text-slate-700">
                    {order.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between gap-2">
                        <span>
                          {item.name} × <strong>{item.quantity}</strong>
                        </span>
                        <span className="font-semibold">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Verification & Order Status Controls */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500">
                      Order Status
                    </label>
                    <select
                      disabled={updatingId === order._id}
                      value={order.orderStatus}
                      onChange={(e) => handleOrderStatusChange(order._id, e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-loom-navy outline-none focus:border-loom-copper"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {order.paymentMethod === 'PHONEPE_QR' && (
                    <div className="space-y-2 rounded-xl border border-purple-200 bg-purple-50/40 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-purple-900">
                          PhonePe Verification
                        </span>
                        {order.paymentScreenshot ? (
                          <button
                            type="button"
                            onClick={() => setPreviewScreenshot(order.paymentScreenshot)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-purple-700 hover:underline"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View Screenshot
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-500">No screenshot uploaded</span>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={updatingId === order._id || order.paymentStatus === 'Verified'}
                          onClick={() => handleVerifyPayment(order._id, 'Verified')}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Verify
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === order._id || order.paymentStatus === 'Rejected'}
                          onClick={() => handleVerifyPayment(order._id, 'Rejected')}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Screenshot Lightbox Modal */}
      {previewScreenshot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="relative max-w-lg rounded-2xl bg-white p-3 shadow-2xl">
            <button
              type="button"
              onClick={() => setPreviewScreenshot('')}
              className="absolute -right-3 -top-3 rounded-full bg-white p-2 text-slate-700 shadow-md hover:text-red-600"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={resolveImageUrl(previewScreenshot)}
              alt="Customer PhonePe payment screenshot"
              className="max-h-[80vh] w-full rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
