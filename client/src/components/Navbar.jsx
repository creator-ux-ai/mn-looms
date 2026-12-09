import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Download, Globe, Menu, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useInstall } from '../context/InstallContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cartCount } = useCart();
  const { language, setLanguage, t } = useLanguage();
  const { isInstalled, triggerInstall } = useInstall();

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-loom-copper font-semibold' : 'text-slate-700 hover:text-loom-navy'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full overflow-x-clip border-b border-loom-stone bg-loom-ivory/95 backdrop-blur">
      {/* Subtle top strip */}
      <div className="bg-loom-navy px-3 py-1.5 text-center text-[11px] leading-snug tracking-wide text-loom-sand sm:px-4 sm:text-xs">
        {t.topBanner}
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 sm:py-3.5 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-loom-navy text-loom-gold shadow-sm sm:h-10 sm:w-10">
            <svg viewBox="0 0 32 32" className="h-5 w-5 sm:h-6 sm:w-6" fill="none">
              <path d="M5 9H27M5 16H27M5 23H27" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M10 5V27M22 5V27" stroke="#B85D3B" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <div className="min-w-0">
            <span className="block truncate font-serif text-lg font-bold leading-tight tracking-tight text-loom-navy sm:text-2xl">
              MN Looms
            </span>
            <p className="truncate text-[9px] font-semibold tracking-[0.06em] text-loom-copper sm:text-[10px] sm:tracking-[0.14em]">
              {t.brandSubtitle}
            </p>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/" className={navLinkClass} end>
            {t.nav.home}
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            {t.nav.shop}
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            {t.nav.about}
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            {t.nav.contact}
          </NavLink>
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          {/* Kannada / English Switcher */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-full border border-loom-stone bg-white p-0.5 text-[11px] font-semibold shadow-sm sm:text-xs"
          >
            <Globe className="ml-2 hidden h-3.5 w-3.5 text-slate-400 sm:block" />
            <button
              type="button"
              onClick={() => setLanguage('kn')}
              className={`rounded-full px-2 py-1 transition sm:px-2.5 sm:py-1.5 ${
                language === 'kn'
                  ? 'bg-loom-navy text-white'
                  : 'text-slate-600 hover:text-loom-navy'
              }`}
            >
              ಕನ್ನಡ
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`rounded-full px-2 py-1 transition sm:px-2.5 sm:py-1.5 ${
                language === 'en'
                  ? 'bg-loom-navy text-white'
                  : 'text-slate-600 hover:text-loom-navy'
              }`}
            >
              EN
            </button>
          </div>

          <Link
            to="/cart"
            className="relative inline-flex items-center gap-1.5 rounded-full border border-loom-stone bg-white px-2.5 py-1.5 text-sm font-semibold text-loom-navy shadow-sm transition hover:border-loom-navy sm:px-4 sm:py-2"
          >
            <ShoppingBag className="h-4 w-4 text-loom-copper" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            {cartCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-loom-copper px-1.5 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg border border-loom-stone bg-white p-1.5 text-loom-navy sm:p-2 md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-loom-stone bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" className={navLinkClass} onClick={() => setMobileOpen(false)} end>
              {t.nav.home}
            </NavLink>
            <NavLink to="/shop" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              {t.nav.shop}
            </NavLink>
            <NavLink to="/about" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              {t.nav.about}
            </NavLink>
            <NavLink to="/contact" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              {t.nav.contact}
            </NavLink>

            {!isInstalled && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  triggerInstall();
                }}
                className="mt-1 inline-flex w-fit items-center gap-2 rounded-full bg-loom-copper px-4 py-2 text-xs font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                {t.nav.installApp}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
