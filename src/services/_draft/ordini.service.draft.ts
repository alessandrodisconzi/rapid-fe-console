// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { PageParams } from "@/services/_shared/paging";
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap } from "@/services/_shared/unwrap";

export const ordiniServiceDraft = {
  /** List Ordini */
  search: (
    filter: BodyOf<"/api/v1/ordini", "post">,
    page: PageParams = {},
    signal?: AbortSignal,
  ) =>
    unwrap(
      apiClient.POST("/api/v1/ordini", {
        params: { query: page },
        body: filter,
        signal,
      }),
    ),
};
