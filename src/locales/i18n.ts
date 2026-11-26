import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enUS from './en-US';
import viVN from './vi-VN';

const resources = {
  'vi-VN': { translation: viVN },
  'en-US': {
    translation: enUS,
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('language') === 'vi-VN' ? 'vi-VN' : 'en-US',
    fallbackLng: 'en-US',
    supportedLngs: ['en-US', 'vi-VN'],
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;