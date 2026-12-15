/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

/** `buildTime` di public/version.json, iniettato da vite.config.mts */
declare const __APP_BUILD_TIME__: string;
interface ImportMetaEnv {
  /** "true" per attivare i mock MSW in dev (src/moks) */
  readonly VITE_ENABLE_MOCKS?: string;
}
