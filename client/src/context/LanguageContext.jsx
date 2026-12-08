import { createContext, useContext, useEffect, useState } from 'react';
import {
  localizeCategory,
  localizeProductField,
  localizeSpecValue,
  localizeStatus,
  localizeUnit,
  translations,
} from '../i18n/translations';

const LanguageContext = createContext();
const LANGUAGE_STORAGE_KEY = 'mn_looms_language';

function getInitialLanguage() {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'kn' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage read errors and default to Kannada
  }
  return 'kn';
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(getInitialLanguage);

  useEffect(() => {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage write errors
    }
    document.documentElement.lang = language;
    document.title = translations[language].siteTitle;
  }, [language]);

  function toggleLanguage() {
    setLanguage((prev) => (prev === 'kn' ? 'en' : 'kn'));
  }

  const t = translations[language];

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        localizeCategory: (name, description) => localizeCategory(name, description, language),
        localizeUnit: (unit) => localizeUnit(unit, language),
        localizeStatus: (status) => localizeStatus(status, language),
        localizeSpecValue: (value) => localizeSpecValue(value, language),
        localizeProductField: (product, field) => localizeProductField(product, field, language),
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
