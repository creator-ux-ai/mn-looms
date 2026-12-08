import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Download, Monitor, Share, Smartphone, X } from 'lucide-react';
import { useInstall } from '../context/InstallContext';
import { useLanguage } from '../context/LanguageContext';

export default function InstallAppBanner() {
  const { pathname } = useLocation();
  const { t, language } = useLanguage();
  const {
    isInstalled,
    dismissed,
    showInstructionsModal,
    setShowInstructionsModal,
    dismissInstallPrompt,
    triggerInstall,
  } = useInstall();

  const [readyToShow, setReadyToShow] = useState(false);

  // Show popup only after customer has loaded the page and had a moment to interact
  useEffect(() => {
    if (isInstalled || dismissed) return;

    const timer = setTimeout(() => {
      setReadyToShow(true);
    }, 5500);

    function handleScrollTrigger() {
      if (window.scrollY > 240) {
        setReadyToShow(true);
      }
    }

    window.addEventListener('scroll', handleScrollTrigger, { passive: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScrollTrigger);
    };
  }, [isInstalled, dismissed]);

  // Never interrupt checkout, order confirmation, or admin routes
  const isSuppressedRoute =
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/order-confirmation') ||
    pathname.startsWith('/admin');

  const shouldRenderPopup = readyToShow && !isInstalled && !dismissed && !isSuppressedRoute;

  return (
    <>
      {shouldRenderPopup && (
        <div
          role="dialog"
          aria-label={t.install.title}
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl border border-loom-stone bg-white p-4 shadow-2xl sm:left-auto sm:right-6"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-loom-navy text-loom-gold shadow-sm">
              <img src="/icons/icon.svg" alt="MN Looms" className="h-9 w-9 rounded-lg" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-serif text-lg font-bold leading-snug text-loom-navy">
                  {t.install.title}
                </h3>
                <button
                  type="button"
                  onClick={dismissInstallPrompt}
                  aria-label={t.install.laterBtn}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {language === 'en' ? t.install.descEn : t.install.desc}
              </p>

              <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={triggerInstall}
                  className="inline-flex items-center gap-1.5 rounded-full bg-loom-copper px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-loom-copper-dark"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t.install.installBtn}
                </button>
                <button
                  type="button"
                  onClick={dismissInstallPrompt}
                  className="rounded-full border border-loom-stone px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-loom-navy"
                >
                  {t.install.laterBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fallback Manual Home-Screen Instructions Modal (for iOS Safari / browsers without native prompt) */}
      {showInstructionsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-3xl border border-loom-stone bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-loom-stone pb-3">
              <h3 className="font-serif text-xl font-bold text-loom-navy">
                {t.install.guideTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowInstructionsModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label={t.install.closeBtn}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-700">
              <div className="flex items-start gap-3 rounded-xl bg-loom-ivory p-3">
                <Share className="mt-0.5 h-4 w-4 shrink-0 text-loom-copper" />
                <p>{t.install.guideIos}</p>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-loom-ivory p-3">
                <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-loom-copper" />
                <p>{t.install.guideAndroid}</p>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-loom-ivory p-3">
                <Monitor className="mt-0.5 h-4 w-4 shrink-0 text-loom-copper" />
                <p>{t.install.guideDesktop}</p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowInstructionsModal(false)}
                className="rounded-full bg-loom-navy px-6 py-2 text-xs font-semibold text-white hover:bg-loom-copper"
              >
                {t.install.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
