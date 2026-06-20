import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import am from './am.json';

/**
 * i18next setup (PLan.MD §8.5). English default, Amharic (አማርኛ) available.
 * Both LTR. The active locale is persisted per user in Settings (Phase 8);
 * for now we persist a simple choice in localStorage.
 */
export const SUPPORTED_LOCALES = ['en', 'am'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

const stored = (typeof localStorage !== 'undefined' &&
  localStorage.getItem('asanti.locale')) as Locale | null;

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    am: { translation: am },
  },
  lng: stored ?? 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
