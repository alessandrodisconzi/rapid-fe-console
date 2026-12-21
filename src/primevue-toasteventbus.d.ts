/**
 * PrimeVue non pubblica i tipi di `primevue/toasteventbus`. È l'event bus che
 * ToastService usa internamente: lo usa utility/toastmanager per mostrare i
 * toast anche fuori dai componenti.
 */
declare module "primevue/toasteventbus" {
  import type { ToastMessageOptions } from "primevue/toast";

  const ToastEventBus: {
    emit(type: "add", message: ToastMessageOptions): void;
    emit(type: "remove", message: ToastMessageOptions): void;
    emit(type: "remove-group", group: string): void;
    emit(type: "remove-all-groups"): void;
  };
  export default ToastEventBus;
}
