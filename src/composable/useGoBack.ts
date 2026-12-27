import { toValue, type MaybeRefOrGetter } from "vue";
import type { RouteLocationRaw } from "vue-router";

/**
 * "Indietro" basato sulla cronologia del browser: funziona a qualsiasi profondità
 * (tabella → documenti articolo → documenti cliente → indietro → indietro) e
 * riporta la pagina precedente con i suoi parametri.
 *
 * Vue Router salva in `history.state.back` la voce precedente dell'app: se manca
 * (link diretto, nuova scheda) si va su `fallback`.
 */
export function useGoBack(fallback: MaybeRefOrGetter<RouteLocationRaw>) {
  const router = useRouter();

  return () =>
    window.history.state?.back
      ? router.back()
      : router.push(toValue(fallback));
}
