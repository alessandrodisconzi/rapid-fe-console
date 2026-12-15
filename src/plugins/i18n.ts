import { createI18n } from "vue-i18n";
import myIt from "@/locales/it.json";
import myEn from "@/locales/en.json";

const messages = {
  en: myEn,
  it: myIt,
};

export default createI18n({
  legacy: false,
  locale: "it",
  fallbackLocale: "en",
  messages,
});
