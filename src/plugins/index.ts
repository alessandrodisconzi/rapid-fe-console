/**
 * plugins/index.js
 *
 * Automatically included in `./src/main.js`
 */

// Plugins
import { loadFonts } from "./webfontloader";
import PrimeVue, { primeVueOptions } from "./primevue";
import ConfirmationService from "primevue/confirmationservice";
import DialogService from "primevue/dialogservice";
import ToastService from "primevue/toastservice";
import "./dayjs";
import router from "./router";
import pinia from "./pinia";
import i18n from "./i18n";
import { VueQueryPlugin } from "@tanstack/vue-query";
import { queryClient } from "@/queries/query-client";

export function registerPlugins(app: any) {
  loadFonts();
  app
    .use(i18n)
    .use(PrimeVue, primeVueOptions)
    .use(ConfirmationService)
    .use(DialogService)
    .use(ToastService)
    .use(pinia)
    .use(VueQueryPlugin, { queryClient })
    .use(router);
}
