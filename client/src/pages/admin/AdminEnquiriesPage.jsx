import { useEffect, useState } from 'react';
import { Phone, Trash2 } from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import { apiRequest } from '../../utils/api';

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadEnquiries() {
    setLoading(true);
    try {
      const data = await apiRequest('/api/enquiries', { auth: true });
      setEnquiries(data.enquiries || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEnquiries();
  }, []);

  async function handleStatusChange(id, status) {
    try {
      const data = await apiRequest(`/api/enquiries/${id}`, {
        method: 'PUT',
        body: { status },
        auth: true,
      });
      setEnquiries((prev) => prev.map((enq) => (enq._id === id ? data.enquiry : enq)));
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this enquiry?')) return;
    try {
      await apiRequest(`/api/enquiries/${id}`, { method: 'DELETE', auth: true });
      setEnquiries((prev) => prev.filter((enq) => enq._id !== id));
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-loom-navy">Customer Enquiries</h1>
        <p className="mt-1 text-sm text-slate-600">
          Follow up on bulk fabric requests, sample enquiries, and custom weaving messages.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading enquiries..." />
      ) : enquiries.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No customer enquiries yet.
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <div
              key={enq._id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-serif text-xl font-bold text-loom-navy">{enq.subject}</h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        enq.status === 'New'
                          ? 'bg-amber-100 text-amber-800'
                          : enq.status === 'Contacted'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {enq.status}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <span className="flex items-center gap-1 font-bold text-loom-navy">
                      <Phone className="h-3.5 w-3.5 text-loom-copper" />
                      {enq.mobile}
                    </span>
                    {enq.name && <span>Name: {enq.name}</span>}
                    <span>{new Date(enq.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={enq.status}
                    onChange={(e) => handleStatusChange(enq._id, e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-loom-navy outline-none focus:border-loom-copper"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(enq._id)}
                    className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50"
                    title="Delete Enquiry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                {enq.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
