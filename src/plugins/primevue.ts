/**
 * plugins/primevue.ts
 *
 * Documentazione: https://primevue.org
 */

// Styles
import "@/styles/tailwind.css";
import "@/styles/main.scss";

import PrimeVue from "primevue/config";
import type { PrimeVueConfiguration } from "primevue/config";
import { presets } from "@/themes/preset";

const saved = localStorage.getItem("theme-preset") as
  | keyof typeof presets
  | null;

/*
Colori DIS.EL.
#00687d Scuro
#007389 Chiaro
#41af64 Verde chiaro
*/

/** Classe applicata a <html> per attivare il tema scuro */
export const DARK_MODE_CLASS = "app-dark";

// Ripristina la classe dark al boot (es. reload o URL digitato a mano):
// il watch in useThemePreset scatta solo sui cambi successivi
document.documentElement.classList.toggle(DARK_MODE_CLASS, saved === "dark");

export const primeVueOptions: PrimeVueConfiguration = {
  ripple: true,
  inputVariant: "outlined",
  theme: {
    preset: presets[saved && saved in presets ? saved : "default"],
    options: {
      darkModeSelector: `.${DARK_MODE_CLASS}`,
      cssLayer: {
        name: "primevue",
        order: "theme, base, primevue",
      },
    },
  },
  license:
    "eyJpZCI6ImUwMzQ2OGZhLTM3MTEtNGZlYS1iNGIyLTJhN2Q4NjY0YWMxZSIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3OTQ3NDAyMzYsImV4cCI6MTgyNjI3NjIzNn0.3jJ16TQdH4a9WfLZktcKcn9cNk1VGaVIpB4KQYgUVK2slxXzl9Yh0_3_7pb4_yzWRy2Gvz6WDZ_Wrgq3UxkYBw",
  locale: {
    // Traduzioni principali; le chiavi mancanti usano il default inglese
    accept: "Sì",
    reject: "No",
    choose: "Scegli",
    upload: "Carica",
    cancel: "Annulla",
    clear: "Pulisci",
    apply: "Applica",
    today: "Oggi",
    weak: "Debole",
    medium: "Media",
    strong: "Forte",
    passwordPrompt: "Inserisci una password",
    emptyMessage: "Nessun risultato",
    emptyFilterMessage: "Nessun risultato",
    searchMessage: "{0} risultati disponibili",
    selectionMessage: "{0} elementi selezionati",
    emptySelectionMessage: "Nessun elemento selezionato",
    emptySearchMessage: "Nessun risultato",
    dayNames: [
      "Domenica",
      "Lunedì",
      "Martedì",
      "Mercoledì",
      "Giovedì",
      "Venerdì",
      "Sabato",
    ],
    dayNamesShort: ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"],
    dayNamesMin: ["D", "L", "M", "M", "G", "V", "S"],
    monthNames: [
      "Gennaio",
      "Febbraio",
      "Marzo",
      "Aprile",
      "Maggio",
      "Giugno",
      "Luglio",
      "Agosto",
      "Settembre",
      "Ottobre",
      "Novembre",
      "Dicembre",
    ],
    monthNamesShort: [
      "Gen",
      "Feb",
      "Mar",
      "Apr",
      "Mag",
      "Giu",
      "Lug",
      "Ago",
      "Set",
      "Ott",
      "Nov",
      "Dic",
    ],
    fileSizeTypes: ["B", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"],
    firstDayOfWeek: 1,
    dateFormat: "dd/mm/yy",
  },
};

export default PrimeVue;
