import { useTranslation } from 'react-i18next';

export const useLocale = () => {
  const { t, i18n } = useTranslation();

  const changeLang = (language: string) => {
    if ((language === 'en-US' || language === 'vi-VN') && language !== i18n.resolvedLanguage) {
      void i18n.changeLanguage(language);
    }
  };

  return { currentLang: i18n.resolvedLanguage ?? 'en-US', changeLang, t };
};

export default useLocale;
