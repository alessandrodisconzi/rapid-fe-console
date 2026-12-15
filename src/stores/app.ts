import {
  CalendarClock,
  CartArrowDown,
  Clock,
  Cog,
  ExclamationTriangle,
  Home,
  Microchip,
  WavePulse,
} from "@primeicons/vue";
import { defineStore, acceptHMRUpdate } from "pinia";
import { ref, shallowRef, computed, type Component } from "vue";
import type { RouteLocationNormalizedLoadedGeneric } from "vue-router";

interface MenuBase {
  key: string;
  title: string;
  icon?: Component;
  /** Permesso richiesto */
  permission?: string;
  /** Basta uno dei permessi elencati */
  permissions?: string[];
}
export interface MenuLink extends MenuBase {
  to: string;
}
export interface MenuGroup extends MenuBase {
  subItems: MenuLink[];
}
export type MenuItem = MenuLink | MenuGroup;

interface PreviousRoute {
  name: string | symbol | null | undefined;
  path: string;
  fullPath: string;
}

export const isMenuGroup = (item: MenuItem): item is MenuGroup =>
  "subItems" in item;

export const useAppStore = defineStore(
  "app",
  () => {
    // State
    const demo = ref(true);
    // shallowRef: le icone sono componenti e non devono diventare reattive
    const menu = shallowRef<MenuItem[]>([
      {
        key: "dashboard",
        title: "Dashboard",
        icon: Home,
        to: "/",
      },
      {
        key: "ordini",
        title: "Ordini",
        icon: CartArrowDown,
        to: "/ordini",
      },
      {
        key: "articoli",
        title: "Articoli",
        icon: Microchip,
        to: "/articoli",
      },
      {
        key: "cartellini",
        title: "Cartellini",
        icon: Clock,
        to: "/cartellini",
        permissions: [
          Permessi.CARTELLINO.PRODUZIONE.READ,
          Permessi.CARTELLINO.COLLAUDO.READ,
        ],
      },
      {
        key: "nc",
        title: "Non Conformità",
        icon: ExclamationTriangle,
        to: "/non-conformita",
        permission: Permessi.NC.READ,
      },
      {
        key: "pianificazione",
        title: "Pianificazione",
        icon: CalendarClock,
        to: "/pianificazione",
        permission: undefined, // TODO: aggiungere permesso
      },
      {
        key: "stat",
        title: "Statistiche",
        icon: WavePulse,
        permission: Permessi.STATISTICHE,
        subItems: [
          { label: "Lavorazione", to: "lavorazione" },
          { label: "Non conformità", to: "non-conformita" },
          { label: "Qualità", to: "qualita" },
        ].map((s) => ({
          key: `stat-${s}`,
          title: s.label,
          to: `/statistiche/${s.to}`,
        })),
      },
      {
        key: "impostazioni",
        title: "Impostazioni",
        icon: Cog,
        to: "/settings",
        permission: Permessi.SETTINGS,
        subItems: [
          { label: "Utenti", to: "utenti" },
          { label: "Ruoli", to: "ruoli" },
          { label: "Clienti", to: "clienti" },
          { label: "Certificati", to: "certificati" },
          { label: "Checklists", to: "checklists" },
          { label: "Registro articoli", to: "codici-articolo" },
          { label: "Permessi", to: "permessi" },
          { label: "Colonne tabelle", to: "colonne-tabelle" },
        ].map((s) => ({
          key: `stat-${s}`,
          title: s.label,
          to: `/settings/${s.to}`,
        })),
      },
    ]);

    const STORAGE_KEY = "theme-preset";

    const themePreset = ref(localStorage.getItem(STORAGE_KEY));
    const apiVersion = ref<any>(undefined);
    const navigationSidebar = ref(true);
    const showCartellini = ref(false);
    const previousRoute = ref<PreviousRoute>();

    // Getters
    const isDemo = computed(() => demo.value);
    const getApiVersion = computed(() => apiVersion.value?.version);

    // Actions
    const setDemo = (value: boolean) => {
      demo.value = value;
    };

    const setThemePreset = (value: string) => {
      localStorage.setItem(STORAGE_KEY, value);
    };

    const setPreviousRoute = (route: RouteLocationNormalizedLoadedGeneric) => {
      previousRoute.value = {
        name: route.name,
        path: route.path,
        fullPath: route.fullPath,
      };
    };

    const toggleNavigationSidebar = () => {
      navigationSidebar.value = !navigationSidebar.value;
    };

    // const toggleShowCartellini = () => {
    //   showCartellini.value = !showCartellini.value;
    // };

    // const closeCartellini = () => {
    //   showCartellini.value = false;
    // };

    // const resetAllStore = () => {
    //   useArticoliStore().$reset();
    //   useCartelliniStore().$reset();
    //   useClientiStore().$reset();
    //   useCodiciArticoloStore().$reset();
    //   useDestinazioniStore().$reset();
    //   useDialogsStore().$reset();
    //   useDocumentiStore().$reset();
    //   useTemplateStore().$reset();
    //   useOrdiniStore().$reset();
    //   usePermissionsStore().$reset();
    //   useUploadStore().$reset();
    //   useUserStore().$reset();
    //   useUtilsStore().$reset();
    //   useWebsocketStore().close();
    // };

    return {
      demo,
      menu,
      themePreset,
      apiVersion,
      navigationSidebar,
      showCartellini,
      previousRoute,
      isDemo,
      getApiVersion,
      setDemo,
      setThemePreset,
      setPreviousRoute,
      toggleNavigationSidebar,
      // toggleShowCartellini,
      // closeCartellini,
      // resetAllStore,
    };
  },
  {
    // `menu` contiene componenti (icone): non serializzabili in JSON
    persist: { omit: ["menu"] },
  },
);

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAppStore, import.meta.hot));
}
