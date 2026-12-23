// Scritto a mano: l'endpoint è ancora in bozza (api-schema.draft.ts).
// Da sostituire col service generato quando il backend lo rilascia.
import { apiClient } from "@/services/_shared/client";
import { unwrap } from "@/services/_shared/unwrap";

export const tableHeadersServiceDraft = {
  /** Elimina una configurazione delle colonne */
  remove: (id: number) =>
    unwrap(
      apiClient.DELETE("/api/v1/table-headers/{id}", {
        params: { path: { id } },
      }),
    ),
};
