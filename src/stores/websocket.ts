import { defineStore, acceptHMRUpdate, storeToRefs } from "pinia";
import { logger } from "@/utility/logger";
import { useIntervalFn, useWebSocket } from "@vueuse/core";
import { watchEffect, ref, computed } from "vue";
import { sendCustomToast, sendMessageError } from "@/utility";
import { queryClient } from "@/queries/query-client";

interface WsEnvelope {
  type: string;
  data: unknown;
}

interface WsMessage {
  type: string;
  props?: {
    autoClose?: boolean;
  };
  [key: string]: unknown;
}

interface WsAction {
  type: string;
  subType: string;
}

function isWsEnvelope(value: unknown): value is WsEnvelope {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    "data" in value
  );
}

function isWsMessage(value: unknown): value is WsMessage {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    typeof (value as Record<string, unknown>).type === "string"
  );
}

function isWsAction(value: unknown): value is WsAction {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    "subType" in value &&
    typeof (value as Record<string, unknown>).type === "string" &&
    typeof (value as Record<string, unknown>).subType === "string"
  );
}

export const useWebsocketStore = defineStore("websocket", () => {
  const authStore = useAuthenticationStore();

  const { token } = storeToRefs(authStore);

  const url = ref(`${import.meta.env.VITE_APP_WEBSOCKET_URL}`);

  let lastData: string | null = null;
  let lastUrl: string | undefined = undefined;

  const webSocketURL = computed(() => {
    if (token.value) {
      lastUrl = url.value + "?token=" + token.value;
    }

    return lastUrl;
  });

  const { status, data, send, open, close } = useWebSocket(webSocketURL, {
    immediate: false,
    heartbeat: {
      message: "ping",
      scheduler: (cb) => useIntervalFn(cb, 1000 * 25, { immediate: false }),
      pongTimeout: 1000,
    },
    autoReconnect: {
      retries: 100,
      delay: 1000,
      onFailed() {
        sendMessageError(`Failed to connect WebSocket after 100 retries`);
      },
    },
  });

  const colorConnectionStatus = computed(() => {
    if (status.value === "OPEN") {
      return "lime-accent-3";
    } else if (status.value === "CONNECTING") {
      return "yellow-accent-4";
    } else {
      return "red-accent-4";
    }
  });

  watchEffect(() => {
    if (!!data.value && data.value !== "pong" && data.value !== lastData) {
      try {
        const content: unknown = JSON.parse(data.value);
        logger.debug("Websocket: onMessage:", content);

        if (isWsEnvelope(content)) {
          if (content.type === "MESSAGE" && isWsMessage(content.data)) {
            messageDispatcher(content.data);
          } else if (content.type === "ACTION" && isWsAction(content.data)) {
            actionDispatcher(content.data);
          }
        }
      } catch (e) {
        sendMessageError((e as Error).message);
      }

      lastData = data.value;
      setTimeout(() => {
        lastData = null;
      }, 200);
    }
  });

  function messageDispatcher(payload: WsMessage) {
    let autoClose = true;
    const messageType = payload.type.toLowerCase() as
      | "info"
      | "success"
      | "warning"
      | "error";
    if (messageType === "error") {
      autoClose = false;
    }

    if (
      typeof payload.props?.autoClose !== "undefined" &&
      payload.props?.autoClose !== null
    ) {
      autoClose = payload.props.autoClose;
    }
    sendCustomToast(payload, messageType, autoClose);
  }

  function actionDispatcher(action: WsAction) {
    switch (action.type) {
      case "UPDATE":
        updateDispatcher(action);
        break;
    }
  }

  function updateDispatcher(action: WsAction) {
    switch (action.subType) {
      case "USER":
        useAuthentication().refreshUser();
        break;
      case "NOTIFICATION":
        queryClient.invalidateQueries({ queryKey: keys.notifications.all });
        break;
    }
  }

  return {
    status,
    data,
    send,
    open,
    close,
    colorConnectionStatus,
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useWebsocketStore, import.meta.hot));
}
