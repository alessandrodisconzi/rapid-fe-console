/**
 * main.js
 *
 * Bootstraps Vuetify and other plugins then mounts the App`
 */

// Components
import App from "./App.vue";

// Composables
import { createApp } from "vue";

// Plugins
import { auditError, logger } from "@/utility";
import { registerPlugins } from "@/plugins";
import { registerSW } from "virtual:pwa-register";
registerSW({
  immediate: true,
});

const app = createApp(App);
registerPlugins(app);

app.config.errorHandler = (err: any, vm, info) => {
  logger.error("errorHandler: ", err);
  logger.debug("vm: ", vm);
  logger.debug("info: ", info);
  if (!import.meta.env.DEV) {
    auditError(err.stack);
  }
};

app.config.warnHandler = (msg, instance, trace) => {
  console.group("Vue warning");
  console.warn(msg);
  console.log("Component:", instance?.$options?.name);
  console.log("Trace:", trace);
  console.trace();
  console.groupEnd();
};

/**
 * Mock delle API non ancora sviluppate (MSW, vedi src/moks).
 * Solo in dev e con VITE_ENABLE_MOCKS=true: in build il blocco è rimosso insieme a MSW/faker.
 */
async function enableMocking() {
  if (!import.meta.env.DEV || import.meta.env.VITE_ENABLE_MOCKS !== "true")
    return;
  const { startMocking } = await import("./moks/browser");
  await startMocking();
}

enableMocking()
  .catch((err) => logger.error("MSW non avviato: ", err))
  .finally(() => app.mount("#app"));
export { app };
