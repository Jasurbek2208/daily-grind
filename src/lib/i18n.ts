import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from '@/locales/en.json';
import uz from '@/locales/uz.json';
import ru from '@/locales/ru.json';

export const LANG_KEY = 'dg_lang';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧', native: 'English' },
  { code: 'uz', label: "O'zbek", flag: '🇺🇿', native: "O'zbek" },
  { code: 'ru', label: 'Русский', flag: '🇷🇺', native: 'Русский' }
] as const;

export type LangCode = 'en' | 'uz' | 'ru';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      uz: { translation: uz },
      ru: { translation: ru }
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'uz', 'ru'],
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: LANG_KEY,
      caches: ['localStorage']
    },
    interpolation: { escapeValue: false }
  });

export default i18n;

export function setLanguage(code: LangCode): void {
  localStorage.setItem(LANG_KEY, code);
  i18n.changeLanguage(code);
}

export function hasChosenLanguage(): boolean {
  return !!localStorage.getItem(LANG_KEY);
}

export function getCurrentLanguage(): LangCode {
  const lang = i18n.language || 'en';
  const code = lang.split('-')[0] as LangCode;
  return (['en', 'uz', 'ru'] as const).includes(code) ? code : 'en';
}
