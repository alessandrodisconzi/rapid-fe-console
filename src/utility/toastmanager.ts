import ToastEventBus from "primevue/toasteventbus";
import type { ToastMessageOptions } from "primevue/toast";
import { logger } from "./logger";

type MessageType = "info" | "success" | "warning" | "error";

/** Durata predefinita dei toast che si chiudono da soli (ms) */
const DEFAULT_LIFE = 3000;

const SEVERITY: Record<MessageType, ToastMessageOptions["severity"]> = {
  info: "info",
  success: "success",
  warning: "warn",
  error: "error",
};

/**
 * Mostra un toast PrimeVue. Passa dall'event bus, quindi funziona anche fuori
 * dai componenti (store, utility). Serve il <Toast /> montato in App.vue.
 */
function showToast(
  type: MessageType,
  summary: string | undefined,
  detail: string | undefined,
  autoClose = true,
) {
  ToastEventBus.emit("add", {
    severity: SEVERITY[type] ?? "info",
    summary,
    detail,
    life: autoClose ? DEFAULT_LIFE : undefined,
  } satisfies ToastMessageOptions);
}

export function sendMessage(message: string) {
  showToast("info", message, undefined);
}

export function sendMessageSuccess(message: string) {
  showToast("success", message, undefined);
}

export function sendMessageWarning(message: string) {
  showToast("warning", message, undefined);
}

export function sendMessageError(message: string) {
  showToast("error", message, undefined, false);
}

export function sendApiError(error: unknown, message: string) {
  logger.error(error);
  sendMessageError(message);
}

/** Toast con titolo e dettaglio, usato per i messaggi del websocket */
export function sendCustomToast(
  props: Record<string, unknown>,
  type: MessageType,
  autoClose = true,
) {
  const text = (v: unknown) => (v == null || v === "" ? undefined : String(v));
  showToast(type, text(props.title), text(props.detail), autoClose);
}
