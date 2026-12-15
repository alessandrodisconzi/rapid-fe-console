// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import type { PageParams } from "@/services/_shared/paging";
import type { BodyOf } from "@/services/_shared/types";
import { apiClient } from "@/services/_shared/client";
import { unwrap } from "@/services/_shared/unwrap";

export const tipiDocumentoService = {
  /** List Tipi Documento */
  findAll: (signal?: AbortSignal) => unwrap(apiClient.GET("/api/v1/tipi-documento", { signal })),

  /** List Tipi Documento */
  search: (
    filter: BodyOf<"/api/v1/tipi-documento", "post">,
    page: PageParams = {},
    signal?: AbortSignal,
  ) =>
    unwrap(
      apiClient.POST("/api/v1/tipi-documento", { params: { query: page }, body: filter, signal }),
    ),
};
