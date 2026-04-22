import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import * as SecureStore from 'expo-secure-store';
import en from './en.json';
import ru from './ru.json';

const deviceLang = Localization.getLocales()[0]?.languageCode === 'ru' ? 'ru' : 'en';

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ru: { translation: ru } },
  lng: deviceLang,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

// Load saved language preference
SecureStore.getItemAsync('kcal_lang').then(lang => {
  if (lang && lang !== i18n.language) i18n.changeLanguage(lang);
});

export default i18n;
