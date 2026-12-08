import { createContext, useContext, useEffect, useState } from 'react';

const InstallContext = createContext();

const DISMISSED_AT_KEY = 'mn_looms_install_dismissed_at';
const INSTALLED_KEY = 'mn_looms_app_installed';
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function checkIsStandalone() {
  if (typeof window === 'undefined') return false;
  const standaloneMedia = window.matchMedia?.('(display-mode: standalone)')?.matches;
  const iosStandalone = window.navigator?.standalone === true;
  let storedInstalled = false;
  try {
    storedInstalled = localStorage.getItem(INSTALLED_KEY) === 'true';
  } catch {
    storedInstalled = false;
  }
  return Boolean(standaloneMedia || iosStandalone || storedInstalled);
}

function wasRecentlyDismissed() {
  try {
    const raw = localStorage.getItem(DISMISSED_AT_KEY);
    if (!raw) return false;
    const timestamp = Number(raw);
    return Number.isFinite(timestamp) && Date.now() - timestamp < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

export function InstallProvider({ children }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(checkIsStandalone);
  const [showInstructionsModal, setShowInstructionsModal] = useState(false);
  const [dismissed, setDismissed] = useState(wasRecentlyDismissed);

  useEffect(() => {
    function handleBeforeInstallPrompt(e) {
      e.preventDefault();
      setDeferredPrompt(e);
    }

    function handleAppInstalled() {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowInstructionsModal(false);
      try {
        localStorage.setItem(INSTALLED_KEY, 'true');
      } catch {
        // Ignore storage errors
      }
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  function dismissInstallPrompt() {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISSED_AT_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  }

  async function triggerInstall() {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        setDeferredPrompt(null);
        if (choiceResult?.outcome === 'accepted') {
          setIsInstalled(true);
          try {
            localStorage.setItem(INSTALLED_KEY, 'true');
          } catch {
            // Ignore storage errors
          }
        } else {
          dismissInstallPrompt();
        }
        return;
      } catch {
        // Fallback to manual install guide if browser prompt throws
      }
    }
    setShowInstructionsModal(true);
  }

  return (
    <InstallContext.Provider
      value={{
        canNativeInstall: Boolean(deferredPrompt),
        isInstalled,
        dismissed,
        showInstructionsModal,
        setShowInstructionsModal,
        dismissInstallPrompt,
        triggerInstall,
      }}
    >
      {children}
    </InstallContext.Provider>
  );
}

export function useInstall() {
  return useContext(InstallContext);
}
