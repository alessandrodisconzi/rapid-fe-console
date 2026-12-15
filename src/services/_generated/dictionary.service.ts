// AUTO-GENERATED FILE — generato da generate-services.js a partire da api-schema.ts
import { apiClient } from "@/services/_shared/client";
import { unwrap } from "@/services/_shared/unwrap";

export const dictionaryService = {
  /** Get articolo dictionary */
  findArticolo: (signal?: AbortSignal) =>
    unwrap(apiClient.GET("/api/v1/dictionary/articolo", { signal })),
};
