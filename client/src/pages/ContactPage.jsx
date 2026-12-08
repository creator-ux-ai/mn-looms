import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest } from '../utils/api';

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') || '';
  const { t } = useLanguage();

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

  const whatsappText = subject.trim()
    ? `${t.contact.whatsappDefaultText} (${subject.trim()})`
    : t.contact.whatsappDefaultText;
  const whatsappUrl = `https://wa.me/919743380815?text=${encodeURIComponent(whatsappText)}`;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const cleanMobile = mobile.replace(/\s+/g, '').trim();
    if (!cleanMobile || cleanMobile.length < 10) {
      setError(t.contact.errMobile);
      return;
    }
    if (!message.trim()) {
      setError(t.contact.errMessage);
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/api/enquiries', {
        method: 'POST',
        body: {
          mobile: cleanMobile,
          name: name.trim(),
          subject: subject.trim() || 'Saree Enquiry',
          message: message.trim(),
        },
      });
      setSubmittedInfo(data);
      setMobile('');
      setName('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err.message || t.contact.errGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-loom-copper">
          {t.contact.tag}
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-loom-navy sm:text-4xl">
          {t.contact.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">{t.contact.subtitle}</p>
      </div>

      <div className="grid gap-10 lg:grid-cols-3">
        {/* Contact Details */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-loom-stone bg-white p-6 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-loom-navy">
              {t.contact.officeTitle}
            </h2>
            <div className="mt-5 space-y-4 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-loom-copper" />
                <div>
                  <p className="font-semibold text-loom-navy">{t.contact.unitLabel}</p>
                  <p>{t.contact.unitValue}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-loom-copper" />
                <div>
                  <p className="font-semibold text-loom-navy">{t.contact.deskLabel}</p>
                  <a
                    href="tel:+919743380815"
                    className="font-semibold text-loom-copper hover:underline"
                  >
                    +91 9743380815
                  </a>
                  <p className="mt-0.5 text-xs">{t.contact.deskValue}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-loom-copper" />
                <div>
                  <p className="font-semibold text-loom-navy">{t.contact.emailLabel}</p>
                  <a href="mailto:vinaymanmi.ai@gmail.com" className="hover:underline">
                    vinaymanmi.ai@gmail.com
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-loom-copper" />
                <div>
                  <p className="font-semibold text-loom-navy">{t.contact.hoursLabel}</p>
                  <p>{t.contact.hoursValue}</p>
                </div>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              {t.contact.whatsappBtn}
            </a>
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
                {t.contact.successTitle}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                {t.contact.successDesc.replace('{mobile}', submittedInfo.enquiry.mobile)}
              </p>
              <button
                type="button"
                onClick={() => setSubmittedInfo(null)}
                className="mt-6 rounded-full bg-loom-navy px-6 py-2.5 text-sm font-semibold text-white"
              >
                {t.contact.sendAnotherBtn}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h2 className="font-serif text-2xl font-bold text-loom-navy">
                {t.contact.formTitle}
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    {t.contact.mobileLabel} <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder={t.contact.mobilePlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    {t.contact.nameLabel}{' '}
                    <span className="font-normal text-slate-400">{t.contact.optional}</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.contact.namePlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  {t.contact.subjectLabel}
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t.contact.subjectPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  {t.contact.messageLabel} <span className="text-red-600">*</span>
                </label>
                <textarea
                  rows="4"
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.contact.messagePlaceholder}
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
                {submitting ? t.contact.sendingBtn : t.contact.submitBtn}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
