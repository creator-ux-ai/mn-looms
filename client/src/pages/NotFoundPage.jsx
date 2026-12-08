import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-loom-sand text-loom-copper">
        <Compass className="h-8 w-8" />
      </div>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-loom-copper">
        {t.notFound.badge}
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-loom-navy sm:text-4xl">
        {t.notFound.title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">{t.notFound.desc}</p>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-loom-navy px-6 py-3 text-sm font-semibold text-white transition hover:bg-loom-copper"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.notFound.homeBtn}
        </Link>
        <Link
          to="/shop"
          className="rounded-full border border-loom-stone bg-white px-6 py-3 text-sm font-semibold text-loom-navy transition hover:border-loom-navy"
        >
          {t.notFound.shopBtn}
        </Link>
      </div>
    </div>
  );
}
