// import ErrorApiMessage from "@/components/notifiche/ErrorApiMessage.vue";
// import type { ProblemDetail } from "@/services/api-schema";
import { toast } from "vue3-toastify";
import { logger } from "./logger";
import Msg from "@/components/ui/notifications/Msg.vue";
// export function sendApiError(error: ProblemDetail) {
//   toast.error(ErrorApiMessage, {
//     data: error,
//   });
//   console.error(error);
// }

export function sendMessage(message: string) {
  toast.info(message);
}

export function sendMessageSuccess(message: string) {
  toast.success(message);
}

export function sendMessageWarning(message: string) {
  toast.warning(message);
}

export function sendMessageError(message: string) {
  toast.error(message, { autoClose: false });
}

export function sendApiError(error: unknown, message: string) {
  logger.error(error);
  sendMessageError(message);
}

export function sendCustomToast(
  props: any,
  type: "info" | "success" | "warning" | "error",
  autoClose = true,
) {
  toast(Msg, {
    data: props,
    type,
    autoClose,
  });
}
