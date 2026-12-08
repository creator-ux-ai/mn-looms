import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') || '';

  const [mobile, setMobile] = useState('');
  const [name, setName] = useState('');
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedInfo, setSubmittedInfo] = useState(null);

  useEffect(() => {
    if (initialSubject) setSubject(initialSubject);
  }, [initialSubject]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const cleanMobile = mobile.replace(/\s+/g, '').trim();
    if (!cleanMobile || cleanMobile.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!message.trim()) {
      setError('Please enter your enquiry message.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/api/enquiries', {
        method: 'POST',
        body: {
          mobile: cleanMobile,
          name: name.trim(),
          subject: subject.trim() || 'General Textile Enquiry',
          message: message.trim(),
        },
      });
      setSubmittedInfo(data);
      setMobile('');
      setName('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err.message || 'Could not send enquiry.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-loom-copper">
          Direct Mill Desk
        </p>
        <h1 className="mt-1 font-serif text-4xl font-bold text-loom-navy">
          Contact & Textile Enquiry
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Looking for bulk bales, custom GSM weaving, greige fabric contracts, or sample swatches?
          Submit your enquiry below without logging in.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-3">
        {/* Contact Details */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-loom-stone bg-white p-6 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-loom-navy">MN Looms Mill Office</h2>
            <div className="mt-5 space-y-4 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-loom-copper" />
                <div>
                  <p className="font-semibold text-loom-navy">Manufacturing Unit</p>
                  <p>Powerloom Textile Industrial Rabkavi</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 text-loom-copper" />
                <div>
                  <p className="font-semibold text-loom-navy">Sales & Dispatch Desk</p>
                  <p>Leave your mobile number and we will call back promptly.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-loom-copper" />
                <div>
                  <p className="font-semibold text-loom-navy">Email</p>
                  <p>vinaymanmi.ai@gmail.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 text-loom-copper" />
                <div>
                  <p className="font-semibold text-loom-navy">Mill Hours</p>
                  <p>24X7</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enquiry Form */}
        <div className="rounded-2xl border border-loom-stone bg-white p-6 shadow-sm sm:p-8 lg:col-span-2">
          {submittedInfo ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="mt-4 font-serif text-3xl font-bold text-loom-navy">
                Enquiry Submitted Successfully
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                Thank you for reaching out to MN Looms. Our textile team will contact you on{' '}
                <strong>{submittedInfo.enquiry.mobile}</strong>.
              </p>
              {submittedInfo.previewMode && (
                <p className="mx-auto mt-3 max-w-md rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                  Preview Mode: Connect MongoDB Atlas in <code>server/.env</code> so enquiries save
                  permanently in your Admin Dashboard.
                </p>
              )}
              <button
                type="button"
                onClick={() => setSubmittedInfo(null)}
                className="mt-6 rounded-full bg-loom-navy px-6 py-2.5 text-sm font-semibold text-white"
              >
                Send Another Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h2 className="font-serif text-2xl font-bold text-loom-navy">Send an Enquiry</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Mobile Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Your Name <span className="font-normal text-slate-400">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name or company name"
                    className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Product or Enquiry Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Bulk order for 40s Cotton Poplin or Custom GSM"
                  className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Message <span className="text-red-600">*</span>
                </label>
                <textarea
                  rows="4"
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us the fabric type, required meters/rolls, GSM, or delivery city..."
                  className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                />
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-loom-copper px-7 py-3 text-sm font-semibold text-white transition hover:bg-loom-copper-dark disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Submit Enquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
