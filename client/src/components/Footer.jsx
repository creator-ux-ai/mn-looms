import { Link } from 'react-router-dom';
import { CheckCircle2, Download, Factory, Mail, MapPin, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useInstall } from '../context/InstallContext';

export default function Footer() {
  const { t } = useLanguage();
  const { isInstalled, triggerInstall } = useInstall();

  return (
    <footer className="border-t border-loom-stone bg-loom-navy text-loom-sand">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand Summary */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <Factory className="h-6 w-6 text-loom-gold" />
              <span className="font-serif text-2xl font-bold text-white">MN Looms</span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              {t.footer.desc}
            </p>

            {/* Permanent Install App Option */}
            <div className="mt-5">
              {isInstalled ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  {t.nav.appInstalled}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={triggerInstall}
                  className="inline-flex items-center gap-2 rounded-full border border-loom-gold/50 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-loom-copper"
                >
                  <Download className="h-4 w-4 text-loom-gold" />
                  {t.footer.installLink}
                </button>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-loom-gold">
              {t.footer.explore}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/shop" className="transition hover:text-white">
                  {t.footer.shopLink}
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-white">
                  {t.footer.aboutLink}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-white">
                  {t.footer.contactLink}
                </Link>
              </li>
              <li>
                <Link to="/cart" className="transition hover:text-white">
                  {t.footer.cartLink}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Admin */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-loom-gold">
              {t.footer.millDesk}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-loom-copper" />
                <a href="tel:+919743380815" className="transition hover:text-white">
                  +91 9743380815
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-loom-copper" />
                <a href="mailto:vinaymanmi.ai@gmail.com" className="transition hover:text-white">
                  vinaymanmi.ai@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-loom-copper" />
                <span>{t.footer.location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} MN Looms. {t.footer.rights}
          </p>
          <Link to="/admin/login" className="transition hover:text-loom-gold">
            {t.footer.adminPortal}
          </Link>
        </div>
      </div>
    </footer>
  );
}
