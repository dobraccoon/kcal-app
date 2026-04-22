import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import ru from './ru.json';

const savedLang = localStorage.getItem('kcal_lang');
const browserLang = navigator.language?.startsWith('ru') ? 'ru' : 'en';

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ru: { translation: ru } },
  lng: savedLang || browserLang,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
