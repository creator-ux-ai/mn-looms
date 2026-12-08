import { Link } from 'react-router-dom';
import { CheckCircle2, Cpu, Factory, Ruler } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <div>
      {/* Header */}
      <section className="bg-loom-navy py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-loom-gold">
            {t.about.tag}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold sm:text-5xl">{t.about.title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            {t.about.subtitle}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl border border-loom-stone bg-white p-3 shadow-sm">
            <img
              src="/images/about-mill.svg"
              alt="MN Looms Powerloom Manufacturing Unit"
              className="w-full rounded-2xl object-cover"
            />
          </div>

          <div>
            <h2 className="font-serif text-3xl font-bold text-loom-navy">{t.about.unitTitle}</h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              {t.about.unitDesc}
            </p>

            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-loom-copper" />
                <span>
                  <strong>{t.about.point1Title}</strong> {t.about.point1Desc}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-loom-copper" />
                <span>
                  <strong>{t.about.point2Title}</strong> {t.about.point2Desc}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-loom-copper" />
                <span>
                  <strong>{t.about.point3Title}</strong> {t.about.point3Desc}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* 3 Process Cards */}
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-loom-stone bg-white p-7">
            <Cpu className="h-7 w-7 text-loom-copper" />
            <h3 className="mt-4 font-serif text-2xl font-bold text-loom-navy">
              {t.about.step1Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.about.step1Desc}</p>
          </div>
          <div className="rounded-2xl border border-loom-stone bg-white p-7">
            <Factory className="h-7 w-7 text-loom-copper" />
            <h3 className="mt-4 font-serif text-2xl font-bold text-loom-navy">
              {t.about.step2Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.about.step2Desc}</p>
          </div>
          <div className="rounded-2xl border border-loom-stone bg-white p-7">
            <Ruler className="h-7 w-7 text-loom-copper" />
            <h3 className="mt-4 font-serif text-2xl font-bold text-loom-navy">
              {t.about.step3Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.about.step3Desc}</p>
          </div>
        </div>

        <div className="mt-14 rounded-3xl bg-loom-sand p-8 text-center sm:p-12">
          <h2 className="font-serif text-3xl font-bold text-loom-navy">{t.about.ctaTitle}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">{t.about.ctaDesc}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              to="/shop"
              className="rounded-full bg-loom-copper px-7 py-3 text-sm font-semibold text-white transition hover:bg-loom-copper-dark"
            >
              {t.about.browseBtn}
            </Link>
            <Link
              to="/contact"
              className="rounded-full bg-loom-navy px-7 py-3 text-sm font-semibold text-white transition hover:bg-loom-navy-light"
            >
              {t.about.enquiryBtn}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
