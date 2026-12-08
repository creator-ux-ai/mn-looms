import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ClipboardList, IndianRupee, MessageSquare, Package, QrCode } from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import { apiRequest } from '../../utils/api';
import { formatCurrency } from '../../utils/formatCurrency';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await apiRequest('/api/admin/dashboard', { auth: true });
        setData(res);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard overview..." />;
  if (error) return <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>;

  const { stats, recentOrders } = data;

  const cards = [
    {
      label: 'Total Fabrics',
      value: stats.totalProducts,
      icon: Package,
      color: 'bg-blue-50 text-blue-700',
      to: '/admin/products',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      icon: ClipboardList,
      color: 'bg-emerald-50 text-emerald-700',
      to: '/admin/orders',
    },
    {
      label: 'Pending PhonePe Checks',
      value: stats.pendingVerifications,
      icon: QrCode,
      color: 'bg-purple-50 text-purple-700',
      to: '/admin/orders',
    },
    {
      label: 'New Enquiries',
      value: stats.newEnquiries,
      icon: MessageSquare,
      color: 'bg-amber-50 text-amber-700',
      to: '/admin/enquiries',
    },
    {
      label: 'Low Stock Fabrics',
      value: stats.lowStockProducts,
      icon: AlertTriangle,
      color: 'bg-red-50 text-red-700',
      to: '/admin/products',
    },
    {
      label: 'Confirmed/COD Revenue',
      value: formatCurrency(stats.verifiedRevenue),
      icon: IndianRupee,
      color: 'bg-teal-50 text-teal-700',
      to: '/admin/orders',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-loom-navy">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-slate-600">
          Monitor your powerloom inventory, PhonePe payment verifications, and enquiries.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-loom-copper"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-loom-navy">{card.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-loom-navy">Recent Customer Orders</h2>
          <Link to="/admin/orders" className="text-xs font-semibold text-loom-copper hover:underline">
            Manage All Orders →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No orders placed yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Order #</th>
                  <th className="py-3 pr-4">Mobile</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3">Order Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="py-3 pr-4 font-semibold text-loom-navy">{order.orderNumber}</td>
                    <td className="py-3 pr-4">{order.mobile}</td>
                    <td className="py-3 pr-4 font-semibold">{formatCurrency(order.totalAmount)}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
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
                    </td>
                    <td className="py-3">{order.orderStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
