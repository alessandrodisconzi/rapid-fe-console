import type { Component } from "vue";
import PlusCircle from "@primeicons/vue/plus-circle";
import PenToSquare from "@primeicons/vue/pen-to-square";
import PauseCircle from "@primeicons/vue/pause-circle";
import Star from "@primeicons/vue/star";
import ListCheck from "@primeicons/vue/list-check";
import Ban from "@primeicons/vue/ban";
import Verified from "@primeicons/vue/verified";
import AngleDoubleDown from "@primeicons/vue/angle-double-down";
import Equals from "@primeicons/vue/equals";
import ChevronUp from "@primeicons/vue/chevron-up";
import AngleDoubleUp from "@primeicons/vue/angle-double-up";

// Questo file definisce gli stati utilizzati per articoli e ordini nel sistema.
// Ogni stato include valore, titolo, colore, codice esadecimale e icona per la visualizzazione.

export interface StatoUI {
  value: string;
  title: string;
  color: string;
  hex: string;
  icon: Component;
  twClass: string;
}

export interface StatiMap {
  [key: string]: StatoUI;
}

const StatoArticoloUI: Readonly<StatiMap> = Object.freeze({
  INSERITO: {
    value: "INSERITO",
    title: "Inserito",
    color: "black",
    hex: "#000000",
    icon: PlusCircle,
    twClass:
      "bg-neutral-50! dark:bg-neutral-950! text-neutral-700! dark:text-neutral-300!",
  },
  IN_LAVORAZIONE: {
    value: "IN_LAVORAZIONE",
    title: "In Lavorazione",
    color: "blue",
    hex: "#2196F3",
    icon: PenToSquare,
    twClass: "bg-blue-50! dark:bg-blue-950! text-blue-700! dark:text-blue-300!",
  },
  SOSPESO: {
    value: "SOSPESO",
    title: "Sospeso",
    color: "orange-darken-1",
    hex: "#FB8C00",
    icon: PauseCircle,
    twClass:
      "bg-orange-50! dark:bg-orange-950! text-orange-700! dark:text-orange-300!",
  },
  EVADIBILE: {
    value: "EVADIBILE",
    title: "Evadibile",
    color: "purple",
    hex: "#9C27B0",
    icon: Star,
    twClass:
      "bg-purple-50! dark:bg-purple-950! text-purple-700! dark:text-purple-300!",
  },
  EVASO: {
    value: "EVASO",
    title: "Evaso",
    color: "green",
    hex: "#4CAF50",
    icon: ListCheck,
    twClass:
      "bg-green-50! dark:bg-green-950! text-green-700! dark:text-green-300!",
  },
  ANNULLATO: {
    value: "ANNULLATO",
    title: "Annullato",
    color: "orange-darken-4",
    hex: "#E65100",
    icon: Ban,
    twClass: "bg-red-50! dark:bg-red-950! text-red-700! dark:text-red-300!",
  },
  COLLAUDO_OK: {
    value: "COLLAUDO_OK",
    title: "Collaudato",
    color: "light-blue-darken-4",
    hex: "#01579B",
    icon: Verified,
    twClass: "bg-teal-50! dark:bg-teal-950! text-teal-700! dark:text-teal-300!",
  },
});

const StatoOrdineUI: Readonly<StatiMap> = Object.freeze({
  INSERITO: {
    value: "INSERITO",
    title: "Inserito",
    color: "black",
    hex: "#000000",
    icon: PlusCircle,
    twClass:
      "bg-neutral-50! dark:bg-neutral-950! text-neutral-700! dark:text-neutral-300!",
  },
  IN_LAVORAZIONE: {
    value: "IN_LAVORAZIONE",
    title: "In Lavorazione",
    color: "blue",
    hex: "#2196F3",
    icon: PenToSquare,
    twClass: "bg-blue-50! dark:bg-blue-950! text-blue-700! dark:text-blue-300!",
  },
  SOSPESO: {
    value: "SOSPESO",
    title: "Sospeso",
    color: "orange-darken-1",
    hex: "#FB8C00",
    icon: PauseCircle,
    twClass:
      "bg-orange-50! dark:bg-orange-950! text-orange-700! dark:text-orange-300!",
  },
  EVADIBILE: {
    value: "EVADIBILE",
    title: "Evadibile",
    color: "purple",
    hex: "#9C27B0",
    icon: Star,
    twClass:
      "bg-purple-50! dark:bg-purple-950! text-purple-700! dark:text-purple-300!",
  },
  EVASO: {
    value: "EVASO",
    title: "Evaso",
    color: "green",
    hex: "#4CAF50",
    icon: ListCheck,
    twClass:
      "bg-green-50! dark:bg-green-950! text-green-700! dark:text-green-300!",
  },
});

const StatoNonConformitaUI: Readonly<StatiMap> = Object.freeze({
  APERTA: {
    value: "APERTA",
    title: "Aperta",
    color: "black",
    hex: "#000000",
    icon: PlusCircle,
    twClass:
      "bg-amber-50! dark:bg-amber-950! text-amber-700! dark:text-amber-300!",
  },
  IN_LAVORAZIONE: {
    value: "IN_LAVORAZIONE",
    title: "In Lavorazione",
    color: "blue",
    hex: "#2196F3",
    icon: PenToSquare,
    twClass: "bg-blue-50! dark:bg-blue-950! text-blue-700! dark:text-blue-300!",
  },
  CHIUSA: {
    value: "CHIUSA",
    title: "Chiusa",
    color: "green",
    hex: "#4CAF50",
    icon: ListCheck,
    twClass:
      "bg-green-50! dark:bg-green-950! text-green-700! dark:text-green-300!",
  },
});

const StatoGravitaUI: Readonly<StatiMap> = Object.freeze({
  BASSA: {
    value: "BASSA",
    title: "Bassa",
    color: "blue",
    hex: "#2196F3",
    icon: AngleDoubleDown,
    twClass: "bg-sky-50! dark:bg-sky-950! text-sky-700! dark:text-sky-300!",
  },
  MEDIA: {
    value: "MEDIA",
    title: "Media",
    color: "orange-darken-1",
    hex: "#FB8C00",
    icon: Equals,
    twClass:
      "bg-yellow-50! dark:bg-yellow-950! text-yellow-700! dark:text-yellow-300!",
  },
  ALTA: {
    value: "ALTA",
    title: "Alta",
    color: "red",
    hex: "#F44336",
    icon: ChevronUp,
    twClass:
      "bg-orange-50! dark:bg-orange-950! text-orange-700! dark:text-orange-300!",
  },
  CRITICA: {
    value: "CRITICA",
    title: "Critica",
    color: "red-accent-4",
    hex: "#D50000",
    icon: AngleDoubleUp,
    twClass: "bg-red-50! dark:bg-red-950! text-red-700! dark:text-red-300!",
  },
});

export { StatoArticoloUI, StatoOrdineUI, StatoNonConformitaUI, StatoGravitaUI };
