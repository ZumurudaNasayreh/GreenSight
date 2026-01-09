import i18next from "i18next";
import { initReactI18next } from "react-i18next";

import en from "../locales/en.json";
import ar from "../locales/ar.json";
import sp from "../locales/sp.json";

export const languagesResources = {
  en: { translation: en },
  ar: { translation: ar },
  sp: { translation: sp },
};

i18next.use(initReactI18next).init({
  compatibilityJSON: "v4",
  lng: "ar",
  fallbackLng: "en",
  resources: languagesResources,
  interpolation: {
    escapeValue: false,
  },
});

export const translation = (key, params = {}) => {
  const translated = i18next.t(key, params);

  if (translated === key) {
    const [group, sub] = key.split(".");
    const lang = i18next.language;
    const data = i18next.getResourceBundle(lang, "translation");

    if (sub && data[group] && typeof data[group] === "object") {
      const value = data[group][sub];
      if (value) {
        return value.replace(
          /{{(.*?)}}/g,
          (_, match) => params[match.trim()] ?? ""
        );
      }
    }

    return data[key] || key;
  }

  return translated;
};

export const changeLan = async (lan) => {
  await i18next.changeLanguage(lan);
};

export default i18next;
