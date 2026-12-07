import { createContext, useContext, useState } from 'react';
import { translations } from '../i18n/translations.js';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('novira_lang') || 'en');

  const toggleLanguage = (nextLang) => {
    const resolved = nextLang || (lang === 'en' ? 'hi' : 'en');
    setLang(resolved);
    localStorage.setItem('novira_lang', resolved);
  };

  /**
   * Resolves a bilingual object `{ en, hi }` with clean English fallback.
   */
  const pickText = (field) => {
    if (!field) return '';
    if (typeof field === 'string') return field;
    return (lang === 'hi' && field.hi) ? field.hi : (field.en || '');
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang: toggleLanguage,
        t: translations[lang] || translations.en,
        pickText,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
