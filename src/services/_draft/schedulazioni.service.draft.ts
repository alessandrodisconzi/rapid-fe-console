// Scritto a mano: l'endpoint è ancora in bozza (api-schema.draft.ts).
// Da sostituire col service generato quando il backend lo rilascia.
import { apiClient } from "@/services/_shared/client";
import { unwrap } from "@/services/_shared/unwrap";

export const schedulazioniServiceDraft = {
  /** Team di lavoro con le loro attività per il cliente indicato */
  findByCliente: (clienteId: number, signal?: AbortSignal) =>
    unwrap(
      apiClient.GET("/api/v1/schedulazioni", {
        params: { query: { clienteId } },
        signal,
      }),
    ),
};
