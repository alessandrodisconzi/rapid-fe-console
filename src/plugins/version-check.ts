import type { Router } from "vue-router";
import { logger } from "@/utility/logger";

/**
 * Rileva il rilascio di una nuova versione del frontend.
 *
 * Ogni build genera `version.json` (vedi generate-version.js) e incorpora
 * lo stesso `buildTime` nel bundle come `__APP_BUILD_TIME__`. Periodicamente
 * e al ritorno in primo piano si confronta il file pubblicato con quello del
 * bundle in esecuzione; se differiscono, l'app viene ricaricata alla prossima
 * navigazione, così da non interrompere operazioni in corso (es. il login).
 */

const CHECK_INTERVAL_MS = 5 * 60 * 1000;

// Vite non garantisce lo slash finale su BASE_URL (es. VITE_BASE_PATH=/rapid)
const VERSION_URL = `${import.meta.env.BASE_URL.replace(/\/?$/, "/")}version.json`;

let newVersionAvailable = false;

async function checkForNewVersion() {
  if (newVersionAvailable) return;
  try {
    const res = await fetch(`${VERSION_URL}?t=${Date.now()}`, {
      cache: "no-store",
    });
    if (!res.ok) return;
    const { buildTime } = (await res.json()) as { buildTime?: string };
    if (buildTime && buildTime !== __APP_BUILD_TIME__) {
      logger.debug("Nuova versione disponibile:", buildTime);
      newVersionAvailable = true;
    }
  } catch {
    // Rete assente o file non disponibile: si riprova al prossimo controllo.
  }
}

export function setupVersionCheck(router: Router) {
  if (import.meta.env.DEV) return;

  setInterval(checkForNewVersion, CHECK_INTERVAL_MS);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) checkForNewVersion();
  });

  router.beforeEach((to, from) => {
    // Al primo caricamento il bundle è già l'ultimo: niente da fare.
    if (!newVersionAvailable || !from.name) return;
    window.location.assign(router.resolve(to).href);
    return false;
  });
}
