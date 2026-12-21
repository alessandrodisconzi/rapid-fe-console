<script setup lang="ts">
// import { logger } from "./utility";
import DynamicDialog from "primevue/dynamicdialog";
import Toast from "primevue/toast";
import layoutWrapper from "./layout/layout-wrapper.vue";

// const dialogsStore = useDialogsStore();

// const authStore = useAuthenticationStore();
// const { isAuthenticated } = storeToRefs(authStore);

// const websocket = useWebsocketStore();
// const { status } = storeToRefs(websocket);

// const { clearOldThumb } = useThumbnailCache();

// watch(
//   () => appStore.isThemeDark,
//   (dark) => document.documentElement.classList.toggle(DARK_MODE_CLASS, !!dark),
//   { immediate: true },
// );

// document.addEventListener("visibilitychange", () => {
//   if (document.hidden) {
//     logger.debug("L'app è in background.");
//   } else {
//     logger.debug("L'app è tornata in primo piano.");
//     const instance = getCurrentInstance();
//     instance?.proxy?.$forceUpdate();

//     if (isAuthenticated.value && status.value === "CLOSED") {
//       websocket.open();
//     }
//   }
// });
</script>
<template>
  <div class="app">
    <layout-wrapper />
    <!-- Outlet unico per le dialog aperte con useDialog() di PrimeVue -->
    <DynamicDialog />
    <!-- Outlet unico per i toast (utility/toastmanager e useToast()) -->
    <Toast position="top-right" />
    <!-- <component
    :is="dialog.component"
    v-for="dialog in dialogsStore.dialogs.values()"
    :key="dialog.guid"
    v-bind="{ guid: dialog.guid, ...dialog.props }"
  /> -->
  </div>
</template>
